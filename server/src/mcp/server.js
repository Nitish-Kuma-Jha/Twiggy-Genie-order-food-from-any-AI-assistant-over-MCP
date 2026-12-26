import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js'
import {StreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import {z} from 'zod'
import * as catalog from '../services/catalog.service.js'
import * as cart_ from '../services/cart.service.js'
import * as orders from '../services/order.service.js'
const s={...catalog,...cart_,...orders}
const str=z.string(),num=z.number(),opt=z.string().optional()
const dish=z.object({id:str,name:str,price:num,veg_type:str,allergens:z.array(str),eta:num}).passthrough()
const cart={items:z.array(z.object({dish_id:str,name:str,price:num,qty:num,subtotal:num}).passthrough()),restaurant:str.nullable(),subtotal:num,delivery:num,total:num,eta:num}
const order={...cart,order_id:str,status:str,at:num}
const tools={
 search_restaurants:[{query:opt,cuisine:opt,min_rating:num.optional(),max_price_band:num.int().min(1).max(3).optional(),max_eta:num.positive().optional(),veg_only:z.boolean().optional(),open_only:z.boolean().optional(),page:num.int().positive().optional()},{results:z.array(z.object({id:str,name:str,rating:num,open:z.boolean()}).passthrough())},async(u,a)=>({results:await s.searchRestaurants(u,a)})],
 get_menu:[{restaurant_id:str,veg_only:z.boolean().optional(),page:num.int().positive().optional()},{dishes:z.array(dish)},async(u,a)=>({dishes:await s.getMenu(u,a)})],
 add_to_cart:[{dish_id:str,qty:num.int().min(0).max(50).optional()},cart,s.addToCart],
 view_cart:[{},cart,s.viewCart],
 preview_order:[{budget:num.positive().optional()},{...cart,confirmation_id:str,expires_at:str,needs_high_value_confirmation:z.boolean(),needs_allergen_confirmation:z.boolean()},s.previewOrder],
 place_order:[{confirmation_id:str,confirm_high_value:z.boolean().optional(),confirm_unverified_allergens:z.boolean().optional()},order,s.placeOrder],
 track_order:[{order_id:opt},order,s.trackOrder],
 cancel_order:[{order_id:opt},order,s.cancelOrder]}
export async function handleMcp(req,res){
 const server=new McpServer({name:'twiggy-genie',version:'1.0.0'})
 for(const[name,[inputSchema,outputSchema,fn]]of Object.entries(tools))
  server.registerTool(name,{description:name.replaceAll('_',' '),inputSchema,outputSchema},async a=>{
   try{const r=await fn(req.uid,a);return{content:[{type:'text',text:JSON.stringify(r)}],structuredContent:r}}
   catch(e){return{isError:true,content:[{type:'text',text:e.message}]}}})
 const t=new StreamableHTTPServerTransport({sessionIdGenerator:undefined})
 res.on('close',()=>{t.close();server.close()})
 await server.connect(t);await t.handleRequest(req,res,req.body)}
