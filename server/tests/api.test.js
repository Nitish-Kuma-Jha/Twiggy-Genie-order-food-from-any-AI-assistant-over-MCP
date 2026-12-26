import test, {before, after} from 'node:test'
import assert from 'assert/strict'
import mongoose from 'mongoose'
import {MockLanguageModelV2} from 'ai/test'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js'
process.env.IGNORE_HOURS = '1'
const {app} = await import('../src/app.js')
const {createUser} = await import('../src/services/user.service.js')
const {findDishes} = await import('../src/services/catalog.service.js')
const {listOrders} = await import('../src/services/order.service.js')
const {createChat} = await import('../src/services/conversation.service.js')
const {agentChat} = await import('../src/services/llm.service.js')

let server, base
before(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017', {dbName: 'twiggy_test'})
  server = app.listen(0)
  base = `http://localhost:${server.address().port}`
})
after(async () => { server.closeAllConnections(); server.close(); await mongoose.disconnect() })
const api = async (path, token, body, method = 'POST') => (await fetch(base + path, {method,
  headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + token}, body: body && JSON.stringify(body)})).json()

test('MCP token, tools and schemas', async () => {
  const {token} = await api('/api/eval/token', '', {diet: 'veg', allergens: ['peanut'], city: 'Bengaluru', budget: 500})
  assert.equal((await fetch(base + '/mcp', {method: 'POST'})).status, 401)
  const c = new Client({name: 't', version: '1'})
  await c.connect(new StreamableHTTPClientTransport(new URL(base + '/mcp'), {requestInit: {headers: {Authorization: 'Bearer ' + token}}}))
  const {tools} = await c.listTools()
  assert.equal(tools.length, 8)
  const call = async (name, args = {}) => {
    const r = await c.callTool({name, arguments: args})
    assert.ok(!r.isError, r.content[0].text)
    return r.structuredContent
  }
  const {results} = await call('search_restaurants')
  let dish
  for (const r of results) if ((dish = (await call('get_menu', {restaurant_id: r.id})).dishes.find(d => d.price < 300))) break
  await call('add_to_cart', {dish_id: dish.id})
  await call('view_cart')
  const p = await call('preview_order')
  await call('place_order', {confirmation_id: p.confirmation_id})
  await call('track_order')
  await call('cancel_order')
  await c.close()
})
test('partial profile update keeps allergens; zero balance stays zero', async () => {
  const {token} = await api('/api/eval/token', '', {diet: 'veg', allergens: ['peanut'], city: 'Bengaluru'})
  const me = await api('/api/me', token, {budget: 0}, 'PUT')
  assert.deepEqual(me.allergens, ['peanut'])
  assert.equal(me.budget, 0)
})
test('tool-calling agent uses tools and cannot place orders', async () => {
  const u = (await createUser({diet: 'nonveg', city: 'Bengaluru'})).id
  await createChat(u, 'ai-' + u)
  const d = (await findDishes(u))[0], usage = {inputTokens: 1, outputTokens: 1, totalTokens: 2}
  const call = (toolName, input) => ({content: [{type: 'tool-call', toolCallId: toolName, toolName, input: JSON.stringify(input)}],
    finishReason: 'tool-calls', usage, warnings: []})
  const model = new MockLanguageModelV2({doGenerate: [call('add_to_cart', {dish_id: d.id, qty: 1}), call('preview_order', {}),
    {content: [{type: 'text', text: 'Say yes to order.'}], finishReason: 'stop', usage, warnings: []}]})
  const r = await agentChat(u, 'ai-' + u, 'get me that dish', model)
  assert.deepEqual(r.tools, ['llm', 'add_to_cart', 'preview_order'])
  assert.ok(r.preview)
  assert.equal((await listOrders(u)).length, 0)
  await agentChat(u, 'ai-' + u, 'yes', model)
  assert.equal((await listOrders(u)).length, 1)
})
