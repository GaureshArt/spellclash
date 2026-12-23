import {box,part,renderer} from './voxel.js'
import {cities,coast,mapSize} from '../shared/map.js'

function sprite(w,h,build,angle=-.32) {
  const canvas=document.createElement('canvas')
  const mesh=part()
  mesh.rotation.y=angle
  mesh.position.set(w/2,14,0)
  build((...args)=>box(mesh,...args))
  const view=renderer(canvas)
  view.resize(w,h,mesh)
  view.paint()
  return canvas
}
function tree(hue) {
  const greens=[[0x175c50,0x198742,0x54ac32,0x99cf37],[0x144554,0x16604c,0x118258,0x37ab47],[0x963651,0xc24443,0xf67f30,0xffbf45]][hue]
  return sprite(64,88,b=>{
    b(0,0,0,8,29,8,0x63373b)
    b(2,4,3,2,20,2,0xa05c37)
    for(const [x,y,z,size] of [[-6,16,2,21],[10,22,0,17],[0,25,-7,24],[-4,32,3,19]]) {
      b(x,y,z,size,9,size,greens[0])
      b(x,y+4,z,size+3,8,size+3,greens[1])
      b(x,y+11,z,size-2,6,size-2,greens[2])
      b(x,y+16,z,size-9,3,size-9,greens[3])
      b(x+4,y+10,z+size/2,5,3,4,greens[3])
    }
  })
}
function cottage(color) {
  return sprite(112,105,b=>{
    b(0,0,0,55,32,43,0xe8a763)
    b(0,0,0,58,4,45,0x8a5145)
    for(const x of [-24,24]) b(x,0,22,5,32,3,0x7f4334)
    b(-9,0,22,15,23,3,0x603037)
    b(-5,8,24,2,2,2,0xffe56e)
    b(11,10,22,15,13,3,0x762d38)
    b(11,12,24,11,9,2,0x8bffff)
    b(11,11,25,2,12,2,0x762d38)
    b(0,31,0,65,4,55,0x843237)
    for(let i=0;i<7;i++) b(0,35+4*i,0,64-6*i,4,55-6*i,color)
    b(-14,42,-5,8,23,8,0x804146)
    b(-14,62,-5,10,4,10,0x9d6153)
  })
}
function gate(fort) {
  return sprite(256,165,b=>{
    const stone=fort?0xa64d32:0xdc9455
    const trim=fort?0xca6b3b:0xffc770
    const dark=fort?0x693336:0x985032
    const roof=fort?0xdc4927:0x338596
    for(const s of [-1,1]) {
      b(s*55,0,0,57,46,22,stone)
      for(let n=0;n<6;n++) b(s*(27+10*n),46,0,6,6,22,trim)
      for(let n=0;n<3;n++) {
        b(s*(37+10*n),19,11,6,16,3,dark)
        b(s*(37+10*n),19,13,4,14,2,0x412938)
      }
      for(const x of [24,76]) {
        let h=x===24?82:60
        b(s*x,0,0,21,h,32,stone)
        b(s*x,1,0,25,7,36,dark)
        b(s*x,h-7,0,26,6,37,dark)
        b(s*x,h-4,0,28,4,39,trim)
        b(s*x,31,0,23,4,33,trim)
        for(const dx of [-7,7]) b(s*x+dx,9,16,3,h-16,2,trim)
        b(s*x,h-32,16,6,14,3,0x3e2340)
        for(let n=0;n<5;n++)b(s*x,h+n*4,0,24-4*n,4,30-5*n,roof)
        b(s*x,h+18,0,2,16,2,0xffc432)
        b(s*x+7,h+26,0,13,7,2,0xff4527)
      }
      for(let i=0;i<4;i++) b(s*(13-1.5*i),34+4*i,0,4+i*3,5,23,trim)
    }
    b(0,50,0,38,18,23,stone)
    b(0,65,0,38,6,26,trim)
    b(0,52,12,8,8,2,0xffce4e)
    for(let i=0;i<4;i++) b(0,71+i*4,0,37-7*i,4,28-5*i,roof)
  },-.09)
}

