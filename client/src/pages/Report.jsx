import {money,tally} from '../utils/format.js'
import {Line} from '../components/ui.jsx'
import useMonth from '../hooks/useMonth.jsx'
import Past from '../components/PastOrder.jsx'
export default function Report(p){
 const{m,list,picker}=useMonth(p.orders),a=list.filter(o=>o.status!=='CANCELLED'),sum=a.reduce((s,o)=>s+o.total,0),dishes=tally(a.flatMap(o=>o.items.map(i=>[i.name,i.qty]))),places=tally(a.map(o=>[o.restaurant,1])),days=tally(a.map(o=>[new Date(o.at).toLocaleString('en',{weekday:'long'}),o.total]))
 const csv=()=>{const q=x=>`"${String(x).replaceAll('"','""')}"`,rows=[['Order','Date','Restaurant','Items','Total','Status'],...list.map(o=>[o.order_id,new Date(o.at).toLocaleString('en-IN'),o.restaurant,o.items.map(i=>i.qty+'x '+i.name).join('; '),o.total,o.status])],l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv'}));l.download=`report-${m.getFullYear()}-${m.getMonth()+1}.csv`;l.click()}
 const chart=(title,rows)=><div className="card"><b>{title}</b>{rows.slice(0,5).map(([k,n])=><div key={k}><Line a={k} b={n}/><div className="bar" style={{width:n/rows[0][1]*100+'%'}}/></div>)}</div>
 return <><div className="row">{picker}<button onClick={csv}>Download CSV</button><button onClick={()=>print()}>Print or save PDF</button></div>
 <div className="grid">{[['Orders',a.length],['Amount spent',money(sum)],['Average order',money(a.length?sum/a.length:0)],['Items ordered',dishes.reduce((s,d)=>s+d[1],0)],['Most ordered dish',dishes[0]?.[0]||'None'],['Favourite restaurant',places[0]?.[0]||'None'],['Highest order',money(Math.max(0,...a.map(o=>o.total)))],['Cancelled',list.length-a.length]].map(([k,v])=><div className="card" key={k}><span className="mu">{k}</span><span className="big">{v}</span></div>)}</div>
 {a.length>0&&<div className="grid">{chart('Top dishes',dishes)}{chart('Top restaurants',places)}{chart('Spend by weekday (₹)',days)}</div>}<div className="grid">{list.map(o=><Past key={o.order_id} o={o} {...p}/>)}</div></>}
