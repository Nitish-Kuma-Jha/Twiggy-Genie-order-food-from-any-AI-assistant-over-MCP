import {useState} from 'react'
import {api} from '../api/client.js'
import {run,words} from '../utils/format.js'
import {DIET} from '../constants/index.js'
import {Allergens,Field} from '../components/ui.jsx'
import Logo from '../components/Logo.jsx'
export default function Auth({mode,setMode,done}){
 const signup=mode==='signup'
 const[f,setF]=useState({email:'demo@twiggy.test',password:'demo123',name:'',city:'Bengaluru',address:'',diet:'veg',budget:500}),[al,setAl]=useState({allergens:[],other:''})
 const bind=k=>({value:f[k],onChange:e=>setF({...f,[k]:e.target.value})})
 const submit=(demo)=>run(async()=>{const cred=demo?{email:'demo@twiggy.test',password:'demo123'}:{email:f.email,password:f.password};sessionStorage.clear();const r=await api(signup?'register':'login',signup?{...f,name:f.name||'Guest',budget:f.budget===''?null:+f.budget,allergens:al.allergens,other_allergens:words(al.other)}:cred);sessionStorage.tk=r.token;done()})
 return <form id="auth" className="pf" onSubmit={e=>{e.preventDefault();submit()}}><div className="top"><button type="button" onClick={()=>setMode(null)}>Back</button><span className="badge">Secure sign in</span></div><Logo/>
 <div className="tabs">{[['login','Log in'],['signup','Sign up']].map(([k,n])=><button type="button" key={k} className={mode===k?'on':''} onClick={()=>setMode(k)}>{n}</button>)}</div>
 <div className="two"><Field label="Email Address" type="email" required {...bind('email')}/><Field label="Password" type="password" required minLength={6} {...bind('password')}/></div>
 {signup&&<><h3>Personal Information</h3><div className="two"><Field label="Full Name" {...bind('name')}/><Field label="City"><select {...bind('city')}>{['Bengaluru','Mumbai','Delhi','Pune','Hyderabad','Chennai'].map(c=><option key={c}>{c}</option>)}</select></Field><Field label="Delivery Address" full {...bind('address')}/></div>
 <h3>Food Preferences</h3><div className="two"><Field label="Dietary Preference"><select {...bind('diet')}>{Object.entries(DIET).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></Field><Field label="Default Budget (₹)" type="number" {...bind('budget')}/><div className="full">Allergens<Allergens value={al} onChange={setAl}/></div></div></>}
 <div className="foot"><span className="mu">Your details keep every order safe for you.</span>{!signup&&<button type="button" onClick={()=>submit(true)}>Try demo account</button>}<button className="dark">{signup?'Create account':'Log in'}</button></div></form>}
