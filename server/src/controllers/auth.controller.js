import bcrypt from 'bcryptjs'
import {User} from '../models/index.js'
import {createUser} from '../services/user.service.js'
import {signToken} from '../middleware/auth.js'
import {profile, credentials} from '../validators/schemas.js'
import {fail, withLock} from '../utils/helpers.js'

export const evalToken = async req => ({token: signToken(await createUser(profile.parse(req.body)))})
export async function register(req) {
  const {email, password} = credentials.parse(req.body)
  return withLock('register:' + email, async () => {
    if (await User.exists({email})) fail('Email already registered')
    const user = await createUser({...profile.parse(req.body), email, passwordHash: bcrypt.hashSync(password, 10)})
    return {token: signToken(user)}
  })
}
export async function login(req) {
  const {email, password} = credentials.parse(req.body)
  const user = await User.findOne({email}).lean()
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) fail('Wrong email or password')
  return {token: signToken(user)}
}
