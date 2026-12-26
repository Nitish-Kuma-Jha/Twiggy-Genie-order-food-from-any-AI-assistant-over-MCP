import {getUser} from './user.service.js'
import {findDishes} from './catalog.service.js'
import {availableBalance} from './order.service.js'

const SLOTS = [[5, 'breakfast', /idli|dosa|upma|paratha|poha|vada/i], [11, 'lunch', /thali|biryani|rice|dal|roti|curry/i],
  [16, 'evening snack', /chaat|puri|vada|roll|momos|noodle|dabeli|bhel/i], [19, 'dinner', /paneer|biryani|naan|curry|thali|butter chicken/i],
  [23, 'late night', /khichdi|idli|noodle|maggi|roll|sandwich/i]]
const WEATHER = {rainy: /pakora|vada|chaat|momos|noodle|manchurian|dal|biryani/i, hot: /salad|lassi|custard|ice cream|kulfi|rasmalai|curd|lemon|bowl/i,
  cold: /dal|khichdi|biryani|curry|jamun|halwa|paneer|soup/i}
const cache = new Map()

// Open-Meteo needs no API key. If it fails, suggestions use the time of day only
async function weather(lat, lng) {
  const key = lat.toFixed(1) + ',' + lng.toFixed(1), hit = cache.get(key)
  if (hit && Date.now() - hit.at < 600000) return hit.value
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,precipitation`,
      {signal: AbortSignal.timeout(3000)})
    const {temperature_2m: temp, precipitation} = (await r.json()).current
    const value = {temp: Math.round(temp), kind: precipitation > 0 ? 'rainy' : temp >= 30 ? 'hot' : temp <= 20 ? 'cold' : null}
    cache.set(key, {at: Date.now(), value})
    return value
  } catch { return null }
}

export async function suggest(id, now = Date.now()) {
  const u = await getUser(id), hour = new Date(now + 19800000).getUTCHours() // IST
  const [, meal, mealRule] = [...SLOTS].reverse().find(s => hour >= s[0]) || SLOTS.at(-1)
  const w = await weather(u.lat, u.lng), {available} = await availableBalance(id)
  const all = await findDishes(id, {limit: 3000, max_price: available ?? undefined}), seen = new Set()
  const score = d => (mealRule.test(d.name) ? 2 : 0) + (w?.kind && WEATHER[w.kind].test(d.name) ? 1 : 0)
  const list = all.filter(d => score(d)).sort((a, b) => score(b) - score(a) || b.rating - a.rating)
    .filter(d => !seen.has(d.name) && seen.add(d.name)).slice(0, 3)
  const reason = `It's ${meal} time` + (w ? ` and ${w.temp}°C${w.kind ? ', ' + w.kind : ''} in ${u.city}` : '')
  return {reason, dishes: list}
}
