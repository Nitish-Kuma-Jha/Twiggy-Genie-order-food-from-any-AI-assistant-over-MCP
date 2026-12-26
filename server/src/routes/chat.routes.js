import {Router} from 'express'
import {handle} from '../middleware/error.js'
import * as c from '../controllers/chat.controller.js'
export default Router()
  .get('/chats', handle(c.list)).post('/chats', handle(c.create))
  .get('/chats/:id', handle(c.get)).patch('/chats/:id', handle(c.rename)).delete('/chats/:id', handle(c.remove))
  .post('/chats/:id/messages', handle(c.message))
