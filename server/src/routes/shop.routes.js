import {Router} from 'express'
import {handle} from '../middleware/error.js'
import * as c from '../controllers/shop.controller.js'
export default Router()
  .get('/restaurants', handle(c.restaurants)).get('/restaurants/:id/menu', handle(c.menu)).get('/moods', handle(c.moods))
  .get('/cart', handle(c.viewCart)).post('/cart', handle(c.addToCart)).delete('/cart', handle(c.clearCart))
  .post('/orders/preview', handle(c.preview)).post('/orders', handle(c.place)).get('/orders', handle(c.listOrders))
  .post('/orders/:id/cancel', handle(c.cancel)).get('/events', c.stream).get('/suggestions', handle(c.suggestions))
