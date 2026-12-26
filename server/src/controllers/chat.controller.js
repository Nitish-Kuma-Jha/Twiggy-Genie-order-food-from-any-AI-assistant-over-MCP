import * as chats from '../services/conversation.service.js'
import {agentChat} from '../services/llm.service.js'
import {chatTitle, chatText} from '../validators/schemas.js'

export const list = req => chats.listChats(req.uid)
export const create = req => chats.createChat(req.uid)
export const get = req => chats.getChat(req.uid, req.params.id)
export const rename = req => chats.renameChat(req.uid, req.params.id, chatTitle.parse(req.body.title))
export const remove = req => chats.deleteChat(req.uid, req.params.id)
export const message = req => agentChat(req.uid, req.params.id, chatText.parse(req.body.text))