export function buildMap() {
  const ground=document.createElement('canvas'),pad=540
  ground.width=mapSize.x+pad*2
  ground.height=mapSize.y+pad*2
  const ctx=ground.getContext('2d')
  ctx.translate(pad,pad)
  let seed=8425
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const pick=list=>list[Math.floor(rand()*list.length)]
  const objects=[]
  const add=(sprite,x,y)=>objects.push({sprite,x,y})
  const trees=[tree(0),tree(1),tree(2)]
  const homes=[cottage(0xe14c33),cottage(0x3072b6),cottage(0x844499)]
  const ridge=sprite(128,120,b=>{
    for(let i=0;i<7;i++){
      b(0,i*11,0,92-11*i,12,68-i*8,i>4?0x459850:0x53586c)
      b(0,i*11+9,0,94-11*i,4,70-i*8,0x7eb544)
    }
  })
  const lamp=sprite(36,54,b=>{
    b(0,0,0,4,24,4,0x64343b)
    b(0,20,0,8,10,8,0xffdd6c)
    b(0,29,0,11,3,10,0xb64134)
    b(0,32,0,6,4,6,0xfb7440)
  })
  const roadY=x=>380+(x-380)*.444 + Math.sin((x-380)/129)*48
  const grasses=[0x72b345,0x72b345,0x79bb45,0x84c34e,0x75b74c]
  ctx.fillStyle='#6db848'
  ctx.fillRect(-pad,-pad,ground.width,ground.height)
  for(let y=-pad;y<mapSize.y+pad;y+=8) {
    const sea=Math.round(coast(y)/6)*6
    for(let x=sea;x<mapSize.x+pad;x+=8) {
      const trail=Math.abs(roadY(x)-y)
      const plaza=cities.some(c=>Math.abs(x-c.x)<131 && Math.abs(y-c.y)<83)
      const lane=cities.some(c=>Math.abs(x-c.x)<15 && Math.abs(y-c.y)<260)
      const sand=x-sea<50 || (trail<18+rand()*7 && x<2135) || lane || plaza
      const hue=Math.cos(y/32)+Math.sin(x/26)+Math.sin((x-y)/67)
      ctx.fillStyle=sand?pick(['#e9bb65','#f4ce75','#f2c770','#f2c770']):'#'+grasses[Math.min(4,Math.max(0,Math.round(2+hue*.65+rand()-.5)))].toString(16)
      ctx.fillRect(x,y,8,8)
      if(rand()<.31) {
        ctx.fillStyle=sand?pick(['#ffe596','#d99f54']):pick(['#a8d751','#569c39','#599c4a'])
        ctx.fillRect(x+1,y+2,2,3)
        ctx.fillRect(x+4,y+1,2,2)
        if(!sand && rand()<.13) {
          ctx.fillStyle=pick(['#fff7ae','#ff9a61','#ffdb59','#fff'])
          ctx.fillRect(x,y,4,3)
        }
      }
    }
    for(const [dx,col] of [[0,'#ffffb2'],[-5,'#70efe4'],[-13,'#2ec5dc'],[-25,'#1badd9'],[-47,'#1489ce']]){
      ctx.fillStyle=col
      ctx.fillRect(-pad,y,sea+dx+pad,8)
    }
    for(let i=0;i<8;i++){
      ctx.fillStyle=pick(['#5eeaff','#36acdc'])
      ctx.fillRect(Math.round(sea-15-rand()*370),y+2,Math.floor(rand()*14)+4,2)
    }
  }
  for(let i=0;i<2700;i++){
    const x=rand()*2800, y=rand()*2040-240
    if(x<coast(y)+40 || Math.abs(y-roadY(x))<65 || cities.some(c=>Math.abs(c.x-x)<215 && Math.abs(c.y-y)<194))continue
    add(x>820 && x<1540 && rand()<.23?ridge:pick([trees[0],trees[0],trees[1],trees[1],trees[2]]),x,y)
  }
  cities.forEach(({x,y},i)=>{
    add(gate(i),x,y-66)
    for(const s of [-1,1]){
      add(homes[i],x+s*169,y-86)
      add(homes[i+1],x+s*177,y+156)
      for(let n=-1;n<=1;n++) add(trees[n+1],x+s*(128+n*30),y+132+rand()*22)
      add(trees[0],x+s*116,y-72)
      add(lamp,x+s*55,y-55)
      add(lamp,x+s*55,y+73)
      add(lamp,x+s*128,y-13)
    }
  })
  return {ground,pad,objects:objects.sort((a,b)=>a.y-b.y)}
}
