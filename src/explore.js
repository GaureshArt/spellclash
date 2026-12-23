import { buildMap } from './landscape.js'
import { makeMage } from './mage.js'
import { renderer,part } from './voxel.js'
import { icon } from './art.js'
import { play } from './audio.js'
import { cities, distance, gems, reach, mapSize, fare } from '../shared/map.js'

const $=s=>document.querySelector(s)
const keys=new Set()
const plane='<svg class="icon" viewBox="0 0 16 16"><path fill="currentColor" d="M7 1h2v1h1v4l6 3v2l-6-1v3l2 1v1H4v-1l2-1v-3l-6 1V9l6-3V2h1z"/></svg>'
const jewel='<span class="jewel"></span>'
const avatars=[false,true].map(red=>{
  const canvas=document.createElement('canvas'),model=makeMage(+red),frame=part()
  frame.add(model.root)
  frame.position.set(26,8,0)
  const r=renderer(canvas)
  r.resize(54,58,part())
  return (t,moving)=>{
    model.pose(t,0,0,0,0)
    model.root.rotation.z=moving?Math.sin(t*15)*.09:0
    r.clear()
    r.draw(frame)
    r.paint()
    return canvas
  }
})

export function exploration(socket,ui) {
  const {panel,button,esc,toast,copy}=ui
  const app=$('#app'),modal=$('dialog')
  let area,scene,ctx,map,players=[],id,me,near,offer,drag,goal,scale
  let run=false,fly=false,last='',sent=0,balance=0,collected=[],raf,old=0
  const others=()=>players.filter(p=>p.id!==id)
  const disabled=()=>!area||modal.open||!socket.connected
  function move(force=false) {
    if(!area || !socket.connected || !me) return
    let x=0,y=0
    if(!disabled()){
      x=+(keys.has('d')||keys.has('arrowright'))- +(keys.has('a')||keys.has('arrowleft'))
      y=+(keys.has('s')||keys.has('arrowdown'))- +(keys.has('w')||keys.has('arrowup'))
      if(x||y) goal=null
      if(goal) {
        const dx=goal.x-me.x,dy=goal.y-me.y
        x=Math.abs(dx)>6?Math.sign(dx):0
        y=Math.abs(dy)>6?Math.sign(dy):0
        if(!x&&!y)goal=null
      }
    }
    const msg={x,y,fly,run:run||keys.has('shift')}
    const key=JSON.stringify(msg)
    if(force || last!==key || ((x||y)&&performance.now()-sent>350)) {
      socket.emit('move',msg)
      last=key
      sent=performance.now()
    }
  }
  function resetInput() {keys.clear();goal=drag=null;move()}
  function resize() {
    scale=Math.max(1.1,Math.min(innerWidth/350,innerHeight/350,2))
    scene.width=Math.ceil(innerWidth/scale)
    scene.height=Math.ceil(innerHeight/scale)
    ctx.imageSmoothingEnabled=false
  }
  function travelMap() {
    resetInput()
    const routes=cities.map((c,i)=>{
      const here=distance(me,c)<reach
      return '<button class="btn violet route" data-city="'+i+'" '+(here || balance<fare?'disabled':'')+'>'+plane+c.name+'<small>'+(here?'Here':fare+' gems')+'</small></button>'
    }).join('')
    modal.innerHTML=panel('<h2>World Map</h2><canvas id="atlas" width="320" height="200"></canvas><p>Gold is you. White dots are other mages. Walk or fly for free, or take a plane for '+fare+' gems.</p>'+routes+button('dismiss','Close','back','plain'),'routes')
    modal.showModal()
    atlas()
  }
  function atlas() {
    if(!$('#atlas')) return
    const c=$('#atlas').getContext('2d')
    c.drawImage(map.ground,map.pad,map.pad,mapSize.x,mapSize.y,0,0,320,200)
    for(const {sprite,x,y} of map.objects) c.drawImage(sprite,(x-sprite.width/2)/7.5,(y-sprite.height+14)/7.5,sprite.width/7.5,sprite.height/7.5)
    c.font='20px "Jersey 10"'
    c.fillStyle='#141733'
    cities.forEach(city=>c.fillText(city.name,city.x/7.5-24,city.y/7.5-17))
    for(const p of [...others(),me]) {
      c.fillStyle='#171433';c.fillRect(p.x/7.5-5,p.y/7.5-5,10,10)
      c.fillStyle=p===me?'#ffda24':'white';c.fillRect(p.x/7.5-3,p.y/7.5-3,6,6)
    }
  }
  function update(playersList) {
    const old=players
    players=playersList
    for(const p of players) {
      const prev=old.find(v=>v.id===p.id)
      const smooth=prev&&distance(p,prev)<80
      p.sx=smooth?prev.sx:p.x
      p.sy=smooth?prev.sy:p.y
      p.left=smooth&&prev.x!==p.x ? prev.x>p.x : prev?.left??p.red
      p.lift=prev?.lift||0
    }
    me=players.find(p=>p.id===id)
    if(!me || !area)return
    if(players.length>old.length && old.length) {play('join');toast('A mage joined the world!')}
    const active=others().filter(p=>p.online&&!p.busy).sort((a,b)=>distance(a,me)-distance(b,me))
    near=active.find(p=>distance(p,me)<=reach)
    const city=cities.find(c=>distance(me,c)<240)
    $('.location').textContent=city?.name||'Western Ghats'
    $('.online-count').textContent=players.filter(p=>p.online).length+' online'
    const hint=$('.nearby')
    hint.hidden=!!near
    const nearest=active[0]
    hint.textContent=nearest?nearest.name+'  ·  '+Math.round(distance(nearest,me))+' m  '+direction(nearest):
      area==='public'?'Explore while you wait for a mage':'Invite a friend to duel'
    const challenge=$('[data-action=challenge]')
    challenge.hidden=!near
    if(near) challenge.querySelector('span').textContent='Duel '+near.name
    atlas()
  }
  function direction(p) {
    return ['→','↘','↓','↙','←','↖','↑','↗'][(8+Math.round(Math.atan2(p.y-me.y,p.x-me.x)*4/Math.PI))%8]
  }
  function draw(ms) {
    raf=requestAnimationFrame(draw)
    if(ms-old<30 || !me)return
    old=ms
    move()
    const t=ms/1000,w=scene.width,h=scene.height
    for(const p of players) {
      p.sx+=(p.x-p.sx)*.54
      p.sy+=(p.y-p.sy)*.54
      p.lift+=((p.fly?38:0)-p.lift)*.25
    }
    const cx=Math.round(me.sx-w/2),cy=Math.round(me.sy-h/2-12)
    ctx.drawImage(map.ground,-map.pad-cx,-map.pad-cy)
    ctx.save()
    ctx.translate(-cx,-cy)
    ctx.textAlign='center'
    ctx.font='16px "Jersey 10"'
    const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
    const visible=o=>Math.abs(o.x-me.x)<w/2+140 && Math.abs(o.y-me.y)<h/2+190
    for(const {sprite,x,y} of map.objects) {
      if(!visible({x,y})) continue
      box(x-sprite.width*.3,y-5,sprite.width*.62,10,'#20274542')
      ctx.drawImage(sprite,Math.round(x-sprite.width/2),Math.round(y+14-sprite.height))
    }
    for(const city of cities) {
      box(city.x-49,city.y-87,98,18,'#161834')
      ctx.fillStyle='#ffdf79'
      ctx.fillText(city.landmark,city.x,city.y-74)
    }
    gems.forEach((g,i)=>{
      if(collected.includes(i))return
      const y=g.y-5+Math.sin(t*3+i)*3
      box(g.x-5,g.y+2,11,3,'#23502977')
      for(let n=-3;n<=3;n++){
        const r=7-Math.abs(n)*2
        box(g.x-r,y+n*2,r*2,2,n>0?'#7229bf':'#bd57ff')
      }
      box(g.x-2,y-4,3,4,'#fdf1ff')
      box(g.x+7,y-6,2,2,'#fff')
    })
    if(goal) {
      ctx.strokeStyle='white';ctx.lineWidth=2
      ctx.beginPath();ctx.ellipse(goal.x,goal.y,8,4,0,0,7);ctx.stroke()
    }
    const labels=[]
    for(const p of [...others(),me]) {
      if(!visible(p))continue
      const moving=Math.abs(p.x-p.sx)+Math.abs(p.y-p.sy)>.3
      const x=Math.round(p.sx),y=Math.round(p.sy),lift=Math.round(p.lift+(moving||p.fly?Math.abs(Math.sin(t*(p.fly?3:10)))*4:0))
      ctx.fillStyle='#22203855'
      ctx.beginPath();ctx.ellipse(x,y,15,5,0,0,7);ctx.fill()
      if(p===me || p===near) {
        ctx.strokeStyle=p===me?'#ffef64':'#fff'
        ctx.lineWidth=1.5
        ctx.stroke()
      }
      if(p.fly) for(let n=0;n<8;n++)box(x+Math.sin(t*4+n)*11,y-(t*46+n*5)%36,2,2,'#fff2aa')
      const sprite=avatars[+p.red](t,moving&&!p.fly)
      ctx.save()
      ctx.translate(x,y-lift)
      if(p.left)ctx.scale(-1,1)
      ctx.drawImage(sprite,-27,-50)
      ctx.restore()
      const label=(p===me?'You':p.name)+(p.busy?' • In duel':!p.online?' • Away':'')
      const width=Math.ceil(ctx.measureText(label).width)+12
      let top=y-66-lift
      while(labels.some(rect=>Math.abs(rect.x-x)<(rect.width+width)/2 && Math.abs(rect.top-top)<18))top-=19
      labels.push({top,width,x})
      box(x-width/2,top,width,17,'#141632ee')
      ctx.fillStyle=p===me?'#ffe464':'white'
      ctx.fillText(label,x,top+13)
    }
    ctx.restore()
  }
  function show({code,players:initial,id:mine}) {
    stop()
    area=code
    id=mine
    map ||= buildMap()
    fly=initial.find(p=>p.id===mine).fly
    app.className='exploring'
    app.innerHTML='<canvas id="map"></canvas><div class="places"><div><strong class="location"></strong><small class="online-count"></small></div>'+
      (area==='public'?'<div class="public">Public world</div>':'<button data-action="invite" title="Copy invite link">'+icon('copy')+' '+code+'</button>')+
      '</div><div class="travel"><span>'+jewel+'<b id="gems">'+balance+'</b></span><button data-action="map">'+plane+' Map</button></div>'+
      '<div class="actions"><div class="nearby"></div>'+button('challenge','<span></span>','swords')+
      '<div class="moves"><button data-action="run">Run <kbd>⇧</kbd></button><span>Tap to move <small>or use WASD</small></span><button data-action="fly">Fly <kbd>F</kbd></button></div></div>'
    scene=$('#map')
    ctx=scene.getContext('2d')
    resize()
    update(initial)
    buttons()
    function point(e){
      goal={x:me.sx+(e.clientX-innerWidth/2)/scale,y:me.sy+(e.clientY-innerHeight/2)/scale-12}
    }
    scene.onpointerdown=e=>{
      drag=e.pointerId
      scene.setPointerCapture(drag)
      point(e)
    }
    scene.onpointermove=e=>{if(drag===e.pointerId)point(e)}
    scene.onpointerup=()=>drag=null
    raf=requestAnimationFrame(draw)
  }
  function stop() {
    cancelAnimationFrame(raf)
    area=offer=me=null
    players=[]
    resetInput()
    last=''
  }
  function buttons() {
    $('[data-action=run]').classList.toggle('active',run)
    $('[data-action=fly]').classList.toggle('active',fly)
  }
  function act(action) {
    switch(action) {
      case 'run':run=!run;buttons();move(true);break
      case 'fly':fly=!fly;buttons();move(true);play('jump');break
      case 'map':travelMap();break
      case 'invite':copy(location.origin+'/?room='+area,'Invite link');break
      case 'challenge':if(near)socket.emit('challenge',near.id);break
      case 'accept':case 'cancel':
        if(offer) socket.emit('respond',{id:offer.id,accept:action==='accept'})
        break
    }
  }
  addEventListener('keydown',e=>{
    if(disabled() || e.repeat || e.ctrlKey || e.metaKey)return
    const key=e.key.toLowerCase()
    if(key==='f')act('fly')
    if(key==='m')act('map')
    if(key==='e')act('challenge')
    keys.add(key)
    move()
  })
  addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());move()})
  addEventListener('resize',()=>{if(area)resize()})
  addEventListener('blur',resetInput)
  modal.addEventListener('cancel',e=>{if(offer){e.preventDefault();act('cancel')}})
  modal.addEventListener('click',e=>{
    const route=e.target.closest('[data-city]')
    if(!route || !area)return
    resetInput()
    socket.emit('travel',+route.dataset.city)
    modal.close()
  })
  socket.on('positions',list=>{if(area)update(list)})
  socket.on('wallet',data=>{
    if(data.balance>balance && collected.length<data.collected.length && area) {play('dice');toast('+1 gem')}
    balance=data.balance
    collected=data.collected
    if($('#gems'))$('#gems').textContent=balance
  })
  socket.on('arrival',i=>{
    fly=false;buttons();play('join')
    scene.animate([{filter:'brightness(4)',scale:1.4},{filter:'brightness(1)',scale:1}],{duration:600})
    toast('Welcome to '+cities[i].name+'!')
  })
  socket.on('offer',data=>{
    offer=data
    modal.close()
    if(!offer)return
    resetInput()
    play('join')
    modal.innerHTML=panel('<h2>Duel Contract</h2><p>'+(offer.incoming?esc(offer.from)+' challenges you!': 'Waiting for '+esc(offer.to)+' to accept…')+'</p><p>Five hits to win. Winner earns 2 gems.</p>'+
      '<div class="timer"><div></div></div>'+(offer.incoming?button('accept','Accept Duel','swords'):'')+
      button('cancel',offer.incoming?'Decline':'Cancel','close','plain'))
    modal.showModal()
    $('dialog .timer div').animate([{scale:'1 1'},{scale:'0 1'}],{duration:15000,fill:'forwards'})
  })
  return {show,stop,act,get active(){return !!area}}
}
