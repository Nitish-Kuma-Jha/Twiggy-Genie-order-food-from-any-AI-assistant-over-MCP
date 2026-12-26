import {useEffect,useState} from 'react'
import {api} from '../api/client.js'
import {run} from '../utils/format.js'
import {Dish} from '../components/ui.jsx'
export default function Mood({refresh,goOrder,orders}){
 const[data,setData]=useState(),[mood,setMood]=useState('Comfort')
 useEffect(()=>{run(async()=>setData(await api('moods?mood='+encodeURIComponent(mood))))},[mood,orders.length])
 if(!data)return <span className="mu">Loading…</span>
 return <><p className="mu">Moods are estimated from the dishes in your past orders. Pick how you feel.</p><div className="row">{data.moods.map(x=><button key={x} className={x===mood?'p':''} onClick={()=>setMood(x)}>{x} ({data.counts[x]||0})</button>)}</div>
 <h3>Picks for {mood}</h3><div className="grid">{data.suggestions.map(d=><Dish key={d.id} d={d} note={d.times?`Ordered ${d.times}× before`:'New for you'} onAdd={()=>run(async()=>{await api('cart',{dish_id:d.id,qty:1});await refresh();goOrder()})}/>)}</div>
 <h3>Past orders in this mood</h3><div className="grid">{data.history.map(o=><div className="card" key={o.order_id}><b>{o.restaurant}</b><span className="mu">{new Date(o.at).toLocaleDateString('en-IN')}</span>{o.items.map(i=><div key={i.dish_id}>{i.qty} × {i.name}</div>)}</div>)}</div></>}
