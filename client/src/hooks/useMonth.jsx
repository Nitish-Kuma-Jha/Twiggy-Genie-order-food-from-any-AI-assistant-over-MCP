import {useState} from 'react'
export default function useMonth(orders){const[m,setM]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1))
 const list=orders.filter(o=>new Date(o.at).getMonth()===m.getMonth()&&new Date(o.at).getFullYear()===m.getFullYear())
 const picker=<div className="row"><button onClick={()=>setM(new Date(m.getFullYear(),m.getMonth()-1,1))}>‹</button><b>{m.toLocaleString('en',{month:'long',year:'numeric'})}</b><button onClick={()=>setM(new Date(m.getFullYear(),m.getMonth()+1,1))}>›</button></div>
 return{m,list,picker}}
