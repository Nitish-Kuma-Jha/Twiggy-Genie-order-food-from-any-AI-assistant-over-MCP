import {Router} from 'express'
import {handle} from '../middleware/error.js'
import * as c from '../controllers/group.controller.js'
// Friends join with the unguessable code, no account needed
export const guestGroups = Router().get('/:code', handle(c.guestView)).post('/:code/items', handle(c.guestItem))
export default Router()
  .get('/groups', handle(c.mine)).post('/groups', handle(c.create))
  .get('/groups/:code', handle(c.view)).post('/groups/:code/items', handle(c.item))
  .post('/groups/:code/preview', handle(c.preview)).post('/groups/:code/order', handle(c.place)).delete('/groups/:code', handle(c.close))
