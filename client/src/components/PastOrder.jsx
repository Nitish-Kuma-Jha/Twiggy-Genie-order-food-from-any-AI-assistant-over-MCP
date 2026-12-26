import {api} from '../api/client.js'
import {run,money,icon} from '../utils/format.js'
export default function Past({o,refresh,goOrder}){
 const again=()=>run(async()=>{if(!confirm('Replace your cart with this order?'))return;await api('cart',null,'DELETE');for(const i of o.items)await api('cart',{dish_id:i.dish_id,qty:i.qty});await refresh();goOrder()})
 return <div className="card"><b>{o.restaurant} · {money(o.total)}</b><span className="mu">{new Date(o.at).toLocaleString('en-IN')} · {o.status}</span>{o.items.map(i=><div key={i.dish_id}>{icon(i.name)} {i.qty} × {i.name}</div>)}<button onClick={again}>↻ Reorder</button></div>}
