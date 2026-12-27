import {dishes,restaurants} from '../data/catalog.js'
import {getUser,updateUser} from './user.service.js'
import * as catalog from './catalog.service.js'
import * as cart from './cart.service.js'
import * as orders from './order.service.js'
import {suggest} from './suggest.service.js'
import {loadChat,saveChat} from './conversation.service.js'
import {restrictions,budgetOf} from '../utils/restrictions.js'
const s={dishes,restaurants,...catalog,...cart,...orders}
const T={
 en:{ask:'What would you like: a dish, cuisine or budget?',found:'Here are safe options. Say "add 1", "add 2" or tap one.',none:'Nothing matches safely. Try another dish or a higher budget.',ok:'Cart updated.',confirm:'Please check the preview and say "yes" to place the order.',big:'This is above ₹2000. Say "yes confirm" to proceed.',done:'Order placed: ',off:'Order cancelled.',st:'Order status: '},
 hi:{ask:'आप क्या खाना चाहेंगे: व्यंजन, क्विज़ीन या बजट?',found:'ये सुरक्षित विकल्प हैं। "add 1" कहें या टैप करें।',none:'कोई सुरक्षित विकल्प नहीं मिला। कुछ और आज़माएँ।',ok:'कार्ट अपडेट हो गया।',confirm:'प्रीव्यू देखें और ऑर्डर के लिए "हाँ" कहें।',big:'राशि ₹2000 से अधिक है। "yes confirm" कहें।',done:'ऑर्डर हो गया: ',off:'ऑर्डर रद्द हो गया।',st:'ऑर्डर की स्थिति: '},
 hinglish:{ask:'Kya khaoge: dish, cuisine ya budget batao?',found:'Ye safe options hain. "add 1" bolo ya tap karo.',none:'Kuch safe match nahi mila. Aur kuch try karo.',ok:'Cart update ho gaya.',confirm:'Preview dekho aur order ke liye "haan" bolo.',big:'Total ₹2000 se zyada hai. "yes confirm" bolo.',done:'Order ho gaya: ',off:'Order cancel ho gaya.',st:'Order status: '}}
