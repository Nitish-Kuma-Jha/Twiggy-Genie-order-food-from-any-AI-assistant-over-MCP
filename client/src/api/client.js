export async function api(path,body,method){
 const r=await fetch('/api/'+path,{method:method||(body?'POST':'GET'),headers:{'Content-Type':'application/json',Authorization:'Bearer '+sessionStorage.tk},body:body&&JSON.stringify(body)}),j=await r.json()
 if(!r.ok){if(r.status===401&&sessionStorage.tk){sessionStorage.clear();location.reload()}throw Error(j.error)}return j}
