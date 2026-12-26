import mongoose from 'mongoose'
const {Schema} = mongoose
export default mongoose.model('GroupOrder', new Schema({_id: String, host: String, restaurant_id: String,
  items: [Schema.Types.Mixed], status: String, expires: Number}, {versionKey: false, minimize: false}))
