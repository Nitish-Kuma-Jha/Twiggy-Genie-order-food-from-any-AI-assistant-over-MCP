const A={peanut:'peanuts?|groundnuts?|moongphali|mungfali|मूंगफली',tree_nut:'tree[ -]?nuts?|cashews?|kaju|almonds?|badam|walnuts?|काजू|बादाम',dairy:'dairy|milk|lactose|doodh|dahi|curd|ghee|दूध|दही',gluten:'gluten|wheat|gehu|maida|गेहूं|मैदा',soy:'soya?|सोया',egg:'eggs?|anda|ande|अंडा|अंडे',shellfish:'shellfish|prawns?|shrimps?|crabs?|seafood|झींगा'}
const W=`(?:${Object.values(A).join('|')}|nuts?)(?![a-z])`,LIST=`(?<![a-z])${W}(?:\\s*(?:,|and|or|&|aur|और)\\s*${W})*`
const BEFORE=`(?<![a-z])(?:allergic to|allergy to|allergy:|no|without|avoid|bina|can'?t eat|don'?t eat|बिना)\\s+(?:any\\s+)?`
const AFTER=`\\s*(?:-\\s*)?(?:(?:se|से)\\s+)?(?:free|allergy|allergic|intoleran\\w*|nahi|nahin|mat(?![a-z])|एलर्जी|नहीं)`
export function restrictions(text){
 const found=new Set(),other=[]
 let rest=text.replace(new RegExp(`${BEFORE}${LIST}|${LIST}${AFTER}`,'g'),m=>{
  for(const[k,v]of Object.entries(A))if(new RegExp(`(?<![a-z])(?:${v})(?![a-z])`).test(m))found.add(k)
  if(/(?<![a-z])nuts?(?![a-z])/.test(m.replace(/tree[ -]?nuts?/g,''))){found.add('peanut');found.add('tree_nut')}
  return ' '})
 rest=rest.replace(/(?:allergic to|allergy to)\s+([a-z]{3,20})/g,(m,w)=>{other.push(w);return ' '})
 return{allergens:[...found],other,rest}}
export function budgetOf(t){
 const m=t.match(/(?:under|below|within|budget(?: is| of)?|max(?:imum)?|less than|up ?to)\s*(?:rs\.?|₹|inr)?\s*(\d{2,5})(?!\d|\s*min)/)||t.match(/(\d{2,5})\s*(?:rs|rupees?|रुपये|रुपए)?\s*(?:ke andar|ke under|se kam|tak(?![a-z])|or less|के अंदर|से कम|तक)/)
 return m?+m[1]:0}
