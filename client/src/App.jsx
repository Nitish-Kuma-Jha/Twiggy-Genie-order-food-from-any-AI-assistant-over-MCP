import {useEffect,useState} from 'react'
import {api} from './api/client.js'
import {run,tr,money} from './utils/format.js'
import {DIET} from './constants/index.js'
import Logo from './components/Logo.jsx'
import Landing from './pages/Landing.jsx'
import Auth from './pages/Auth.jsx'
import Group from './pages/Group.jsx'
import GroupMenu from './pages/GroupMenu.jsx'
import Order from './pages/Order.jsx'
import Restaurants from './pages/Restaurants.jsx'
import Calendar from './pages/Calendar.jsx'
import Report from './pages/Report.jsx'
import Mood from './pages/Mood.jsx'
import Profile from './pages/Profile.jsx'
const TABS={Order,'Group order':Group,Restaurants,Calendar,'Monthly report':Report,'Mood':Mood,Profile}
export default function App(){
 const[mode,setMode]=useState(null),[first,setFirst]=useState(''),[me,setMe]=useState(),[tab,setTab]=useState('Order'),[orders,setOrders]=useState([]),[cart,setCart]=useState({items:[]}),[muted,setMuted]=useState(false)
 const refresh=()=>run(async()=>{setMe(await api('me'));setCart(await api('cart'));setOrders((await api('orders')).reverse())})
 const logged=!!me
 useEffect(()=>{if(sessionStorage.tk)refresh()},[])
 useEffect(()=>{if(!logged)return;const es=new EventSource('/api/events?token='+sessionStorage.tk);es.onmessage=refresh;return()=>es.close()},[logged])
 const shared=new URLSearchParams(location.search).get('group')
 if(shared)return <main><GroupMenu code={shared} guest/></main>
 if(!me)return mode?<Auth mode={mode} setMode={setMode} done={refresh}/>:<Landing go={(m,q='')=>{setFirst(q);setMode(m)}}/>
 const p={me,orders,cart,refresh,muted,first,clearFirst:()=>setFirst(''),goOrder:()=>setTab('Order')}
 return <><header><Logo/><div className="row"><b>{me.name}</b>{[DIET[me.diet],me.city,me.budget!=null&&money(me.budget)].filter(Boolean).map(x=><span className="chip" key={x}>{x}</span>)}{[...me.allergens,...me.other_allergens||[]].map(a=><span className="chip w" key={a}>No {a}</span>)}</div>
 <select aria-label="Language" value={me.language} onChange={e=>run(async()=>{await api('me',{language:e.target.value},'PUT');refresh()})}><option value="en">English</option><option value="hi">हिन्दी</option><option value="hinglish">Hinglish</option></select>
 <button onClick={()=>{window.speechSynthesis?.cancel();setMuted(!muted)}}>{muted?'🔇':'🔊'}</button><button onClick={()=>{sessionStorage.clear();location.reload()}}>{tr(me.language,'Log out')}</button></header>
 <nav>{Object.keys(TABS).map(t=><button key={t} className={t===tab?'p':''} onClick={()=>setTab(t)}>{tr(me.language,t)}</button>)}</nav>
 <main>{Object.entries(TABS).map(([name,View])=>name==='Order'?<div key={name} hidden={tab!=='Order'}><Order {...p}/></div>:tab===name&&<View key={name} {...p}/>)}</main></>}
