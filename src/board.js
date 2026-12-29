
const $ = (selector, context = document) => context.querySelector(selector)
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)]
const icon = (name, extra = '') => `<svg class="icon ${extra}" aria-hidden="true"><use href="#i-${name}"/></svg>`
const paths = {
  heart: 'M15 28C13 24 0 14 3 7 6 0 13 5 15 12 20-3 33 3 27 13 24 19 18 23 15 28ZM20 10Q23 4 25 7',
  flower:'M14 14C2 8 10-2 14 4 19-2 23 8 17 13 22 5 32 9 28 14 32 20 21 21 17 17 27 20 24 30 19 27 14 31 13 22 15 17 10 29 2 23 6 19-1 16 7 11 14 14ZM15 12l1 5m-3-2 5-1',
  key:'M16 16C12 11 18 1 25 5 31 9 26 18 19 18L8 29l-5-5 3-3 3 2 2-2-2-2 3-3 2 1ZM21 10c2-4 5 0 2 2m-4 5-2-2',
  spark:'M12 2Q13 15 23 15 13 16 10 28 11 17 1 17 12 14 12 2ZM24 1q-1 6 5 7-6 1-7 6 0-6-5-7 6 0 7-6M22 21l-1 7m-3-4h7',
  sun:'M3 21Q13 19 28 20M7 24h13M10 27h4M8 19C6 8 22 8 22 19M3 16l-3-1m6-4L3 7m7 1L9 4m6 3 1-6m4 7 3-5m1 9 4-3m-2 7 4-1',
  wave:'M1 22C12 24 11 6 23 8Q14 12 22 18Q25 21 29 19M2 26C8 29 13 20 16 22S22 27 28 23M7 16q3-9 9-10M23 3l-1 1m6 2-1 1',
  bird:'M2 7 13 15 27 3 23 22 17 19 13 26 11 18ZM12 18 27 3M13 26l1-10 3 3',
  stars:'M9 5 11 14 20 15 12 18 10 27 8 18 1 17 8 14ZM23 2l1 6 5 1-4 2-1 6-2-6-5-1 5-2ZM21 22l4 4m0-5-4 6',
  leaf:'M5 28C6 16 17 12 24 6M6 23C2 8 15 9 27 2Q26 26 7 23M13 16l1-5m-1 5 6 1'
}
const doodle = name => `<svg class="doodle" viewBox="0 0 31 31" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const symbols = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }
const safe = val => String(val).replace(/[&<>"']/g, key => symbols[key])
const seq = val => String(val).padStart(2,'0')
const byId = id => moments.find(m => m.id === id)
const defaults = moments.map(m => m.id)
const base = JSON.parse($('#edition').textContent)
const storageKey = 'future-post:2027:' + (base.version || 'two')
let memoryOnly = false
let stored = {}
try { stored = JSON.parse(localStorage.getItem(storageKey) || '{}') || {} } catch { memoryOnly = true }
const limits = {title:26, note:340, step:140}
function normalized(raw) {
  const order = Array.isArray(raw.order) && raw.order.length === moments.length
    && defaults.every(id => raw.order.includes(id)) ? [...raw.order] : [...defaults]
  const changes = {}
  const stamps = {}
  for (const {id} of moments) {
    const data = raw.changes?.[id]
    changes[id] = {}
    for(const key of Object.keys(limits)) {
      if(typeof data?.[key] === 'string' && data[key].trim()) changes[id][key] = data[key].slice(0,limits[key]).trim()
    }
    if (raw.stamps?.[id] === true) stamps[id] = true
  }
  const letter = typeof raw.letter === 'string' && raw.letter.trim() ? raw.letter.slice(0,1500) : letterText
  return {order, stamps, changes, letter}
}
const state = normalized({...base, ...stored})
const getCard = id => ({...byId(id), ...state.changes[id]})
const wall = $('#wall')
const modal = $('#viewer')
const inner = $('#inside')
const progress = $('#progress')
const count = () => Object.keys(state.stamps).length
let activeId = null
let movingCards = false
let backToSteps = false
let currentOpener = null
let busy = false
let hideToast
function announce(message) {
  $('#announcement').textContent = message
}
function notify(message) {
  announce(message)
  const toast = $('#toast')
  toast.textContent = message
  toast.classList.add('show')
  clearTimeout(hideToast)
  hideToast = setTimeout(() => toast.classList.remove('show'),2600)
}
function localNotice() {
  if (!$('#local-notice')) $('.trim').insertAdjacentHTML('afterend',
    '<div id="local-notice">Browser storage is unavailable. Save an offline copy to keep your edits. Stamps last for this session only.</div>')
}
function persist() {
  if(!memoryOnly) {
    try {localStorage.setItem(storageKey,JSON.stringify(state))}
    catch {memoryOnly = true; localNotice()}
  }
}
function updateProgress() {
  progress.textContent = `${count()} of ${moments.length}`
  $('.steps-link').setAttribute('aria-label',`Our first steps, ${progress.textContent} stamped`)
}
function seal(fresh = false) {
  return `<svg class="seal ${fresh ? 'fresh' : ''}" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="48" fill="#fff8e8"/>
    <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-width="2"/>
    <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor"/>
    <path d="M31 48 45 60 68 35" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <text x="50" y="29" text-anchor="middle" fill="currentColor">STEP 01</text>
    <text x="50" y="78" text-anchor="middle" fill="currentColor">DONE</text>
  </svg>`
}
const cardNode = id => $(`.piece[data-id="${id}"]`, wall)
function renderBoard() {
  updateProgress()
  const previousNodes = new Map($$('.piece',wall).map(node => [node.dataset.id,node]))
  state.order.forEach((id,index)=>{
    const item = getCard(id)
    const elem = previousNodes.get(id) || document.createElement('article')
    elem.className = movingCards ? 'piece pinned' : 'piece'
    elem.dataset.id = id
    elem.style.setProperty('--tilt',item.tilt + 'deg')
    elem.style.setProperty('--n',index)
    if(!previousNodes.has(id)) {
      elem.innerHTML = `<button class="card" data-do="card" draggable="false">
        <span class="photo"><img src="${item.image}" alt="${safe(item.alt)}" width="768" height="512" draggable="false">
          <span class="peek">${icon('arrow')}</span></span>
        <span class="caption"><span></span>${doodle(item.icon)}</span></button>`
    }
    const button = $('.card',elem)
    button.disabled = movingCards
    button.setAttribute('aria-label',`Open ${item.title}${state.stamps[id] ? ', first step stamped' : ''}`)
    const title = $('.caption span',button)
    title.textContent = item.title
    title.style.fontSize = item.title.length > 21 ? '7.25cqw' : ''
    $('.seal',elem)?.remove()
    if (state.stamps[id]) $('.photo',elem).insertAdjacentHTML('beforeend',seal())
    $('.tape',elem)?.remove()
    if ([0,2,4,6,8].includes(index)) elem.insertAdjacentHTML('beforeend','<span class="tape" aria-hidden="true"></span>')
    $('.arrange',elem)?.remove()
    if(movingCards) {
      elem.insertAdjacentHTML('beforeend',`<div class="arrange">
        <button class="round" data-do="earlier" aria-label="Move ${safe(item.title)} earlier" ${index===0?'disabled':''}>${icon('arrow','back')}</button>
        <span>${seq(index + 1)}</span>
        <button class="round" data-do="later" aria-label="Move ${safe(item.title)} later" ${index===moments.length-1?'disabled':''}>${icon('arrow')}</button>
      </div>`)
    }
    if(wall.children[index]!==elem) wall.insertBefore(elem,wall.children[index]||null)
  })
}
function swap(from,to) {
  if(from===to || from<0 || to<0 || Math.max(from,to)>=state.order.length) return
  const id = state.order[from]
  ;[state.order[from],state.order[to]] = [state.order[to],state.order[from]]
  renderBoard()
  persist()
  announce(`${getCard(id).title} moved to position ${to+1}.`)
}
function setArrange(value) {
  movingCards = value
  document.getElementById('arrange-bar')?.remove()
  const trigger = $('footer .link')
  trigger.textContent = value ? 'Finish arranging' : 'Arrange cards'
  renderBoard()
  if (value) {
    wall.insertAdjacentHTML('afterend','<div id="arrange-bar"><span>Use the arrows to move cards</span><button class="tool primary" data-do="arrange">Done</button></div>')
    const start=$('.arrange button:enabled')
    start.focus({preventScroll:true})
    start.closest('.piece').scrollIntoView({block:'center'})
  } else {
    trigger.focus({preventScroll:true})
    notify('Card order saved' + (memoryOnly ? ' for this visit' : ' on this device'))
  }
}


// Reading, stamping and editing
function topLine(label, edit) {
  return `<div class="topline"><span class="overline">${label}</span>
    <div class="actions">${edit ? `<button class="round bare" data-do="${edit}" aria-label="Edit ${edit==='edit-letter'?'letter':'postcard'}" title="Edit">${icon('edit')}</button>` : ''}
    <button class="round bare" data-do="close" aria-label="Close" title="Close">${icon('close')}</button></div></div>`
}
function panel(name,html,focus='[data-do="close"]') {
  modal.dataset.panel = name
  inner.innerHTML = html
  if(!modal.open) {
    currentOpener = document.activeElement
    modal.showModal()
  }
  modal.scrollTop = 0
  const target = $(focus,inner)
  if(target?.matches('h2')) target.tabIndex = -1
  target?.focus({preventScroll:true})
}
function closeDialog() {
  if(modal.open) modal.close()
}
modal.addEventListener('close',()=>{
  if (modal.open) return
  inner.replaceChildren()
  currentOpener?.focus({preventScroll:true})
  currentOpener = null
  backToSteps = false
})
let outside=false
modal.addEventListener('pointerdown',e=>{outside=e.target===modal})
modal.addEventListener('click',e=>{if(e.target===modal && outside) closeDialog()})
const stampLabel = done => done ? icon('check') + 'Step stamped · Undo' : icon('stamp') + 'Stamp first step'
function showCard(id,focus) {
  activeId = id
  const position = state.order.indexOf(id)
  const m = getCard(id)
  const stamped = !!state.stamps[id]
  panel('card',`${topLine('Postcard No. ' + seq(position+1),'edit')}
    <section class="spread">
      <figure class="big-picture"><img src="${m.image}" alt="${safe(m.alt)}">${stamped ? seal() : ''}</figure>
      <div class="detail">
        <h2 id="viewer-title">${safe(m.title)}</h2>
        <p class="copy">${safe(m.note)}</p>
        <div class="first">
          <span class="overline">Our first step</span>
          <p>${safe(m.step)}</p>
          <button class="tool ${stamped ? 'done':'primary'}" data-do="stamp" aria-pressed="${stamped}">${stampLabel(stamped)}</button>
          ${id === 'bali' ? '<button class="link" data-do="tickets">Pick our next two stops ' + icon('arrow') + '</button>' : ''}
        </div>
      </div>
    </section>
    <div class="turn">
      <button data-do="prev">${icon('arrow','back')} Previous</button>
      ${backToSteps ? '<button data-do="steps">All steps</button>':`<span class="overline">${seq(position+1)} / ${seq(moments.length)}</span>`}
      <button data-do="next">Next ${icon('arrow')}</button>
    </div>`,focus)
}
function turn(dir,keyboard=false) {
  const i=(state.order.indexOf(activeId)+dir+state.order.length)%state.order.length
  showCard(state.order[i],keyboard?'h2':'[data-do="'+(dir<0?'prev':'next')+'"]')
  announce(`Postcard ${i+1}, ${getCard(activeId).title}`)
}
function letter() {
  panel('letter',`${topLine('31 December 2027','edit-letter')}
    <figure><img class="letter-pic" src="${trainPicture}" alt="A red train in the green hills, bound for a place we get to choose."></figure>
    <div class="letter-body">
      <h2 id="viewer-title">My love,</h2>
      <p class="copy">${safe(state.letter)}</p>
      <p class="sign">Always yours ${doodle('heart')}</p>
      <div class="byline">
        <button class="tool primary" data-do="tickets">Pick our next two stops ${icon('arrow')}</button>
        <button class="link" data-do="start">Read the postcards</button>
      </div>
    </div>`)
}
// Pass the same screen between two people. No destination is written to
// storage, to the exported edition, or to the other person's form.
let destinations = []
let revealed = false
let ticketSource = 'letter'
function tickets(resetPrompt = false) {
  const n = destinations.length
  const both = n === 2
  const equal = both && destinations[0].toLowerCase() === destinations[1].toLowerCase()
  const prompt = revealed ? (equal ? 'Same place, same page.' : 'Our next two stops') :
    both ? 'Ready to open them?' : n ? 'Pass it over' : 'Two tickets to anywhere'
  const hint = revealed ? (equal ? 'Two votes for the same place. Looks like we have a favourite.' : 'One pick each. Which trip shall we plan first?') :
    both ? 'Get together and open both tickets at the same time.' :
    n ? 'The first pick is sealed. Now it’s the other person’s turn to choose a place.' :
    'Japan and Bali made the board. For the next two trips, take turns choosing one place each, then reveal both together.'
  const ticketList = [0,1].map(i => `<div class="ticket ${i < n ? 'filled':''}">
    <span class="overline">Ticket 0${i+1}</span>
    <strong>${revealed ? safe(destinations[i]) : i < n ? icon('mail') + ' Sealed' : 'Open'}</strong>
  </div>`).join('')
  const form = `<form id="destination" autocomplete="off">
      <label class="form-field"><span>${n ? 'Second':'First'} destination</span>
        <input name="place" required maxlength="48" autocomplete="off" placeholder="City, country or place"></label>
      <button type="submit" class="tool primary">${icon('mail')} Seal my pick</button>
    </form>`
  panel('tickets',`${topLine('A trip for two · 2027')}
    <div class="sheet">
      <img class="rail" src="${trainPicture}" alt="A red train crossing a green valley.">
      <h2 id="viewer-title">${resetPrompt ? 'Clear both tickets?' : prompt}</h2>
      <p class="muted">${resetPrompt ? 'You’ll lose the current picks and start again.' : hint}</p>
      <div class="ticket-list ${revealed?'revealed':''}">${ticketList}</div>
      ${resetPrompt ? '<div class="actions"><button class="tool secondary" data-do="keep-picks">Keep picks</button><button class="tool primary" data-do="clear-picks">Clear tickets</button></div>' :
        !both ? form : revealed ? '' : '<button class="tool primary" data-do="reveal">Open our tickets ' + icon('arrow') + '</button>'}
      ${!resetPrompt ? `<p class="muted disclaimer">Picks disappear when you reload and stay out of downloads.</p>
      <div class="byline"><button class="link" data-do="ticket-back">${icon('arrow','back')} Back to ${ticketSource==='letter'?'letter':'Bali'}</button>
      ${n ? '<button class="link" data-do="ask-reset">Start over</button>':''}</div>` : ''}
    </div>`, 'h2')
  const placeForm = $('#destination')
  if(!placeForm) return
  placeForm.oninput=e=>e.target.setCustomValidity('')
  placeForm.onsubmit=e=>{
    e.preventDefault()
    const place=placeForm.elements.place
    if(!place.value.trim()) {
      place.setCustomValidity('Choose a destination first.')
      place.reportValidity()
      return
    }
    destinations.push(place.value.trim())
    place.value=''
    tickets()
  }
}
function stepSummary() {
  return count() === moments.length ?
    'We took every first step. Now we get to choose what comes next.' :
    `${count()} of ${moments.length} stamped. Tap the stamp when you take a step. Your progress stays in this browser.`
}
function stepButton(id) {
  const done=!!state.stamps[id]
  return `<button class="round check-step ${done?'done':''}" data-do="stamp" aria-label="Stamp first step for ${safe(getCard(id).title)}" aria-pressed="${done}">${icon(done?'check':'stamp')}</button>`
}
function steps() {
  backToSteps = false
  panel('steps',`${topLine('2027 · For the two of us')}
    <div class="sheet"><h2 id="viewer-title">Our first steps</h2>
    <p class="muted" id="summary">${stepSummary()}</p>
    <ol class="step-list">${state.order.map(id=>{
      const m = getCard(id)
      return `<li data-id="${id}"><button class="step-link" data-do="card">
        <img src="${m.image}" alt=""><span><strong>${safe(m.title)}</strong><span class="muted">${safe(m.step)}</span></span>
      </button>${stepButton(id)}</li>`
    }).join('')}</ol></div>`)
  if(activeId) {
    const last = $(`li[data-id="${activeId}"] .step-link`,inner)
    last?.scrollIntoView({block:'nearest'})
  }
}
function toggleStamp(id,btn) {
  const done = !state.stamps[id]
  if(done) state.stamps[id]=true
  else delete state.stamps[id]
  persist()
  renderBoard()
  const summary = $('#summary')
  if(summary) {
    summary.textContent = stepSummary()
    btn.innerHTML = icon(done?'check':'stamp')
  } else {
    $('.big-picture .seal',inner)?.remove()
    if (done) $('.big-picture',inner).insertAdjacentHTML('beforeend',seal(true))
    btn.innerHTML = stampLabel(done)
    btn.classList.toggle('primary',!done)
  }
  btn.classList.toggle('done',done)
  btn.setAttribute('aria-pressed',String(done))
  announce(`${done?'Stamped':'Stamp removed'}. ${count()} of ${moments.length} first steps complete.`)
}
function edit(editingLetter) {
  const m=editingLetter ? null : getCard(activeId)
  const fields=editingLetter ? `<label class="form-field"><span>Letter to my wife</span>
    <textarea name="letter" maxlength="1500" rows="11" required>${safe(state.letter)}</textarea></label>` :
    `<label class="form-field"><span>Caption</span>
      <input name="title" maxlength="${limits.title}" value="${safe(m.title)}" required></label>
      <label class="form-field"><span>Note from December 2027</span>
      <textarea name="note" maxlength="${limits.note}" rows="5" required>${safe(m.note)}</textarea></label>
      <label class="form-field"><span>Our first step</span>
      <textarea name="step" maxlength="${limits.step}" rows="3" required>${safe(m.step)}</textarea></label>`
  panel('edit',`${topLine('Personalise')}
    <form id="writing" class="sheet">
      <h2 id="viewer-title">Edit ${editingLetter?'letter':'postcard'}</h2>
      <p class="muted">${memoryOnly?'Edits last for this session. Download a copy to keep them.':'Edits stay in this browser until you save a copy.'}</p>
      ${fields}
      <div class="form-foot">
        <button type="button" class="link" data-do="original">Use original</button>
        <button type="button" class="tool secondary" data-do="cancel-edit">Cancel</button>
        <button class="tool primary" type="submit">Save changes</button>
      </div>
    </form>`)
  const form=$('#writing')
  const returnToRead=()=>editingLetter ? letter() : showCard(activeId)
  $('[data-do="cancel-edit"]',form).onclick=returnToRead
  $('[data-do="original"]',form).onclick=()=>{
    for(const field of $$('input,textarea',form)) {
      field.value = editingLetter ? letterText : byId(activeId)[field.name]
      field.setCustomValidity('')
    }
    announce('Original wording restored in the editor. Save changes to keep it.')
  }
  form.oninput=e=>{ e.target.setCustomValidity('') }
  form.onsubmit=e=>{
    e.preventDefault()
    const fields = new FormData(form)
    for (const [name,value] of fields) {
      if(!value.trim()){
        form.elements[name].setCustomValidity('Please enter some text.')
        form.reportValidity()
        return
      }
    }
    if(editingLetter) state.letter=fields.get('letter').trim()
    else for(const [name,value] of fields) state.changes[activeId][name]=value.trim()
    persist()
    renderBoard()
    returnToRead()
    announce('Changes saved.')
  }
}


// Downloads are rendered entirely on this device.
function downloads() {
  const options=[
    ['cover','pic','Board image','Landscape JPG · 1800 × 1200'],
    ['wallpaper','phone','Phone wallpaper','Portrait JPG · 1290 × 2796'],
    ['offline','file','Interactive copy','Single HTML file · opens offline']
  ]
  panel('downloads', `${topLine('Keep a copy')}
    <div class="sheet">
      <h2 id="viewer-title">Save board</h2>
      <p class="muted">Choose a format for your postcards.</p>
      <div class="downloads">${options.map(([kind,symbol,title,detail])=>
        `<button class="download" data-do="download" data-kind="${kind}"><span class="round">${icon(symbol)}</span>
          <span><strong>${title}</strong><span class="muted">${detail}</span></span>${icon('save')}</button>`
      ).join('')}</div>
      <p class="muted">Images show artwork and captions only. The interactive copy also includes the letter and all your edits. Stamps stay private in this browser.</p>
      <div class="problem" role="status"></div>
    </div>`)
}
function offlineCopy() {
  const copy = document.documentElement.cloneNode(true)
  const viewer = $('#viewer',copy)
  viewer.removeAttribute('open')
  viewer.removeAttribute('data-panel')
  $('#inside',copy).replaceChildren()
  $('#wall',copy).replaceChildren()
  $('#wall',copy).removeAttribute('class')
  $('#progress',copy).textContent = '0 of 9'
  $('.steps-link',copy).setAttribute('aria-label','View first steps')
  $('#toast',copy).textContent=''
  $('#announcement',copy).textContent=''
  $('#toast',copy).className=''
  $('#local-notice',copy)?.remove()
  $('#arrange-bar',copy)?.remove()
  const data = {version: Date.now().toString(36), changes:state.changes, letter:state.letter, order:state.order}
  $('#edition',copy).textContent = JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('>','\\u003e')
  return new Blob(['<!doctype html>\n',copy.outerHTML],{type:'text/html;charset=utf-8'})
}
async function saveImage(kind) {
  await Promise.all([
    document.fonts.load('500 76px display'),document.fonts.load('400 65px "italic"'),
    document.fonts.load('600 45px hand'),document.fonts.load('500 24px sans')
  ])
  const images=state.order.map(id=>$('img',cardNode(id)))
  await Promise.all(images.map(img=>img.decode()))
  const canvas=document.createElement('canvas')
  canvas.width=kind==='wallpaper'?1290:1800
  canvas.height=kind==='wallpaper'?2796:1200
  paint(canvas,state.order.map(getCard),images,kind)
  return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Empty image')),'image/jpeg',0.94))
}
async function download(kind) {
  if (busy) return
  busy=true
  const msg=$('.problem',inner)
  const buttons=$$('.download',inner)
  msg.textContent='Preparing your copy…'
  buttons.forEach(b=>b.disabled=true)
  try {
    const blob = kind==='offline'?offlineCopy():await saveImage(kind)
    const url=URL.createObjectURL(blob)
    const a=document.createElement('a')
    a.href=url
    a.download='Postcards-from-2027'+(kind==='offline'?'.html':'-'+kind+'.jpg')
    inner.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),60000)
    if(msg.isConnected){closeDialog();notify('Your download is ready.')}
  } catch {
    msg.textContent='Couldn’t create a copy. Please reopen the board in a browser and try again.'
  } finally {
    buttons.forEach(b=>b.disabled=false)
    busy=false
  }
}
// Pointer dragging is optional. Arrow buttons also work on touch and with a keyboard.
let drag=null, noClickUntil=0
wall.addEventListener('pointerdown',e=>{
  const card=e.target.closest('.piece')
  if(movingCards || !card || e.pointerType==='touch' || !e.isPrimary || e.button!==0 || drag) return
  drag = {id:card.dataset.id, card, x:e.clientX,y:e.clientY,pointer:e.pointerId,rect:card.getBoundingClientRect()}
})
function targetAt(e) {
  return document.elementFromPoint(e.clientX,e.clientY)?.closest('#wall .piece')
}
window.addEventListener('pointermove',e=>{
  if(!drag || e.pointerId!==drag.pointer) return
  if(!drag.ghost) {
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7) return
    const ghost=drag.card.cloneNode(true)
    drag.ghost = ghost
    ghost.classList.add('ghost')
    ghost.setAttribute('inert','')
    ghost.setAttribute('aria-hidden','true')
    ghost.style.width=drag.card.offsetWidth+'px'
    document.body.append(ghost)
    document.body.classList.add('moving')
    drag.card.classList.add('picked')
    wall.setPointerCapture(e.pointerId)
  }
  drag.ghost.style.transform=`translate(${e.clientX - drag.x + drag.rect.left}px,${e.clientY - drag.y + drag.rect.top}px) rotate(-4deg)`
  const target = targetAt(e)
  if(target!==drag.over){
    drag.over?.classList.remove('over')
    drag.over=target
    if(target!==drag.card) target?.classList.add('over')
  }
})
function stopDrag(e) {
  if(!drag || (e?.pointerId!==undefined && drag.pointer!==e.pointerId)) return
  const item=drag
  drag=null
  if(!item.ghost) return
  item.ghost.remove()
  document.body.classList.remove('moving')
  item.card.classList.remove('picked')
  item.over?.classList.remove('over')
  if(wall.hasPointerCapture(item.pointer)) wall.releasePointerCapture(item.pointer)
  noClickUntil=performance.now()+200
  if(e?.type==='pointerup') {
    const target=targetAt(e)
    if(target) swap(state.order.indexOf(item.id),state.order.indexOf(target.dataset.id))
  }
}
for(const event of ['pointerup','pointercancel','blur']) window.addEventListener(event,stopDrag)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && drag){stopDrag();return}
  if(e.key==='Escape' && movingCards) setArrange(false)
  if(e.altKey || e.metaKey || e.ctrlKey || !modal.open || modal.dataset.panel!=='card')return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
    e.preventDefault()
    turn(e.key==='ArrowLeft'?-1:1,true)
  }
})
document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-do]')
  if(!btn || btn.disabled) return
  const action=btn.dataset.do
  const id=btn.closest('[data-id]')?.dataset.id
  if(movingCards && ['downloads','letter','steps'].includes(action)) setArrange(false)
  switch(action){
    case 'card':
      if(e.detail && performance.now()<noClickUntil) return
      backToSteps=!!btn.closest('.step-list')
      showCard(id)
      break
    case 'start':backToSteps=false;showCard(state.order[0]);break
    case 'stamp':toggleStamp(id || activeId,btn);break
    case 'prev':turn(-1);break
    case 'next':turn(1);break
    case 'steps':steps();break
    case 'close':closeDialog();break
    case 'letter':letter();break
    case 'tickets':ticketSource=modal.dataset.panel;tickets();break
    case 'reveal':revealed=true;tickets();break
    case 'ask-reset':tickets(true);break
    case 'clear-picks':destinations=[];revealed=false;tickets();break
    case 'keep-picks':tickets();break
    case 'ticket-back':ticketSource==='letter'?letter():showCard('bali');break
    case 'edit':edit(false);break
    case 'edit-letter':edit(true);break
    case 'downloads':downloads();break
    case 'download':download(btn.dataset.kind);break
    case 'arrange':setArrange(!movingCards);break
    case 'earlier':
    case 'later': {
      const i=state.order.indexOf(id)
      swap(i,i+(action==='earlier'?-1:1))
      const node=cardNode(id)
      const next=$(`button[data-do="${action}"]:enabled`,node) || $('.arrange button:enabled',node)
      next.focus({preventScroll:true})
      node.scrollIntoView({block:'nearest'})
      break
    }
  }
})
renderBoard()
if(memoryOnly) localNotice()
wall.classList.add('arrival')
setTimeout(()=>wall.classList.remove('arrival'),1000)
