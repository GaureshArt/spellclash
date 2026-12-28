export const catalog = [
  { key: 'gems', name: '3 gems', price: 15, detail: 'Exchange gold for gems.' },
  { key: 'horse', name: 'Chestnut horse', price: 4, detail: 'Ride faster than running.' },
  { key: 'heal', name: 'Golden Heart', price: 2, detail: 'Use in a duel to gain 1 extra heart, up to 6 HP.' },
  { key: 'fog', name: 'Blackout', price: 2, detail: 'Hide every rival answer and lock typed answers for 2 seconds next round.' },
  { key: 'curse', name: 'Screw You', price: 3, detail: 'Give your rival a harder, map-themed question next round.' },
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
