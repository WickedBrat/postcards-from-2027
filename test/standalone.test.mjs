import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM, VirtualConsole } from 'jsdom'
import { loadImage } from '@napi-rs/canvas'

const output = file => readFile(new URL('../docs/' + file,import.meta.url))
const html = (await output('index.html')).toString()
function loadEdition(source, storageBlocked=false) {
  const errors=[]
  const log = new VirtualConsole()
  log.on('jsdomError', e => errors.push(e.message))
  let saved
  const dom = new JSDOM(source, {
    url: storageBlocked ? 'file:///offline/index.html' : 'https://postcards.test/',
    runScripts:'dangerously',
    virtualConsole:log,
    beforeParse(w){
      w.Blob=Blob
      w.HTMLElement.prototype.scrollIntoView = () => {}
      w.HTMLDialogElement.prototype.showModal = function(){ this.open=true }
      w.HTMLDialogElement.prototype.close = function(){ this.open=false;this.dispatchEvent(new w.Event('close')) }
      w.URL.createObjectURL = blob => { saved=blob; return 'blob:local-copy' }
      w.URL.revokeObjectURL = ()=>{}
      w.HTMLAnchorElement.prototype.click = function(){assert.equal(this.href,'blob:local-copy')}
    }
  })
  const doc=dom.window.document
  const $ = s => doc.querySelector(s)
  const click = (doName,place='')=>{
    const button=$(place+' [data-do="'+doName+'"]')
    assert.ok(button,doName)
    assert.ok(!button.disabled,doName)
    button.click()
  }
  return { doc,win:dom.window, $,click, saved:()=>saved, finish:()=>{dom.window.close();assert.deepEqual(errors,[])} }
}
test('a real offline copy carries edits safely and leaves stamps on the original device',async ()=>{
  const app=loadEdition(html)
  const {click,$,doc}=app
  assert.equal(doc.querySelectorAll('#wall article').length,9)
  assert.equal(doc.querySelectorAll('[src^="http"], [href^="http"]').length,0)
  for(const image of doc.querySelectorAll('img')) {
    assert.match(image.src,/^data:image\/webp;base64,UklGR/)
    assert.equal((await loadImage(image.src)).width,1536)
  }
  click('card','[data-id="wedding"]')
  assert.equal($('#viewer-title').textContent,'Growing together')
  click('stamp')
  assert.equal($('#progress').textContent,'1 of 9')
  click('edit')
  $('input[name=title]').value='Us & our dreams'
  const note='Our plans < our time together. </script> & "two tickets"'
  $('textarea[name=note]').value=note
  $('#writing').requestSubmit()
  assert.equal($('.detail .copy').textContent,note)
  click('next');assert.equal($('#viewer-title').textContent,'A home of our own')
  click('prev');click('close')
  click('arrange','footer')
  click('earlier','[data-id=wedding]')
  click('arrange','#arrange-bar')
  click('letter')
  assert.equal((await loadImage($('.letter-pic').src)).width,1536)
  click('tickets')
  $('#destination input').value = 'North shore'
  $('#destination').requestSubmit()
  assert.doesNotMatch($('#viewer').textContent,/North shore/)
  $('#destination input').value = 'Forest hills'
  $('#destination').requestSubmit()
  assert.doesNotMatch($('#viewer').textContent,/North shore|Forest hills/)
  click('reveal')
  assert.match($('.revealed').textContent,/North shore.*Forest hills/s)
  click('ticket-back')
  click('edit-letter')
  $('textarea[name=letter]').value='A train, two tickets, and you.'
  $('#writing').requestSubmit()
  click('close')
  click('downloads')
  click('download','.downloads')
  // The simulated DOM has no canvas. Verify failure can be retried with HTML.
  await new Promise(resolve=>setImmediate(resolve))
  assert.match($('.problem').textContent,/Couldn’t/)
  $('[data-kind="offline"]').click()
  const blob=app.saved()
  assert.ok(blob)
  const exported=await blob.text()
  assert.doesNotMatch(exported,/North shore|Forest hills/)
  const visibleMarkup = exported.split('<script>')[0]
  assert.equal(visibleMarkup.includes('first step stamped'),false)
  assert.equal(visibleMarkup.includes('1 of 9 stamped'),false)
  app.finish()
  const copy=loadEdition(exported,true)
  assert.ok(copy.$('#local-notice'))
  assert.equal(copy.$('#progress').textContent,'0 of 9')
  assert.equal(copy.$('#wall .caption span').textContent,'Us & our dreams')
  copy.click('card')
  assert.equal(copy.$('.detail .copy').textContent,note)
  copy.click('edit');copy.click('original')
  copy.$('#writing').requestSubmit()
  assert.equal(copy.$('#viewer-title').textContent,'Growing together')
  copy.click('close');copy.click('letter')
  assert.equal(copy.$('.letter-body .copy').textContent,'A train, two tickets, and you.')
  copy.click('close');copy.click('steps')
  for (const button of copy.doc.querySelectorAll('.check-step')) button.click()
  assert.match(copy.$('#summary').textContent,/every first step/)
  copy.click('stamp')
  assert.equal(copy.$('#progress').textContent,'8 of 9')
  copy.finish()
})
test('cover and wallpaper exports have their intended dimensions',async ()=>{
  for(const [name,x,y] of [['cover',1800,1200],['wallpaper',1290,2796]]){
    const img=await loadImage(await output(name+'.jpg'))
    assert.equal(img.width,x);assert.equal(img.height,y)
  }
})
