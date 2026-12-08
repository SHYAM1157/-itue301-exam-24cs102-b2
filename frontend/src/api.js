export async function api(path,{method='GET',body,token}={}){
 const res=await fetch((import.meta.env.VITE_API_URL||'http://localhost:5000/api/v1')+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});
 const data=await res.json();
 if(!res.ok)throw Object.assign(new Error(data.message||'Request failed'),{status:res.status});
 return data;
}
