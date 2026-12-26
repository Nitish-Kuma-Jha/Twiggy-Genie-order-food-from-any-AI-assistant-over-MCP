import {useEffect,useState} from 'react'
import {api} from '../api/client.js'
import {run,money} from '../utils/format.js'
import {DIET} from '../constants/index.js'
import {Line,Allergens} from '../components/ui.jsx'

// guest=true: opened from a shared link, so the person states their own diet and allergens
export default function GroupMenu({code,guest,user,onChange}){
  const [g,setG]=useState(),[error,setError]=useState(''),[name,setName]=useState(''),[diet,setDiet]=useState('veg'),[al,setAl]=useState({allergens:[],other:''})
  const path=guest?'group/'+code:'groups/'+code,query=guest?`?diet=${diet}&allergens=${al.allergens}`:''
  const load=()=>api(path+query).then(x=>{setG(x);setError('')}).catch(e=>setError(e.message))
  useEffect(()=>{load();const t=setInterval(load,4000);return()=>clearInterval(t)},[path,query])
  if(error)return <p className="chip w">{error}</p>
  if(!g)return <span className="mu">Loading…</span>
  const me=guest?name.trim()+' (guest)':user
  const set=(d,qty)=>run(async()=>{
    if(guest&&!name.trim())throw Error('Enter your name first')
    setG(await api(path+'/items',{dish_id:d,qty,...(guest&&{member:name,diet,allergens:al.allergens})}));onChange?.()})
  return <div className="box"><h3>{g.host}'s group order · {g.restaurant}</h3>
    {guest&&<div className="pf"><input placeholder="Your name" value={name} maxLength={30} onChange={e=>setName(e.target.value)}/>
      <select aria-label="Diet" value={diet} onChange={e=>setDiet(e.target.value)}>{Object.entries(DIET).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
      <div>Allergens <Allergens value={al} onChange={v=>setAl({...v,other:''})}/></div></div>}
    {g.items.map(i=><div className="row" key={i.member+i.dish_id}><span>{i.member}: {i.qty} × {i.name} · {money(i.subtotal)}</span>
      {(!guest||i.member===me)&&<button onClick={()=>set(i.dish_id,0)}>Remove</button>}</div>)}
    <Line a="Total with delivery" b={money(g.total)} c="total"/>
    <div className="grid">{g.menu.map(d=><div className="card" key={d.id}><b>{d.name}</b><span className="mu">{money(d.price)} · {DIET[d.veg_type]} · allergens: {d.allergens.join(', ')||'none listed'}</span>
      <button className="p" onClick={()=>set(d.id,(g.items.find(i=>i.dish_id===d.id&&i.member===me)?.qty||0)+1)}>Add</button></div>)}</div></div>
}
