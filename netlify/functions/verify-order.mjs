// V6.2.4 — Server-only verification of a recorded Netlify form submission.
// Configure PNC_NETLIFY_API_TOKEN in Netlify's runtime environment.
// Netlify supplies SITE_ID in its build environment; explicitly set
// PNC_NETLIFY_SITE_ID if your runtime does not expose SITE_ID.
// No API token or other customer data is returned to the browser.
const base='https://api.netlify.com/api/v1';
const json=(status,data)=>new Response(JSON.stringify(data),{
  status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}
});
async function apiGet(path,token){
 const ctrl=new AbortController();const timeout=setTimeout(()=>ctrl.abort(),7000);
 try{
  const response=await fetch(base+path,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},signal:ctrl.signal});
  if(!response.ok)throw new Error(`Netlify API returned ${response.status}`);
  return await response.json();
 }finally{clearTimeout(timeout)}
}
export default async function handler(request){
 if(request.method!=='POST')return json(405,{verified:false,status:'method_not_allowed'});
 const token=process.env.PNC_NETLIFY_API_TOKEN;
 const siteId=process.env.PNC_NETLIFY_SITE_ID||process.env.SITE_ID;
 if(!token||!siteId)return json(503,{verified:false,status:'not_configured'});
 let body;
 try{body=await request.json()}catch{return json(400,{verified:false,status:'bad_request'})}
 const reference=String(body?.reference||'');const email=String(body?.email||'').trim().toLowerCase();
 if(!/^PNC-\d{6}-[A-HJ-NP-Z2-9]{4}$/.test(reference)||email.length>150||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json(400,{verified:false,status:'invalid_reference'});
 try{
  // Look up the form by name, so replacing a site's form ID doesn't break verification.
  const forms=await apiGet(`/sites/${encodeURIComponent(siteId)}/forms`,token);
  const order=Array.isArray(forms)?forms.find(f=>f.name==='cookie-order'):null;
  if(!order)return json(503,{verified:false,status:'form_not_found'});
  // Check a bounded recent window. Never expose other customers' data.
  // A missing match means "not found yet", never a definite failure.
  for(let page=1;page<=3;page++){
   const submissions=await apiGet(`/forms/${encodeURIComponent(order.id)}/submissions?per_page=100&page=${page}`,token);
   if(!Array.isArray(submissions))throw Error('Unexpected Netlify API response');
   const match=submissions.some(s=>s.data?.order_reference===reference&&String(s.data?.customer_email||'').trim().toLowerCase()===email);
   if(match)return json(200,{verified:true,status:'verified'});
   if(submissions.length<100)break;
  }
  return json(200,{verified:false,status:'pending'});
 }catch(error){
  console.error('PNC order verification unavailable:',error.message);
  return json(503,{verified:false,status:'unavailable'});
 }
}
