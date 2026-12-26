import {useEffect,useState} from 'react'
import {api} from '../api/client.js'
import {run} from '../utils/format.js'
import {CUI} from '../constants/index.js'
import {Art,Dish} from '../components/ui.jsx'
export default function Restaurants({refresh}){
 const[f,setF]=useState({q:'',cuisine:'',rating:'',price:'',eta:'',open:'',veg:''}),[list,setList]=useState([]),[menu,setMenu]=useState([])
 useEffect(()=>{run(async()=>setList(await api('restaurants?'+new URLSearchParams(f))))},[f])
 const Sel=(k,first,opts)=><select aria-label={first} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}><option value="">{first}</option>{opts.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
 return <><div className="row"><input placeholder="Search restaurants" value={f.q} onChange={e=>setF({...f,q:e.target.value})}/>{Sel('veg','Veg and non-veg',[[1,'Veg only']])}{Sel('cuisine','All cuisines',Object.keys(CUI).map(c=>[c,c]))}{Sel('rating','Any rating',[[4,'4★ and up'],[4.5,'4.5★ and up']])}{Sel('price','Any price',[[1,'₹'],[2,'Up to ₹₹']])}{Sel('eta','Any delivery time',[[30,'Within 30 min'],[45,'Within 45 min']])}{Sel('open','Open or closed',[[1,'Open now']])}</div>
 <div className="grid">{list.map(r=><div className="card" key={r.id}><Art e={CUI[r.cuisine]||'🍽️'}/><b>{r.name}</b><span className="mu">{r.cuisine} · ★{r.rating} · {'₹'.repeat(r.price_band)} · {r.open?r.eta+' min':'Closed'}</span><button onClick={()=>run(async()=>setMenu(await api(`restaurants/${r.id}/menu?veg=${f.veg}`)))}>View menu</button></div>)}</div>
 <div className="grid">{menu.map(d=><Dish key={d.id} d={d} onAdd={()=>run(async()=>{await api('cart',{dish_id:d.id,qty:1});await refresh();alert('Added to cart')})}/>)}</div></>}
