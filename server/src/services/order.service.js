import {Order, User, Cart, OrderConfirmation} from '../models/index.js'
import {R, D} from '../data/catalog.js'
import {getUser} from './user.service.js'
import {safe, isOpen} from './catalog.service.js'
import {viewCart} from './cart.service.js'
import {fail, uid, withLock} from '../utils/helpers.js'

const FLOW = ['PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED']
const ACTIVE = FLOW.slice(0, -1)
const pub = ({_id, user, charged, ...o}) => o

/* Balance left after holding money for orders still on the way (null = no limit) */
export async function availableBalance(id) {
  const {budget} = await getUser(id)
  if (budget == null) return {balance: null, reserved: 0, available: null}
  const open = await Order.find({user: id, status: {$in: ACTIVE}}).lean()
  const reserved = open.reduce((s, o) => s + o.total, 0)
  return {balance: budget, reserved, available: Math.max(0, budget - reserved)}
}

async function validate(id, budget) {
  const u = await getUser(id), v = await viewCart(id)
  if (!v.items.length) fail('Cart is empty')
  for (const i of v.items) {
    if (!safe(u, D.get(i.dish_id))) fail('Cart has a restricted item')
    if (!isOpen(R.get(i.restaurant_id))) fail('Restaurant is closed')
  }
  const {reserved, available} = await availableBalance(id)
  if (available != null && v.total > available) fail(`Insufficient balance: total ₹${v.total}, available ₹${available}` +
    (reserved ? ` (₹${reserved} held for orders on the way)` : ''), 'INSUFFICIENT_BALANCE')
  if (budget && v.total > budget) fail(`Total ₹${v.total} is over your budget ₹${budget}`)
  return v
}
const hash = async id => {
  const u = await getUser(id)
  return JSON.stringify([await viewCart(id), u.diet, u.allergens, u.other_allergens])
}

export async function previewOrder(id, {budget} = {}) {
  await sync(id)
  const v = await validate(id, budget), confirmation_id = uid() + uid(), expires = Date.now() + 300000
  await OrderConfirmation.create({_id: confirmation_id, id, budget, expires, hash: await hash(id), used: false})
  const u = await getUser(id)
  return {...v, confirmation_id, expires_at: new Date(expires).toISOString(),
    needs_high_value_confirmation: v.total > 2000, needs_allergen_confirmation: !!u.other_allergens?.length}
}

export const placeOrder = (id, {confirmation_id, confirm_high_value = false, confirm_unverified_allergens = false}) => withLock(id, async () => {
  await sync(id)
  const c = await OrderConfirmation.findById(String(confirmation_id)).lean()
  if (!c || c.id !== id) fail('Invalid confirmation ID')
  if (c.used) fail('Confirmation already used')
  if (Date.now() >= c.expires) fail('Confirmation expired')
  if (c.hash !== await hash(id)) fail('Cart changed. Preview again')
  const v = await validate(id, c.budget)
  if (v.total > 2000 && confirm_high_value !== true) fail('Orders above ₹2000 need confirm_high_value=true')
  if ((await getUser(id)).other_allergens?.length && confirm_unverified_allergens !== true)
    fail('Your other allergies cannot be verified from dish data. Confirm with confirm_unverified_allergens=true')
  // atomic claims: only one request can use this confirmation and this cart
  if (!await OrderConfirmation.findOneAndUpdate({_id: c._id, used: false}, {$set: {used: true}}).lean()) fail('Confirmation already used')
  if (!await Cart.findOneAndDelete({_id: id}).lean()) fail('Cart changed. Preview again')
  const order_id = 'O' + uid().slice(0, 10)
  const order = {order_id, user: id, ...v, status: 'PLACED', at: Date.now(), charged: false}
  await Order.create({...order, _id: order_id})
  return pub(order)
})

/* Deducts a delivered order exactly once: the filter and update are one atomic operation */
async function settle(o) {
  await User.updateOne({_id: o.user, budget: {$ne: null}, paidOrders: {$ne: o.order_id}},
    {$inc: {budget: -o.total}, $push: {paidOrders: o.order_id}})
  await User.updateOne({_id: o.user, budget: {$lt: 0}}, {$set: {budget: 0}})
  await Order.updateOne({_id: o._id}, {$set: {charged: true}})
}

/* Moves one order to a later stage. The status filter makes it atomic across server instances */
async function move(o, status) {
  const next = await Order.findOneAndUpdate({_id: o._id, status: o.status}, {$set: {status}}, {new: true}).lean()
  if (next?.status === 'DELIVERED') await settle(next)
}
export const advance = async orderId => {
  const o = await Order.findById(orderId).lean()
  if (o && ACTIVE.includes(o.status)) await move(o, FLOW[FLOW.indexOf(o.status) + 1])
}
/* Simulator: status follows the clock, so it needs no background timers (works on serverless) */
export async function sync(id) {
  const step = +process.env.STEP_MS || 10000
  for (const o of await Order.find({user: id, status: {$in: ACTIVE}}).lean()) {
    const due = Math.min(FLOW.length - 1, Math.floor((Date.now() - o.at) / step))
    if (due > FLOW.indexOf(o.status)) await move(o, FLOW[due])
  }
  for (const o of await Order.find({user: id, status: 'DELIVERED', charged: false}).lean()) await settle(o)
}

async function own(id, orderId) {
  const o = orderId ? await Order.findById(String(orderId)).lean() : (await Order.find({user: id}).sort({at: -1}).lean())[0]
  return o && o.user === id ? o : fail('Order not found')
}
export const trackOrder = async (id, {order_id} = {}) => { await sync(id); return pub(await own(id, order_id)) }
export const listOrders = async id => { await sync(id); return (await Order.find({user: id}).sort({at: 1}).lean()).map(pub) }
export const cancelOrder = (id, {order_id} = {}) => withLock(id, async () => {
  await sync(id)
  const o = await own(id, order_id)
  if (!['PLACED', 'ACCEPTED'].includes(o.status)) fail(`Cannot cancel: order is ${o.status}`)
  const next = await Order.findOneAndUpdate({_id: o._id, status: o.status}, {$set: {status: 'CANCELLED'}}, {new: true}).lean()
  if (!next) fail('Order status changed. Try again')
  return pub(next)
})
