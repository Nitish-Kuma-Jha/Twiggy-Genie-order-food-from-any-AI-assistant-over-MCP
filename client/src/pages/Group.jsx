import {useEffect,useState} from 'react'
import {api} from '../api/client.js'
import {run,money} from '../utils/format.js'
import GroupMenu from './GroupMenu.jsx'

export default function Group({me,refresh,goOrder}){
  const [code,setCode]=useState(),[list,setList]=useState([]),[rid,setRid]=useState(''),[copied,setCopied]=useState(false)
  useEffect(()=>{run(async()=>{setCode((await api('groups')).code);setList(await api('restaurants?open=1'))})},[])
  const link=`${location.origin}/?group=${code}`
  const order=()=>run(async()=>{
    const v=await api(`groups/${code}/preview`,{})
    if(!confirm(`${v.items.map(i=>`${i.qty} × ${i.name}`).join('\n')}\n\nTotal ${money(v.total)}. Place this order?`))return
    if(v.total>2000&&!confirm('This order is above ₹2000. Are you sure?'))return
    await api(`groups/${code}/order`,{confirmation_id:v.confirmation_id,confirm_high_value:v.total>2000});setCode(null);await refresh();goOrder()})
  if(!code)return <div className="box"><h3>Start a group order</h3><p className="mu">Friends add their own items from a shared link. You pay.</p>
    <div className="row"><select aria-label="Restaurant" value={rid} onChange={e=>setRid(e.target.value)}><option value="">Choose an open restaurant</option>{list.map(r=><option key={r.id} value={r.id}>{r.name} · {r.cuisine}</option>)}</select>
    <button className="p" disabled={!rid} onClick={()=>run(async()=>setCode((await api('groups',{restaurant_id:rid})).code))}>Start</button></div></div>
  return <><div className="row"><input readOnly value={link} aria-label="Share link" style={{flex:1,minWidth:200}}/>
    <button onClick={()=>run(async()=>{await navigator.clipboard.writeText(link);setCopied(true)})}>{copied?'Copied':'Copy link'}</button>
    <button className="p" onClick={order}>Preview and order</button>
    <button onClick={()=>run(async()=>{await api('groups/'+code,null,'DELETE');setCode(null)})}>Close group</button></div>
    <GroupMenu code={code} user={me.name}/></>
}
