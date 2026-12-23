export const cities = [
  { name:'Mumbai', x:380, y:380, landmark:'Harbor Gate' },
  { name:'Pune', x:2000, y:1100, landmark:'Hill Fort' }
]
export const mapSize = { x:2400, y:1500 }
export const reach = 95, fare = 3
export const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
export const gems = [
  ...cities.flatMap(({x,y})=>[[86,48],[-105,72],[20,145],[-155,-68],[158,-57],[185,118]].map(([dx,dy])=>({x:x+dx,y:y+dy}))),
  ...Array.from({length:13},(_,i)=>({x:575+i*100,y:458+i*46+Math.sin(i)*35}))
]
export const coast = y=> 106 + 44*Math.sin(y/93) + 28*Math.sin(y/36)
export function advance(p,dir,dt) {
  const speed=p.fly?165:p.run?100:55
  const step=dt*speed/Math.max(1,Math.hypot(dir.x,dir.y))
  p.y=Math.max(0,Math.min(mapSize.y,p.y+dir.y*step))
  p.x=Math.max(p.fly?0:coast(p.y),Math.min(mapSize.x,p.x+dir.x*step))
}
