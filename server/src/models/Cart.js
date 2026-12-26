import mongoose from 'mongoose'
const {Schema} = mongoose
const opts = {versionKey: false, minimize: false}
export default mongoose.model('Cart', new Schema({_id: String, items: Schema.Types.Mixed}, opts))