const HI={'शाकाहारी':' veg ','पनीर':' paneer ','बिरयानी':' biryani ','पिज़्ज़ा':' pizza ','बर्गर':' burger ','डोसा':' dosa ','तीखा':' spicy ','मिठाई':' dessert ','जैन':' jain ','के अंदर':' ke andar ','रुपये':' rs ','हाँ':' haan ','जोड़ो':' add ','जोड़ें':' add ','ऐड':' add ','एक':' one ','रद्द':' cancel ','कहाँ':' where ','दो':' two '}
const DISH=['paneer','chicken','biryani','pizza','burger','dosa','idli','noodles','fried rice','egg','prawn','dal','roti','naan','thali','manchurian','momos','pasta','paratha','chaat','curry','jamun','ice cream','lassi']
const SKIP=new Set(['veg','dum'])
const WORDS=[...new Set([...DISH,...dishes.flatMap(d=>d.name.toLowerCase().replace(/ \(.*/,'').split(' ')).filter(w=>w.length>2&&!SKIP.has(w))])]
const NODISH={en:(w,c)=>`Sorry, no ${w} is available for your diet and allergies in ${c} right now. Try another dish.`,hi:(w,c)=>`${c} में अभी आपके लिए ${w} उपलब्ध नहीं है। कुछ और आज़माएँ।`,hinglish:(w,c)=>`${c} mein abhi aapke liye ${w} available nahi hai. Kuch aur try karo.`}
const NUM={one:1,two:2,three:3,four:4,five:5,ek:1,do:2,teen:3}
export async function chat(uidv,cid,text,ai){
 const c=await loadChat(uidv,cid),me=await getUser(uidv)
 try{return await reply(c,me,uidv,text,ai)}finally{await saveChat(c)}
}
async function reply(c,me,uidv,text,ai){
 let t=(ai?.command||text).toLowerCase();for(const[k,v]of Object.entries(HI))t=t.replaceAll(k,v)
 const lang=/[\u0900-\u097f]/.test(text)?'hi':/\b(mujhe|chahiye|karo|andar|khana|haan|kahan|accha|koi)\b/.test(t)?'hinglish':me.language
 const L=T[lang],tools=[],run=async(n,f,a)=>{tools.push(n);return f(uidv,a)}
 const out=async(reply,x={})=>{c.messages.push({role:'user',text},{role:'genie',text:reply});if(c.title==='New chat')c.title=text.slice(0,30);return{reply,lang,tools,cart:await s.viewCart(uidv),...x}}
 const pre=async()=>{const p=await run('preview_order',s.previewOrder,{budget:c.budget});c.pending=p;return await out(p.needs_allergen_confirmation?'Other allergies cannot be verified. Check with the restaurant, then say "yes confirm".':p.needs_high_value_confirmation?L.big:L.confirm,{preview:p})}
 const qm=t.match(/\b(?:make it|order|add|for)\s+(\d+|one|two|three|four|five|ek|do|teen)\b|\b(two|teen|do) (?:plate|kar)/)
 const q=qm&&(NUM[qm[1]||qm[2]]||+(qm[1]||qm[2]))
 try{
  const me0=me,x=restrictions(text.toLowerCase())
  x.allergens=[...new Set([...x.allergens,...(ai?.allergens||[])])]
  if(ai)tools.push('gemini')
  if(/allerg|intoleran|एलर्जी/i.test(text)&&!x.allergens.length&&!x.other.length)return await out('Which food are you allergic to? Say "allergic to dairy" or tick it in Profile. I will not suggest anything until I know.')
  if(x.allergens.length||x.other.length){me0.allergens=[...new Set([...me0.allergens,...x.allergens])];me0.other_allergens=[...new Set([...(me0.other_allergens||[]),...x.other])];c.pending=null;await updateUser(uidv,{allergens:me0.allergens,other_allergens:me0.other_allergens})}
  const budget=budgetOf(t)
  t=restrictions(t).rest
  if(/surprise|kuch bhi|कुछ भी/.test(t)){if(budget)c.budget=budget
   const{available}=await s.availableBalance(uidv),caps=[c.budget,available].filter(v=>v!=null&&v!==undefined)
   const all=await run('search_restaurants',s.findDishes,{max_price:caps.length?Math.min(...caps):undefined,limit:60}),d=all[Math.floor(Math.random()*all.length)]
   if(!d){const low=available!=null&&!(c.budget<available),msg=`Insufficient balance: available ₹${available}`;return low?out(msg,{popup:msg}):out(L.none)}
   c.shown=[d];return await out(L.found,{dishes:c.shown})}
  if(/^\s*(yes|haan|confirm|place)/.test(t)){
   const p=c.pending;if(!p)return await out(L.ask)
   if((p.needs_high_value_confirmation||p.needs_allergen_confirmation)&&!/confirm/.test(t))return await out(L.big,{preview:p})
   const o=await run('place_order',s.placeOrder,{confirmation_id:p.confirmation_id,confirm_high_value:p.needs_high_value_confirmation,confirm_unverified_allergens:p.needs_allergen_confirmation});c.pending=null;return await out(L.done+o.order_id,{order:o})}
  if(/cancel/.test(t)){await run('cancel_order',s.cancelOrder,{});return await out(L.off)}
  if(/where|track|kahan/.test(t)){const o=await run('track_order',s.trackOrder,{});return await out(L.st+o.status,{order:o})}
  if(/(clear|empty).*cart|cart (clear|khali)/.test(t)){await s.clearCart(uidv);c.pending=null;return await out(L.ok)}
  if(/suggest|weather|mausam|मौसम|what should i eat|kya kha(u|oon)/.test(t)){
   tools.push('suggest_for_now');const r=await suggest(uidv)
   if(!r.dishes.length)return await out(L.none)
   c.shown=r.dishes;return await out(`${r.reason}. ${L.found}`,{dishes:c.shown})}
  if(/\busual\b|same as last|pehle wala/.test(t)){
   const past=(await s.listOrders(uidv)).filter(o=>o.status!=='CANCELLED')
   const named=past.filter(o=>t.includes(o.restaurant.toLowerCase().replace(/ \d+$/,'')))
   const list=named.length?named:past,key=o=>o.restaurant+o.items.map(i=>i.dish_id+i.qty).sort()
   const times=o=>list.filter(x=>key(x)===key(o)).length,best=[...list].reverse().sort((a,b)=>times(b)-times(a))[0]
   if(!best)return await out(L.ask)
   for(const i of best.items)await run('add_to_cart',s.addToCart,{dish_id:i.dish_id,qty:i.qty})
   return await pre()}
  const cmd=t.trim().replace(/[.!?।]+$/,'')
  if(/^(please )?add\b/.test(cmd)||/\badd (karo|kar do)$/.test(cmd)){
   const put=async d=>{await run('add_to_cart',s.addToCart,{dish_id:d.id});return await pre()}
   const here=s.restaurants.filter(r=>r.city===me.city)
   const names=[...new Set(s.dishes.map(d=>d.name.replace(/ \(.*/,'')))].filter(n=>cmd.includes(n.toLowerCase())).sort((x,y)=>y.length-x.length)
   if(names[0]){
    const rids=here.filter(r=>cmd.includes(r.name.toLowerCase().replace(/ \d+$/,''))).map(r=>r.id)
    let list=await run('search_restaurants',s.findDishes,{terms:[names[0].toLowerCase()],limit:3000})
    if(rids.length)list=list.filter(d=>rids.includes(d.restaurant_id))
    if(!list.length)return await out(L.none)
    if(rids.length)return await put(list.find(d=>d.name===names[0])||list[0])
    c.shown=list.slice(0,3);return await out(L.found,{dishes:c.shown})}
   const w=cmd.match(/\b(\d+|one|first|won|two|second|three|third|ek|do|teen)\b/)?.[1]||(/^add (to|too)$/.test(cmd)?'two':null)
   const n=w&&({one:1,first:1,won:1,ek:1,two:2,second:2,do:2,three:3,third:3,teen:3}[w]||+w)
   const pick=n?c.shown?.[n-1]:c.shown?.length===1?c.shown[0]:null
   if(pick)return await put(pick)
   return c.shown?.length?out(L.found,{dishes:c.shown}):out(L.ask)}
  const items=(await s.viewCart(uidv)).items
  if(/less spicy|kam teekha|kam spicy/.test(t)&&items.length){
   const i=items.find(i=>i.name.toLowerCase().split(/\W+/).some(w=>w.length>3&&t.includes(w)))||items[/second|dusra/.test(t)?1:0]||items[0],d=s.dishes.find(d=>d.id===i.dish_id)
   const alt=(await run('get_menu',s.getMenu,{restaurant_id:d.restaurant_id})).find(x=>x.spice_level<d.spice_level&&x.id!==d.id&&!items.some(y=>y.dish_id===x.id))
   if(!alt)return await out(L.none)
   await run('add_to_cart',s.addToCart,{dish_id:d.id,qty:0});await run('add_to_cart',s.addToCart,{dish_id:alt.id,qty:i.qty});return await pre()}
  if(/make it|kar do/.test(t)&&q){
   if(items.length!==1)return await out(L.ask)
   await run('add_to_cart',s.addToCart,{dish_id:items[0].dish_id,qty:q});return await pre()}
  if(budget)c.budget=budget
  const terms=WORDS.filter(w=>new RegExp('\\b'+w).test(t))
  const cuisine=[...new Set(s.restaurants.map(r=>r.cuisine))].find(x=>t.includes(x.toLowerCase())),dessert=/dessert|sweet|meetha/.test(t)
  const named=s.restaurants.find(r=>new RegExp(r.name.toLowerCase()+'\\b').test(t))
  if(!terms.length&&!cuisine&&!dessert&&!named&&!budget&&!x.allergens.length&&!x.other.length&&!/spicy|jain|veg|lunch|dinner|food|khana/.test(t))return await out(L.ask)
  const want=me.diet==='jain'?null:/\bjain\b/.test(t)?'jain':/vegetarian|\bveg\b/.test(t.replace(/non[ -]?veg(etarian)?/g,''))?'veg':null
  if(want&&/\b(i am|i'm|im)\s+(a\s+)?(pure\s+|strictly\s+)?(veg|vegetarian|jain)\b|\bmain\s+(pure\s+)?(veg|vegetarian|jain)\s+h(oo|u)n?\b|मैं.*(veg|jain).*हू/.test(t)){me.diet=want;await updateUser(uidv,{diet:want})}
  const a={diet:want||undefined,terms,cuisine,dessert,max_price:c.budget,max_eta:+t.match(/(\d+)\s*min/)?.[1]||undefined,spice_min:/less|not spicy/.test(t)?0:/spicy/.test(t)?3:0}
  if(named){tools.push('search_restaurants');c.shown=(await run('get_menu',s.getMenu,{restaurant_id:named.id})).filter(d=>(!c.budget||d.price<c.budget)&&(!want||s.safe({...me,diet:want},d))).slice(0,3)}
  else c.shown=await run('search_restaurants',s.findDishes,a)
  if(!c.shown.length){const any=terms.length&&(await s.findDishes(uidv,{terms,diet:want||undefined,limit:1})).length
   return await out(terms.length&&!any?NODISH[lang]?.(terms.join(' '),me.city)??L.none:L.none,{dishes:[]})}
  if(/\border\b/.test(t)&&q>=5){await run('add_to_cart',s.addToCart,{dish_id:c.shown[0].id,qty:q});return await pre()}
  return await out(L.found,{dishes:c.shown})
 }catch(e){return await out(e.message,e.code==='INSUFFICIENT_BALANCE'?{popup:e.message}:{})}}
