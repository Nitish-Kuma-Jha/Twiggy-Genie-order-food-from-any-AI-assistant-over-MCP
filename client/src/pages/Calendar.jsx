import {useState} from 'react'
import {money,icon,tally} from '../utils/format.js'
import {Line} from '../components/ui.jsx'
import useMonth from '../hooks/useMonth.jsx'
import Past from '../components/PastOrder.jsx'
export default function Calendar(p){
 const{m,list,picker}=useMonth(p.orders),[day,setDay]=useState(0),live=list.filter(o=>o.status!=='CANCELLED')
 const on=d=>live.filter(o=>new Date(o.at).getDate()===d),sel=list.filter(o=>new Date(o.at).getDate()===day),items=tally(live.flatMap(o=>o.items.map(i=>[i.name,i.qty])))
 return <>{picker}<div className="cal">{'Sun Mon Tue Wed Thu Fri Sat'.split(' ').map(d=><b key={d}>{d}</b>)}{Array.from({length:m.getDay()},(_,i)=><span key={'x'+i}/>)}
 {Array.from({length:new Date(m.getFullYear(),m.getMonth()+1,0).getDate()},(_,i)=>i+1).map(d=>{const a=on(d),names=a.flatMap(o=>o.items.map(x=>x.name));return <button key={d+'-'+m.getMonth()} className={'day'+(a.length?' has':'')+(day===d?' sel':'')} onClick={()=>setDay(d)}><b>{d}</b>{a.length>0&&<><span className="mu">{names.slice(0,2).map(n=>icon(n)+' '+n).join(', ')}{names.length>2&&` +${names.length-2}`}</span><span className="mu">{money(a.reduce((s,o)=>s+o.total,0))}</span></>}</button>})}</div>
 <div className="grid">{sel.length?sel.map(o=><Past key={o.order_id} o={o} {...p}/>):<span className="mu">{day?'No orders on this day.':'Select a day to see its orders.'}</span>}</div>
 <div className="card"><b>Items ordered this month</b>{items.length?items.map(([n,q])=><Line key={n} a={icon(n)+' '+n} b={q}/>):<span className="mu">None yet</span>}</div></>}
