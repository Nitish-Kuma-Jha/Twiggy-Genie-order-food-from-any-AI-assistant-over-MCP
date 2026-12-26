import crypto from 'crypto'

export class AppError extends Error {
  constructor(message, code) { super(message); this.code = code }
}
export const fail = (message, code) => { throw new AppError(message, code) }
export const uid = () => crypto.randomBytes(16).toString('hex')

// Serialises balance-sensitive work per user (single server instance)
const queues = new Map()
export function withLock(key, task) {
  const next = (queues.get(key) || Promise.resolve()).then(task)
  const tail = next.catch(() => {}).then(() => { if (queues.get(key) === tail) queues.delete(key) })
  queues.set(key, tail)
  return next
}
