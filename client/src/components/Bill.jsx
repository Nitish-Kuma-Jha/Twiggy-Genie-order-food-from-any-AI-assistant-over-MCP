import {money,icon} from '../utils/format.js'
import {Line} from '../components/ui.jsx'
const Bill=({v})=><>{v.items.map(i=><Line key={i.dish_id} a={`${icon(i.name)} ${i.qty} × ${i.name}`} b={money(i.subtotal)}/>)}<Line a="Delivery" b={money(v.delivery)}/><Line a="Total" b={money(v.total)} c="total"/></>
export default Bill
