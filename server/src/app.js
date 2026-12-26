import express from 'express'
import rateLimit from 'express-rate-limit'
import {fileURLToPath} from 'url'
import routes from './routes/index.js'
import {errorHandler} from './middleware/error.js'

export const app = express()
app.set('trust proxy', 1) // real client IP behind Vercel/Render, for rate limiting
app.use(express.json({limit: '50kb'}), rateLimit({windowMs: 60000, limit: 300}))
app.use(express.static(fileURLToPath(new URL('../../client/dist', import.meta.url))))
app.use(routes)
app.use(errorHandler)
