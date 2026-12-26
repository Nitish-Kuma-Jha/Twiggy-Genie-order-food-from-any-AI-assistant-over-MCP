import {useState} from 'react'
import Logo from '../components/Logo.jsx'
export default function Landing({go}){
 const[q,setQ]=useState('')
 return <div id="land"><header><Logo/><button onClick={()=>go('login')}>Log in</button><button className="p" onClick={()=>go('signup')}>Sign up</button></header><div className="orb" style={{marginTop:30}}/><h1>Your cravings.<br/>Your language. Your Genie.</h1><p className="mu">Ask in English, हिन्दी or Hinglish. Genie checks your diet, allergens and budget before anything is ordered.</p>
 <form className="ask" onSubmit={e=>{e.preventDefault();go('login',q)}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Ask Genie: spicy paneer under 300" aria-label="Ask Genie"/><button className="p">Start ordering</button></form>
 <div className="row center">{['Something spicy under 300','300 ke andar veg food','A dessert'].map(x=><button key={x} onClick={()=>setQ(x)}>{x}</button>)}</div>
 <div className="grid">{[['1. Say what you crave','Type or speak your dish, budget or mood.'],['2. Review safe picks','Unsafe dishes are filtered out.'],['3. Confirm and track','Nothing is ordered until you say yes.']].map(([a,b])=><div className="card" key={a}><b>{a}</b><span className="mu">{b}</span></div>)}</div></div>}
