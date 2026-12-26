import {getUser, updateUser, publicUser} from '../services/user.service.js'
import {sync} from '../services/order.service.js'
import {profile} from '../validators/schemas.js'

export const me = async req => { await sync(req.uid); return publicUser(await getUser(req.uid)) }
export async function updateMe(req) {
  const changes = profile.omit({city: true}).partial().parse(req.body)
  if (Object.keys(changes).length) await updateUser(req.uid, changes)
  return me(req)
}
