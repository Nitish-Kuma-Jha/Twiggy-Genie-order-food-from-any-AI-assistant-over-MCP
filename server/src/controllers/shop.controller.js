import * as catalog from '../services/catalog.service.js'
import * as cart from '../services/cart.service.js'
import * as orders from '../services/order.service.js'
import {insights} from '../services/mood.service.js'
import {suggest} from '../services/suggest.service.js'
import {cartItem} from '../validators/schemas.js'

export const restaurants = ({uid, query: q}) => catalog.searchRestaurants(uid, {query: String(q.q || ''), cuisine: q.cuisine || undefined,
  min_rating: +q.rating || 0, veg_only: q.veg === '1', max_price_band: +q.price || 9, max_eta: +q.eta || undefined, open_only: q.open === '1', page: +q.page || 1})
export const menu = req => catalog.getMenu(req.uid, {restaurant_id: req.params.id, page: +req.query.page || 1, veg_only: req.query.veg === '1'})
export const moods = req => insights(req.uid, String(req.query.mood || 'Comfort'))
export const suggestions = req => suggest(req.uid)
export const viewCart = req => cart.viewCart(req.uid)
export const addToCart = req => cart.addToCart(req.uid, cartItem.parse(req.body))
export const clearCart = req => cart.clearCart(req.uid)
export const preview = req => orders.previewOrder(req.uid)
export const place = req => orders.placeOrder(req.uid, req.body)
export const listOrders = req => orders.listOrders(req.uid)
export const cancel = req => orders.cancelOrder(req.uid, {order_id: req.params.id})
/* Live tracking over SSE. Polls MongoDB and closes before the serverless limit; EventSource reconnects */
export async function stream(req, res) {
  res.set({'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache'}).flushHeaders()
  let last = req.headers['last-event-id'], closed = false
  req.on('close', () => { closed = true })
  res.write('retry: 2000\n\n')
  try {
    for (const end = Date.now() + 25000; !closed && Date.now() < end; await new Promise(r => setTimeout(r, 3000))) {
      const state = (await orders.listOrders(req.uid)).map(o => o.order_id + ':' + o.status).join(',') || 'none'
      if (state !== last) res.write(`id: ${state}\ndata: {}\n\n`)
      last = state
    }
  } catch (e) { console.error('Stream error:', e.message) }
  res.end()
}
