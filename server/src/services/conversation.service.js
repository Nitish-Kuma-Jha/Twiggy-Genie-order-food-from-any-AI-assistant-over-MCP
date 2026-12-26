import {Conversation} from '../models/index.js'
import {fail, uid} from '../utils/helpers.js'

const view = ({id, user, title, messages}) => ({id, user, title, messages})
export async function createChat(user, id = uid()) {
  const chat = {id, user, title: 'New chat', messages: [], createdAt: Date.now()}
  await Conversation.create({...chat, _id: id})
  return view(chat)
}
export const loadChat = async (user, id) => {
  const c = await Conversation.findById(String(id)).lean()
  return c?.user === user ? c : fail('Conversation not found')
}
export const getChat = async (user, id) => view(await loadChat(user, id))
export const listChats = async user =>
  (await Conversation.find({user}).sort({createdAt: 1}).lean()).map(({id, title}) => ({id, title}))
export const saveChat = ({_id, title, messages, shown, budget, pending}) =>
  Conversation.updateOne({_id}, {$set: {title, messages, shown, budget, pending}})
export async function renameChat(user, id, title) {
  await loadChat(user, id)
  await Conversation.updateOne({_id: id}, {$set: {title}})
  return getChat(user, id)
}
export async function deleteChat(user, id) {
  await loadChat(user, id)
  await Conversation.deleteOne({_id: id})
  return {ok: true}
}
