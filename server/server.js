import {app} from './src/app.js'
import {env} from './src/config/env.js'
import {connectDB} from './src/config/db.js'
import {seedCatalog, seedDemoUser} from './src/config/seed.js'

await connectDB(env.mongoUri, env.mongoDb)
await seedCatalog()
await seedDemoUser()
app.listen(env.port, () => console.log(`http://localhost:${env.port}`))
