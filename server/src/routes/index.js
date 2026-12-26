import {Router} from 'express'
import {handle} from '../middleware/error.js'
import {auth} from '../middleware/auth.js'
import {handleMcp} from '../mcp/server.js'
import * as authC from '../controllers/auth.controller.js'
import userRoutes from './user.routes.js'
import shopRoutes from './shop.routes.js'
import groupRoutes, {guestGroups} from './group.routes.js'
import chatRoutes from './chat.routes.js'

const router = Router()
router.post('/api/eval/token', handle(authC.evalToken))
router.post('/api/register', handle(authC.register))
router.post('/api/login', handle(authC.login))
// stateless server: no GET stream (it would hang a serverless function)
router.get('/mcp', (req, res) => res.status(405).set('Allow', 'POST').end())
router.all('/mcp', auth, handle(handleMcp))
router.use('/api/group', guestGroups)
router.use('/api', auth, userRoutes, shopRoutes, chatRoutes, groupRoutes)
export default router
