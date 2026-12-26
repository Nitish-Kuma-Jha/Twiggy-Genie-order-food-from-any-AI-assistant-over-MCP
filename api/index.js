// Vercel serverless entry: connect and seed once per instance, then hand over to Express
import {app} from '../server/src/app.js'
import {env} from '../server/src/config/env.js'
import {connectDB} from '../server/src/config/db.js'
import {seedCatalog, seedDemoUser} from '../server/src/config/seed.js'

let ready
export default async function handler(req, res) {
  try {
    ready ||= connectDB(env.mongoUri, env.mongoDb).then(seedCatalog).then(seedDemoUser)
    await ready
  } catch (e) {
    ready = undefined
    console.error('Startup failed:', e.message)
    return res.status(503).json({error: 'Database unavailable'})
  }
  return app(req, res)
}
