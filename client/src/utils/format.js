import {D,ICONS} from '../constants/data.js'
export const tr=(lang,s)=>D[lang]?.[s]??s
export const run=async fn=>{try{await fn()}catch(e){alert(e.message)}}
export const money=n=>'₹'+Math.round(n).toLocaleString('en-IN')
export const icon=n=>ICONS.find(x=>new RegExp(x[0],'i').test(n))?.[1]||'🍽️'
export const words=v=>v.split(',').map(x=>x.trim()).filter(x=>x.length>2)
export const tally=pairs=>Object.entries(pairs.reduce((t,[k,n])=>(t[k]=(t[k]||0)+n,t),{})).sort((a,b)=>b[1]-a[1])
