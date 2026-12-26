import jwt from 'jsonwebtoken'
import {env} from '../config/env.js'
import {User} from '../models/index.js'

export const signToken = u => jwt.sign({sub: u.id}, env.jwtSecret, {expiresIn: '12h'})
export async function auth(req, res, next) {
  try {
    req.uid = jwt.verify((req.headers.authorization || '').slice(7) || req.query.token, env.jwtSecret).sub
    if (!await User.exists({_id: req.uid})) throw 0
    next()
  } catch { res.status(401).json({error: 'Unauthorized'}) }
}
