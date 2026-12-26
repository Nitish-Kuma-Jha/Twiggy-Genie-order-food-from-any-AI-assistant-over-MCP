import crypto from 'crypto'
if (process.env.VERCEL && !(process.env.JWT_SECRET && process.env.MONGODB_URI))
  throw new Error('Set JWT_SECRET and MONGODB_URI in the Vercel project settings')
export const env = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017',
  mongoDb: process.env.MONGODB_DB || 'twiggy'
}
