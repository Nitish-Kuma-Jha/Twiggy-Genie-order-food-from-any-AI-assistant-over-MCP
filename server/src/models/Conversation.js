import mongoose from 'mongoose'
const {Schema} = mongoose
const opts = {versionKey: false, minimize: false}
const message = new Schema({role: String, text: String}, {_id: false})
const schema = new Schema({_id: String, id: String, user: String, title: String, messages: [message],
  shown: [Schema.Types.Mixed], budget: Number, pending: Schema.Types.Mixed, createdAt: Number}, opts)
schema.index({user: 1})
export default mongoose.model('Conversation', schema)
