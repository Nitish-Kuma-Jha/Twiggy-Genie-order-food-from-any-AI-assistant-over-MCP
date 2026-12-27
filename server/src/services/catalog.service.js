import {restaurants, dishes, R} from '../data/catalog.js'
import {getUser} from './user.service.js'
import {fail} from '../utils/helpers.js'

export function safe(u, d) {
  const n = d.name?.toLowerCase() ?? ''
  if ((u.other_allergens || []).some(x => n.includes(x.toLowerCase().replace(/s$/, '')))) return false
  if (!Array.isArray(d.allergens) || d.allergens.some(a => u.allergens.includes(a))) return false
  if (u.diet === 'nonveg') return true
  if (u.diet === 'egg') return d.veg_type !== 'nonveg'
  return d.veg_type === 'veg' && !d.allergens.includes('egg') && (u.diet !== 'jain' || d.jain_friendly === true)
}
export function isOpen(r) {
  if (!r.is_open) return false
  if (process.env.IGNORE_HOURS === '1') return true
  const t = new Date(Date.now() + 19800000).toISOString().slice(11, 16), [a, b] = r.open_hours.split('-')
  return a <= b ? t >= a && t <= b : t >= a || t <= b
}
const km = (a, b) => {
  const q = Math.PI / 180
  const h = Math.sin((b.lat - a.lat) * q / 2) ** 2 + Math.cos(a.lat * q) * Math.cos(b.lat * q) * Math.sin((b.lng - a.lng) * q / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}
export const eta = (u, r, prep) => Math.ceil(prep + km(u, r) * 3)
export const fee = (u, r) => Math.round(20 + km(u, r) * 5)
const view = (u, d) => {
  const r = R.get(d.restaurant_id)
  const {description, ...dish} = d // untrusted free text is never sent to users or agents
  return {...dish, restaurant: r.name, open: isOpen(r), eta: eta(u, r, d.prep_minutes)}
}

const prep = new Map(), veg = new Set()
for (const d of dishes) {
  prep.set(d.restaurant_id, [...prep.get(d.restaurant_id) || [], d.prep_minutes])
  if (d.veg_type === 'veg') veg.add(d.restaurant_id)
}
for (const [id, list] of prep) prep.set(id, list.reduce((a, b) => a + b, 0) / list.length)
const rEta = (u, r) => eta(u, r, prep.get(r.id) ?? 15)

export async function searchRestaurants(id, {query = '', cuisine, min_rating = 0, max_price_band = 9, max_eta, open_only, veg_only, page = 1} = {}) {
  const u = await getUser(id), q = query.toLowerCase()
  return restaurants.filter(r => r.city === u.city && r.name.toLowerCase().includes(q) && (!cuisine || r.cuisine === cuisine) &&
      r.rating >= min_rating && r.price_band <= max_price_band && (!max_eta || rEta(u, r) <= max_eta) && (!veg_only || veg.has(r.id)) && (!open_only || isOpen(r)))
    .sort((a, b) => b.rating - a.rating).slice((page - 1) * 12, page * 12)
    .map(({description, ...r}) => ({...r, open: isOpen(r), eta: rEta(u, r)}))
}
export async function getMenu(id, {restaurant_id, page = 1, veg_only}) {
  const u = await getUser(id)
  if (R.get(restaurant_id)?.city !== u.city) fail('Restaurant not available in your city')
  return dishes.filter(d => d.restaurant_id === restaurant_id && safe(u, d) && (!veg_only || d.veg_type === 'veg')).slice((page - 1) * 30, page * 30).map(d => view(u, d))
}
export async function findDishes(id, {terms = [], cuisine, dessert, max_price, max_eta, spice_min = 0, spice_max = 5, limit = 3, diet} = {}) {
  const u = {...await getUser(id), ...(diet && {diet})}
  return dishes.filter(d => {
    const r = R.get(d.restaurant_id), n = d.name.toLowerCase()
    return r.city === u.city && safe(u, d) && isOpen(r) && terms.every(t => n.includes(t)) &&
      (!dessert || /jamun|rasmalai|brownie|custard|chikki|ice cream|kulfi|halwa|kheer|cake/.test(n)) &&
      (!cuisine || r.cuisine === cuisine) && (max_price == null || d.price + fee(u, r) <= max_price) &&
      (!max_eta || eta(u, r, d.prep_minutes) <= max_eta) && d.spice_level >= spice_min && d.spice_level <= spice_max
  }).sort((a, b) => b.rating - a.rating || a.price - b.price).slice(0, limit).map(d => view(u, d))
}
