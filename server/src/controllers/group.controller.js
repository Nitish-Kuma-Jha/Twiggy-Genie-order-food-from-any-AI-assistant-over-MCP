import {z} from 'zod'
import * as g from '../services/group.service.js'
import {getUser} from '../services/user.service.js'
import {profile} from '../validators/schemas.js'

const prefs = profile.pick({diet: true, allergens: true})
const line = z.object({dish_id: z.string(), qty: z.number().int().min(0).max(10)})
const member = z.string().trim().min(1).max(30)
const guest = q => prefs.parse({diet: q.diet || 'nonveg', allergens: q.allergens ? String(q.allergens).split(',') : []})

export const guestView = req => g.viewGroup(req.params.code, guest(req.query))
// "(guest)" stops a visitor from editing an account holder's items by using their name
export const guestItem = req => g.setItem(req.params.code, member.parse(req.body.member) + ' (guest)', prefs.parse(req.body), line.parse(req.body))
export const mine = req => g.myGroup(req.uid)
export const create = req => g.createGroup(req.uid, String(req.body.restaurant_id))
export const view = async req => g.viewGroup(req.params.code, await getUser(req.uid))
export async function item(req) {
  const u = await getUser(req.uid)
  return g.setItem(req.params.code, u.name, u, line.parse(req.body))
}
export const preview = req => g.previewGroup(req.uid, req.params.code)
export const place = req => g.placeGroup(req.uid, req.params.code, req.body)
export const close = req => g.closeGroup(req.uid, req.params.code)
