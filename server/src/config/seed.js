import bcrypt from 'bcryptjs'
import {restaurants, dishes} from '../data/catalog.js'
import {Restaurant, Dish, User} from '../models/index.js'
import {createUser} from '../services/user.service.js'

export async function seedCatalog() {
  for (const [Model, list] of [[Restaurant, restaurants], [Dish, dishes]]) {
    if (await Model.countDocuments() < list.length) {
      // safe if several serverless instances start together
      await Model.insertMany(list.map(x => ({...x, _id: x.id})), {ordered: false})
        .catch(e => { if (e.code !== 11000 && !e.writeErrors?.every(w => w.code === 11000)) throw e })
    }
    // MongoDB is the source of truth; refresh the read cache from it
    const byId = new Map((await Model.find().lean()).map(x => [x._id, x]))
    for (const x of list) {
      const {_id, ...doc} = byId.get(x.id)
      Object.assign(x, doc)
    }
  }
}

export async function seedDemoUser() {
  if (await User.exists({email: 'demo@twiggy.test'})) return
  await createUser({diet: 'veg', allergens: ['peanut'], city: 'Bengaluru', budget: 600, name: 'Aisha',
    address: '12, 100 Feet Road, Indiranagar', email: 'demo@twiggy.test', passwordHash: bcrypt.hashSync('demo123', 10)})
}
