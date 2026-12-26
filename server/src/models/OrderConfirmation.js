import mongoose from 'mongoose'
const {Schema} = mongoose
const opts = {versionKey: false, minimize: false}
const schema = new Schema({_id: String, id: String, budget: Number, expires: Number, hash: String, used: Boolean}, opts)
schema.index({id: 1})
export default mongoose.model('OrderConfirmation', schema)
