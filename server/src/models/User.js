import mongoose from 'mongoose'
const {Schema} = mongoose
const opts = {versionKey: false, minimize: false}
const schema = new Schema({_id: String, id: String, name: String, email: String, passwordHash: String, phone: String,
  address: String, photo: String, city: String, lat: Number, lng: Number,
  diet: {type: String, enum: ['veg', 'nonveg', 'jain', 'egg']}, allergens: [String], other_allergens: [String],
  budget: Number,          // remaining balance; null = no limit
  paidOrders: [String],    // order ids already deducted (prevents double charging)
  language: String}, opts)
schema.index({email: 1})
export default mongoose.model('User', schema)
