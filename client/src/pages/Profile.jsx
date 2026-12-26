import {useEffect,useState} from 'react'
import {api} from '../api/client.js'
import {run,money,words} from '../utils/format.js'
import {DIET} from '../constants/index.js'
import {Allergens,Field} from '../components/ui.jsx'
export default function Profile({me,refresh,orders}){
 const[tab,setTab]=useState('Personal'),[copied,setCopied]=useState(false),[f,setF]=useState({name:me.name,phone:me.phone||'',address:me.address||'',budget:me.budget??'',diet:me.diet,photo:me.photo||''}),[al,setAl]=useState({allergens:me.allergens,other:(me.other_allergens||[]).join(', ')})
 useEffect(()=>setF(x=>({...x,budget:me.budget??''})),[me.budget])
 const bind=k=>({value:f[k],onChange:e=>setF({...f,[k]:e.target.value})}),done=orders.filter(o=>o.status!=='CANCELLED')
 const save=()=>run(async()=>{const{budget,...rest}=f,changed=String(budget)!==String(me.budget??'');await api('me',{...rest,...(changed&&{budget:budget===''?null:+budget}),allergens:al.allergens,other_allergens:words(al.other)},'PUT');await refresh();alert('Profile saved')})
 return <div className="pf"><div className="top"><span>MY PROFILE</span><span className="badge">Active profile</span></div><div className="who"><div className="av">{/^https?:/i.test(f.photo)?<img src={f.photo} alt="Profile"/>:(me.name||'G').slice(0,1).toUpperCase()}</div><div><h2>{me.name}</h2><div>{DIET[me.diet]}</div><small>{me.city}</small></div></div>
 <Field label="PROFILE PHOTO" placeholder="Paste your profile image URL" {...bind('photo')}/><div className="tabs">{['Personal','Preferences','About'].map(t=><button key={t} className={t===tab?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
 {tab==='Personal'&&<div className="two"><Field label="Full Name" {...bind('name')}/><Field label="Phone Number" {...bind('phone')}/><Field label="Email Address" readOnly value={me.email||''}/><Field label="City" readOnly value={me.city}/><Field label="Delivery Address" {...bind('address')}/></div>}
 {tab==='Preferences'&&<div className="two"><Field label="Dietary Preference"><select {...bind('diet')}>{Object.entries(DIET).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></Field><Field label="Default Budget (₹)" type="number" {...bind('budget')}/><div className="full">Allergens<Allergens value={al} onChange={setAl}/></div></div>}
 {tab==='About'&&<p>{done.length} orders placed, {money(done.reduce((s,o)=>s+o.total,0))} spent.</p>}
 <div className="foot"><span className="mu">Keep your profile information up to date.</span><button onClick={save}>Save profile</button><button className="dark" onClick={()=>run(async()=>{await navigator.clipboard.writeText([me.name,me.email,me.phone,me.address,me.city,DIET[me.diet]].filter(Boolean).join('\n'));setCopied(true)})}>{copied?'Copied':'⧉ Copy Profile'}</button></div></div>}
