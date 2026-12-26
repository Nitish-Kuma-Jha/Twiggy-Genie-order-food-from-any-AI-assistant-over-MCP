import {Cart} from '../models/index.js'
import {R, D} from '../data/catalog.js'
import {getUser} from './user.service.js'
import {safe, isOpen, eta, fee} from './catalog.service.js'
import {fail} from '../utils/helpers.js'

const read = async id => (await Cart.findById(id).lean())?.items || {}

export async function viewCart(id) {
  const u = await getUser(id)
  const items = Object.entries(await read(id)).map(([k, qty]) => {
    const d = D.get(k)
    return {dish_id: k, name: d.name, price: d.price, qty, subtotal: d.price * qty, restaurant_id: d.restaurant_id}
  })
  const r = items[0] && R.get(items[0].restaurant_id)
  const subtotal = items.reduce((s, i) => s + i.subtotal, 0), delivery = r ? fee(u, r) : 0
  return {items, restaurant: r?.name ?? null, subtotal, delivery, total: subtotal + delivery,
    eta: r ? eta(u, r, Math.max(...items.map(i => D.get(i.dish_id).prep_minutes))) : 0}
}
export async function addToCart(id, {dish_id, qty = 1}) {
  const u = await getUser(id), d = D.get(dish_id) || fail('Unknown dish'), r = R.get(d.restaurant_id)
  const items = {...await read(id)}
  if (!(Number.isInteger(qty) && qty >= 0 && qty <= 50)) fail('Quantity must be 0-50')
  if (qty === 0) delete items[dish_id]
  else {
    if (!safe(u, d)) fail('Blocked by your diet or allergen settings')
    if (r.city !== u.city) fail('Restaurant does not deliver to your city')
    if (!isOpen(r)) fail('Restaurant is closed')
    if (!Object.keys(items).every(k => D.get(k).restaurant_id === r.id)) fail('Cart has another restaurant. Clear it first')
    items[dish_id] = qty
  }
  await Cart.updateOne({_id: id}, {$set: {items}}, {upsert: true})
  return viewCart(id)
}
export async function clearCart(id) {
  await Cart.deleteOne({_id: id})
  return viewCart(id)
}
