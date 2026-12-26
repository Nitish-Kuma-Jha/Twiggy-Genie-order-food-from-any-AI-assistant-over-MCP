import {User} from '../models/index.js'
import {restaurants} from '../data/catalog.js'
import {fail, uid} from '../utils/helpers.js'

export async function createUser(p) {
  const city = restaurants.filter(r => r.city === p.city)
  if (!city.length) fail('Unsupported city')
  const avg = k => city.reduce((s, r) => s + r[k], 0) / city.length
  const id = uid()
  const user = {name: 'Guest', allergens: [], other_allergens: [], budget: null, language: 'en', phone: '', address: '',
    ...p, id, lat: p.lat ?? avg('lat'), lng: p.lng ?? avg('lng')}
  await User.create({...user, _id: id})
  return user
}
export const getUser = async id => await User.findById(id).lean() || fail('Unknown user')
export const updateUser = (id, changes) => User.updateOne({_id: id}, {$set: changes})
export const publicUser = ({_id, passwordHash, paidOrders, ...u}) => u
