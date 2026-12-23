export const catalog = [
  { key: 'gems', name: '3 gems', price: 15, detail: 'Exchange gold for gems.' },
  { key: 'horse', name: 'Chestnut horse', price: 4, detail: 'Ride faster than running.' },
  { key: 'heal', name: 'Life potion', price: 2, detail: 'Restore 1 HP when you drop to 1 HP.' },
  { key: 'fog', name: 'Mist spell', price: 2, detail: 'Hide two enemy choices for 3 seconds in round 2.' },
  { key: 'curse', name: 'Riddle curse', price: 3, detail: 'Give your rival a tougher question in round 3.' },
]
export function purchase(p, key) {
  const item = catalog.find((row) => row.key === key)
  if (!item) return false
  if (key === 'gems') {
    if (p.gold < item.price) return false
    p.gold -= item.price
    p.balance += 3
  } else {
    if (p.inventory[key] || p.balance < item.price) return false
    p.balance -= item.price
    p.inventory[key] = true
  }
  return true
}
