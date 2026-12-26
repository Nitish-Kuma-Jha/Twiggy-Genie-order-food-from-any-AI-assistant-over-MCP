import {GroupOrder, Order, OrderConfirmation} from '../models/index.js'
import {R, D, dishes} from '../data/catalog.js'
import {getUser} from './user.service.js'
import {safe, isOpen, eta, fee} from './catalog.service.js'
import {availableBalance, sync} from './order.service.js'
import {fail, uid, withLock} from '../utils/helpers.js'

const load = async code => {
  const g = await GroupOrder.findById(String(code)).lean()
  return g && g.status === 'open' && g.expires > Date.now() ? g : fail('This group order is closed or does not exist')
}
const owned = async (host, code) => { const g = await load(code); return g.host === host ? g : fail('Only the host can do this') }

export async function createGroup(host, restaurant_id) {
  const u = await getUser(host), r = R.get(restaurant_id)
  if (r?.city !== u.city) fail('Restaurant not available in your city')
  if (!isOpen(r)) fail('Restaurant is closed')
  const code = uid()
  await GroupOrder.create({_id: code, host, restaurant_id, items: [], status: 'open', expires: Date.now() + 7200000})
  return {code}
}
export const myGroup = async host => {
  const g = (await GroupOrder.find({host, status: 'open'}).sort({expires: -1}).lean())[0]
  return {code: g && g.expires > Date.now() ? g._id : null}
}

/* prefs = {diet, allergens}; the menu only shows what is safe for this person */
export async function viewGroup(code, prefs) {
  const g = await load(code), r = R.get(g.restaurant_id), host = await getUser(g.host)
  const items = g.items.map(({member, dish_id, qty}) => ({member, dish_id, qty, name: D.get(dish_id).name, subtotal: D.get(dish_id).price * qty}))
  const subtotal = items.reduce((s, i) => s + i.subtotal, 0), delivery = items.length ? fee(host, r) : 0
  return {host: host.name, restaurant: r.name, items, subtotal, delivery, total: subtotal + delivery,
    menu: dishes.filter(d => d.restaurant_id === r.id && safe(prefs, d)).map(({id, name, price, veg_type, allergens}) => ({id, name, price, veg_type, allergens}))}
}

export const setItem = (code, member, prefs, {dish_id, qty}) => withLock('group:' + code, async () => {
  const g = await load(code), d = D.get(dish_id)
  if (!d || d.restaurant_id !== g.restaurant_id) fail('Dish is not from this restaurant')
  if (qty > 0 && !safe(prefs, d)) fail('Blocked by your diet or allergen settings')
  const items = g.items.filter(i => !(i.member === member && i.dish_id === dish_id))
  if (qty > 0) items.push({member, dish_id, qty, diet: prefs.diet, allergens: prefs.allergens, other_allergens: prefs.other_allergens || []})
  if (items.length > 60) fail('Group order is full')
  await GroupOrder.updateOne({_id: code}, {$set: {items}})
  return viewGroup(code, prefs)
})

/* Checks every line against the person who added it, then the host's balance */
async function validate(host, code) {
  await sync(host)
  const g = await owned(host, code), u = await getUser(host), r = R.get(g.restaurant_id)
  if (!g.items.length) fail('Nobody has added anything yet')
  if (!isOpen(r)) fail('Restaurant is closed')
  if (g.items.some(i => !safe(i, D.get(i.dish_id)))) fail('An item breaks its owner\'s diet or allergens')
  const qty = {}
  for (const i of g.items) qty[i.dish_id] = (qty[i.dish_id] || 0) + i.qty
  const items = Object.entries(qty).map(([k, n]) => ({dish_id: k, name: D.get(k).name, price: D.get(k).price, qty: n, subtotal: D.get(k).price * n, restaurant_id: r.id}))
  const subtotal = items.reduce((s, i) => s + i.subtotal, 0), delivery = fee(u, r), total = subtotal + delivery
  const {available} = await availableBalance(host)
  if (available != null && total > available) fail(`Insufficient balance: total ₹${total}, available ₹${available}`, 'INSUFFICIENT_BALANCE')
  const bill = {items, restaurant: r.name, subtotal, delivery, total, eta: eta(u, r, Math.max(...items.map(i => D.get(i.dish_id).prep_minutes)))}
  return {g, bill, hash: JSON.stringify([code, g.items, total])}
}
export async function previewGroup(host, code) {
  const {bill, hash} = await validate(host, code), confirmation_id = uid() + uid()
  await OrderConfirmation.create({_id: confirmation_id, id: host, expires: Date.now() + 300000, hash, used: false})
  return {...bill, confirmation_id}
}
export const placeGroup = (host, code, {confirmation_id, confirm_high_value}) => withLock(host, async () => {
  const c = await OrderConfirmation.findById(String(confirmation_id)).lean()
  if (!c || c.id !== host || c.used || Date.now() >= c.expires) fail('Invalid or expired confirmation')
  const {bill, hash} = await validate(host, code)
  if (hash !== c.hash) fail('Group order changed. Preview again')
  if (bill.total > 2000 && confirm_high_value !== true) fail('Orders above ₹2000 need confirm_high_value=true')
  if (!await OrderConfirmation.findOneAndUpdate({_id: c._id, used: false}, {$set: {used: true}}).lean()) fail('Confirmation already used')
  if (!await GroupOrder.findOneAndUpdate({_id: code, status: 'open'}, {$set: {status: 'ordered'}}).lean()) fail('Already ordered')
  const order_id = 'O' + uid().slice(0, 10)
  await Order.create({_id: order_id, order_id, user: host, ...bill, status: 'PLACED', at: Date.now(), charged: false})
  return {order_id, total: bill.total}
})
export async function closeGroup(host, code) {
  await owned(host, code)
  await GroupOrder.updateOne({_id: code}, {$set: {status: 'closed'}})
  return {ok: true}
}
