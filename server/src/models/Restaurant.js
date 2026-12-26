import mongoose from 'mongoose'
const {Schema} = mongoose
const opts = {versionKey: false, minimize: false}
const schema = new Schema({_id: String, id: String, name: String, city: String, cuisine: String, description: String,
  lat: Number, lng: Number, rating: Number, open_hours: String, is_open: Boolean, price_band: Number}, opts)
schema.index({city: 1, cuisine: 1})
export default mongoose.model('Restaurant', schema)
