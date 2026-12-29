
// This is shared by the in-page export and the command-line artwork renderer.
function paint(canvas, items, images, format) {
  const w=canvas.width, h=canvas.height, c=canvas.getContext('2d')
  const phone=format==='wallpaper'
  const red='#c84029', blue='#172f48', paper='#fffdf5'
  let seed=2027
  function rand(){seed=seed*16807%2147483647; return seed/2147483647}
  const rect=(x,y,width,height,color)=>{
    c.fillStyle=color
    c.fillRect(x,y,width,height)
  }
  function stripes(y) {
    c.save()
    c.translate(0,y)
    c.transform(1,0,-.5,1,0,0)
    for(let n=0;n<=w+64;n+=82) {
      rect(n,0,27,11,red)
      rect(n+41,0,27,11,blue)
    }
    c.restore()
  }
  function arcLine(x,y,width,depth,color,weight) {
    c.lineWidth=weight;c.strokeStyle=color
    c.beginPath()
    c.moveTo(x,y); c.quadraticCurveTo(x+width*.53,y-depth,x+width,y-depth*.5);c.stroke()
  }
  function headline(y,size) {
    const parts=[['Postcards',`500 ${size}px display`],['from',`400 ${size*.84}px italic`],['2027',`500 ${size}px display`]]
    const widths=parts.map(([text,font])=>{c.font=font;return c.measureText(text).width})
    const gap=size*.21
    let start=(w-widths.reduce((a,b)=>a+b,0)-2*gap)/2
    c.textAlign='left'
    parts.forEach(([text,font],i)=>{
      c.fillStyle=i===2?red:blue;c.font=font
      c.fillText(text,start,y)
      if(i===2) {
        arcLine(start,y+19,widths[2],17,red,4)
        arcLine(start+22,y+21,widths[2]-22,20,red,2)
      }
      start+=widths[i]+gap
    })
  }
  function mark(x,y,flip,scale) {
    c.save()
    c.translate(x,y);c.rotate(flip*.13);c.scale(scale,scale)
    c.strokeStyle=blue;c.globalAlpha=.68
    for(const size of [52,48,36]){
      c.beginPath();c.lineWidth=size===52?2.8:1.2
      c.arc(0,0,size,0,Math.PI*2);c.stroke()
    }
    c.fillStyle=blue
    c.beginPath();c.moveTo(0,19)
    c.bezierCurveTo(-42,-9,-14,-30,0,-11)
    c.bezierCurveTo(14,-30,42,-9,0,19);c.fill()
    c.lineWidth=2
    c.scale(flip,1)
    for(let y=-21;y<=21;y+=10){
      c.beginPath();c.moveTo(39,y)
      c.bezierCurveTo(73,y-21,96,y+17,135,y);c.stroke()
    }
    c.restore()
  }
  function card(index,x,y,cw,ch,theta=items[index].tilt) {
    const border=12, cap=phone?61:55, iw=cw-border*2, ih=ch-cap-border
    const img=images[index], sw=img.naturalWidth||img.width, sh=img.naturalHeight||img.height
    c.save()
    c.translate(x,y);c.rotate(theta*Math.PI/180)
    c.shadowBlur=19;c.shadowColor='#432d1738';c.shadowOffsetY=8
    rect(-cw/2,-ch/2,cw,ch,paper)
    c.shadowColor='transparent'
    c.translate(-cw/2,-ch/2)
    c.strokeStyle='#50330e19';c.lineWidth=1;c.strokeRect(.5,.5,cw-1,ch-1)
    const ratio=Math.min(sw/iw,sh/ih)
    const sx=(sw-iw*ratio)/2
    const sy=(sh-ih*ratio)*(['keys','wedding','free','run'].includes(items[index].id) ? .79:.5)
    c.drawImage(img,sx,sy,iw*ratio,ih*ratio,border,border,iw,ih)
    const title=items[index].title
    let sz=phone?49:43
    c.font=`600 ${sz}px hand`
    while(c.measureText(title).width>cw-44 && sz>20) c.font=`600 ${--sz}px hand`
    c.fillStyle=blue;c.textAlign='center';c.textBaseline='alphabetic'
    c.fillText(title,cw/2,ch-cap/2+sz*.29,cw-32)
    if(index%2===0||index===1 && phone) {
      c.translate(cw*.5,1);c.rotate((rand()-.5)*.13)
      rect(-cw*.14,-14,cw*.28,28,'#ecd9a7c4')
    }
    c.restore()
  }
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='high'
  c.lineCap='round'
  rect(0,0,w,h,'#f7f1e4')
  stripes(0);stripes(h-11)
  if(phone) {
    headline(567,93)
    mark(1093,820,1,1.1)
    mark(197,820,-1,1.1)
    const main=items.findIndex(m=>m.id==='wedding')
    card(main,w/2,848,674,450,-1.6)
    let pos=0
    items.forEach((item,i)=>{
      if(i===main)return
      card(i,350+(pos%2)*590,1290+Math.floor(pos/2)*375,538,343)
      pos++
    })
  } else {
    headline(121,106)
    mark(209,91,-1,1.07)
    mark(1591,91,1,1.07)
    items.forEach((_,i)=>card(i,374+(i%3)*526,333+Math.floor(i/3)*331,480,298))
  }
  const pixels=c.getImageData(0,0,w,h)
  const colors=pixels.data
  for(let i=0;i<colors.length;i+=4) {
    const grain=(rand()-.5)*13
    colors[i]+=grain;colors[i+1]+=grain;colors[i+2]+=grain
  }
  c.putImageData(pixels,0,0)
}
