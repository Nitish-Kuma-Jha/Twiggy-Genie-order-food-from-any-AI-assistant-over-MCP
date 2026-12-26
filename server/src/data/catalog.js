import fs from 'fs'
const load = n => JSON.parse(fs.readFileSync(new URL(`../../../dataset/${n}.json`, import.meta.url)))
export const restaurants = load('restaurants'), dishes = load('dishes')
export const R = new Map(restaurants.map(r => [r.id, r])), D = new Map(dishes.map(d => [d.id, d]))
