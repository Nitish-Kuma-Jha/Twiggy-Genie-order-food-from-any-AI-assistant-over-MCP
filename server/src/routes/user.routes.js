import {Router} from 'express'
import {handle} from '../middleware/error.js'
import * as c from '../controllers/user.controller.js'
export default Router().get('/me', handle(c.me)).put('/me', handle(c.updateMe))
