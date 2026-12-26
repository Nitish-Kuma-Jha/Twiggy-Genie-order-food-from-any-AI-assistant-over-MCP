import mongoose from 'mongoose'
const {Schema} = mongoose
const opts = {versionKey: false, minimize: false}
const schema = new Schema({_id: String, id: String, restaurant_id: String, name: String, category: String, description: String,
  veg_type: String, jain_friendly: Boolean, spice_level: Number, allergens: [String], price: Number, prep_minutes: Number, rating: Number}, opts)
schema.index({restaurant_id: 1})
export default mongoose.model('Dish', schema)
