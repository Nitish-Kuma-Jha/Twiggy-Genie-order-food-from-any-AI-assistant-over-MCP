import {HUE,DIET,ALS} from '../constants/index.js'
import {icon} from '../utils/format.js'
export const Art=({e,sm})=><div className={'art'+(sm?' sm':'')} style={{'--h':HUE[e]??45}} aria-hidden="true">{e}</div>
export const Line=({a,b,c=''})=><div className={'line '+c}><span>{a}</span><span>{b}</span></div>
export const Dish=({d,onAdd,note})=><div className="card"><Art e={icon(d.name)}/><b>{d.name}</b><span className="mu">{d.restaurant} ★{d.rating} · spice {d.spice_level}/5 · {d.eta} min</span><span className="mu">{DIET[d.veg_type]}{d.jain_friendly?' · Jain':''} · allergens: {d.allergens.join(', ')||'none listed'}</span>{note&&<span className="chip">{note}</span>}<Line a={'₹'+d.price} b={<button className="p" onClick={onAdd}>Add</button>}/></div>
export const Allergens=({value,onChange})=><div>{ALS.map(a=><label className="chk" key={a}><input type="checkbox" checked={value.allergens.includes(a)} onChange={e=>onChange({...value,allergens:e.target.checked?[...value.allergens,a]:value.allergens.filter(x=>x!==a)})}/>{a.replace('_',' ')}</label>)}<input className="other" placeholder="Other allergies, e.g. mushroom, sesame" value={value.other} onChange={e=>onChange({...value,other:e.target.value})}/></div>
export const Field=({label,full,children,...p})=><label className={full?'full':''}>{label}{children||<input {...p}/>}</label>
