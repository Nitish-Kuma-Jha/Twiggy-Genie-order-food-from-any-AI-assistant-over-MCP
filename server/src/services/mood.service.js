import {D as byId} from '../data/catalog.js'
import {getUser} from './user.service.js'
import {findDishes} from './catalog.service.js'
import {listOrders} from './order.service.js'
const RULES={Celebration:(d)=>/biryani|butter chicken|thali|rogan|brownie/i.test(d.name),Comfort:d=>/dal|khichdi|paratha|paneer butter|rice|idli|pav bhaji/i.test(d.name),Adventurous:d=>d.spice_level>=4,'Sweet treat':d=>/jamun|rasmalai|brownie|custard|chikki/i.test(d.name),'Light & healthy':d=>/salad|quinoa|sprouts|idli|upma|millet|bowl/i.test(d.name),'Quick bite':d=>/chaat|puri|vada|dabeli|roll|noodle|manchurian/i.test(d.name)}
export const moods=Object.keys(RULES)
export function moodOf(order){
 const score=m=>order.items.reduce((n,i)=>n+(RULES[m](byId.get(i.dish_id))?i.qty:0),0)
 if(order.total>=900)return'Celebration'
 const best=moods.filter(m=>m!=='Celebration').sort((a,b)=>score(b)-score(a))[0]
 return score(best)?best:'Comfort'}
export const moodFromText=t=>[[/sad|low|tired|stress|upset|sick|thak|udaas/,'Comfort'],[/happy|celebrat|party|excited|khush/,'Celebration'],[/bored|adventur/,'Adventurous'],[/sweet craving|meetha/,'Sweet treat'],[/light|healthy|diet/,'Light & healthy'],[/quick bite|snack/,'Quick bite']].find(([r])=>r.test(t))?.[1]
export async function moodPicks(id,mood){
 const rule=RULES[mood]||RULES.Comfort,u=await getUser(id),times={},past=(await listOrders(id)).filter(o=>o.status!=='CANCELLED')
 for(const o of past)for(const i of o.items){const n=byId.get(i.dish_id).name;times[n]=(times[n]||0)+i.qty}
 const seen=new Set()
 return (await findDishes(id,{limit:3000,max_price:u.budget??undefined})).filter(rule).sort((a,b)=>(times[b.name]||0)-(times[a.name]||0)||b.rating-a.rating).filter(d=>!seen.has(d.name)&&seen.add(d.name)).slice(0,6).map(d=>({...d,times:times[d.name]||0}))}
export async function insights(id,mood){
 const past=(await listOrders(id)).filter(o=>o.status!=='CANCELLED').map(o=>({...o,mood:moodOf(o)})),counts={}
 for(const o of past)counts[o.mood]=(counts[o.mood]||0)+1
 return{moods,counts,history:past.filter(o=>o.mood===mood).reverse(),suggestions:await moodPicks(id,mood)}}
