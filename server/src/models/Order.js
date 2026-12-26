import mongoose from 'mongoose'
const {Schema} = mongoose
const opts = {versionKey: false, minimize: false}
const item = new Schema({dish_id: String, name: String, price: Number, qty: Number, subtotal: Number, restaurant_id: String}, {_id: false})
const schema = new Schema({_id: String, order_id: String, user: {type: String, required: true}, items: [item], restaurant: String,
  subtotal: Number, delivery: Number, total: Number, eta: Number, status: String, at: Number, charged: Boolean}, opts)
schema.index({user: 1, at: -1})
export default mongoose.model('Order', schema)
