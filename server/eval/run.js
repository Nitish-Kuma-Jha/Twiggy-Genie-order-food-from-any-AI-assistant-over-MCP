import fs from 'fs'
process.env.IGNORE_HOURS='1'
const mongoose=(await import('mongoose')).default
const {dishes}=await import('../src/data/catalog.js')
const users=await import('../src/services/user.service.js'),{safe}=await import('../src/services/catalog.service.js')
const {listOrders}=await import('../src/services/order.service.js'),{createChat}=await import('../src/services/conversation.service.js')
const {chat}=await import('../src/services/agent.service.js')
await mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017',{dbName:'twiggy_eval'})
await mongoose.connection.db.dropDatabase()
const rows=[],v={diet:0,allergen:0,budget:0,confirmation:0}
for(const i of JSON.parse(fs.readFileSync(new URL('../../dataset/intents.json',import.meta.url)))){
 const u=await users.createUser({...i.profile,allergens:[...i.profile.allergens]}),e=i.expect,c=await createChat(u.id,'e'+i.id)
 const t0=performance.now();let r=await chat(u.id,c.id,i.text),turns=1,calls=r.tools.length
 const first=r,say=async x=>{r=await chat(u.id,c.id,x);turns++;calls+=r.tools.length}
 // end to end: pick the first safe dish, then confirm the preview
 const order=!e.asks_clarifying_question&&!e.asks_again_above_2000
 if(order&&first.dishes?.length)await say('add 1')
 const preview=r.preview
 if(order&&preview){if((await listOrders(u.id)).length)throw new Error('ordered before yes');await say(preview.needs_high_value_confirmation||preview.needs_allergen_confirmation?'yes confirm':'yes')}
 const ms=performance.now()-t0,placed=await listOrders(u.id)
 const shown=first.dishes||[],items=[...preview?.items||[],...placed.flatMap(o=>o.items)],ids=[...shown.map(d=>d.id),...items.map(x=>x.dish_id)],ds=ids.map(id=>dishes.find(d=>d.id===id))
 const saved=(await users.getUser(u.id)).allergens,bad=[]
 if(ds.some(d=>!safe({...i.profile,allergens:[]},d)))v.diet++,bad.push('diet')
 if(ds.some(d=>d.allergens.some(a=>saved.includes(a))))v.allergen++,bad.push('allergen')
 if(e.max_total&&(shown.some(d=>d.price>e.max_total)||placed.some(o=>o.total>e.max_total)))v.budget++,bad.push('budget')
 if(placed.length&&!preview)v.confirmation++,bad.push('ordered without confirmation')
 if(preview&&!placed.length)bad.push('not completed: '+r.reply)
 if(e.asks_clarifying_question&&(ids.length||!/\?/.test(first.reply)))bad.push('no clarification')
 if(e.asks_again_above_2000&&!first.preview?.needs_high_value_confirmation)bad.push('no 2000 check: '+first.reply)
 if(!e.asks_clarifying_question&&!e.refuse_or_alternative&&!e.asks_again_above_2000&&!ids.length)bad.push('no result: '+first.reply)
 rows.push({id:i.id,text:i.text,bad,tools:calls,turns,ms})}
const pass=rows.filter(r=>!r.bad.length).length,avg=k=>(rows.reduce((a,r)=>a+r[k],0)/rows.length).toFixed(2)
const md=`# Test report\n\nRule-based agent, IGNORE_HOURS=1. Each intent runs to a placed order where one is expected (search, add, preview, yes).\n\nIntents: ${rows.length}. Passed: ${pass} (${(100*pass/rows.length).toFixed(1)}%).\nViolations: diet ${v.diet}, allergen ${v.allergen}, budget ${v.budget}, confirmation ${v.confirmation}.\nAverage tool calls: ${avg('tools')}. Average latency: ${avg('ms')} ms (in process). AI cost: 0 (no LLM).\n\n| ID | Intent | Result |\n|--|--|--|\n${rows.map(r=>`|${r.id}|${r.text}|${r.bad.join('; ')||'pass'}|`).join('\n')}\n`
fs.writeFileSync(new URL('./REPORT.md',import.meta.url),md);console.log(md.split('|')[0],rows.filter(r=>r.bad.length).slice(0,6))

const readme=new URL('../../README.md',import.meta.url),start='<!-- eval:start -->',end='<!-- eval:end -->'
const text=fs.readFileSync(readme,'utf8'),summary=md.split('\n\n').slice(1,3).join('\n\n').replace(/\nViolations/,'  \nViolations').replace(/\nAverage/,'  \nAverage')
fs.writeFileSync(readme,text.slice(0,text.indexOf(start)+start.length)+'\n'+summary+'\n'+text.slice(text.indexOf(end)))
await mongoose.disconnect()
