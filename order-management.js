'use strict';
function readableDate(date){const d=new Date(date+'T12:00:00');return Number.isNaN(d.getTime())?date:d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});}
function receiptFlavorLines(receipt){
 const lines=receipt.summary.split('\n');const end=lines.findIndex(x=>x.startsWith('Cookie Subtotal:')||x.startsWith('Cookie subtotal:'));
 return lines.slice(1,end<0?lines.length:end).filter(x=>!x.startsWith('Custom idea:')).map(x=>{const m=x.match(/^(.+): (\d+)$/);return m?m[2]+' × '+m[1]:'';}).filter(Boolean);
}
function customerReceiptText(receipt){
 const lines=receipt.summary.split('\n');const priceStart=lines.findIndex(x=>/^Cookie Subtotal:/i.test(x));
 const count=receipt.summary.match(/\((\d+) cookies\)/)?.[1];const method=receipt.fulfillment.startsWith('Delivery')?'Delivery':'Pickup';
 const priceLines=priceStart<0?lines.filter(x=>!x.startsWith('Total savings:')):lines.slice(priceStart).filter(x=>!x.startsWith('Total savings:'));
 const details=[receipt.businessName?'Business: '+receipt.businessName:'',receipt.deliveryAddress?'Address: '+receipt.deliveryAddress:'',receipt.pickupArea?'Preferred pickup area: '+receipt.pickupArea:'',receipt.preferredTime?'Preferred time: '+receipt.preferredTime:'',receipt.orderNotes?'Instructions: '+receipt.orderNotes:'',...lines.filter(x=>x.startsWith('Custom idea:'))].filter(Boolean);
 return ['ORDER SUMMARY','','Order #: '+receipt.reference,'',count?count+' Cookies':lines[0],...receiptFlavorLines(receipt),'',...priceLines,'', 'Estimated Order Total: '+receipt.total,'',method.toUpperCase()+' DETAILS','',...details].join('\n').trimEnd();
}
let orderContactSite={};
function customerEmailLink(receipt,app='default'){
 const recipient=receipt.email.trim();if(!/^[^\s@,;<>?&#]+@[^\s@,;<>?&#]+\.[^\s@,;<>?&#]+$/.test(recipient))return '';
 const first=receipt.name.trim().split(/\s+/)[0]||'there';const method=receipt.fulfillment.startsWith('Delivery')?'delivery':'pickup';
 const body=['Hi '+first+',','','Thank you so much for ordering from Paper Nest Cookies! We look forward to baking for you!','','We have received your order and would like to arrange '+method+' for the following time:','',readableDate(receipt.date)+' at [TIME]','','Please let us know if this works for you or if you need to arrange a different time.','','You can pay by cash or card at the time of '+method+'. If you prefer to pay ahead, we can email you a secure payment link through Square.','','Your order details are included below for your reference. If you have any questions or need to make changes to your order, please let us know.','','Warm Regards,','','Paper Nest Cookies','Call or Text: '+(orderContactSite.phone_display||'(541) 600-3170'),'papernestcookies.com','','————————————','',customerReceiptText(receipt)].join('\r\n');
 const subject=encodeURIComponent('Your Paper Nest Cookies Order — '+receipt.reference),address=encodeURIComponent(recipient),encodedBody=encodeURIComponent(body);
 return app==='gmail'?'googlegmail:///co?to='+address+'&subject='+subject+'&body='+encodedBody:'mailto:'+address.replace(/%40/g,'@')+'?subject='+subject+'&body='+encodedBody;
}
function calendarOrderLink(receipt,managementPayload,calendarDraft){
 const method=receipt.fulfillment.startsWith('Delivery')?'Delivery':'Pickup';const count=receipt.summary.match(/\((\d+) cookies\)/)?.[1];
 const title='🍪 '+method+' — '+receipt.name+(count?' — '+count+' Cookies':'');
 const notes=[...receiptFlavorLines(receipt),'',count?'Total Cookies: '+count:'','Total Due: '+receipt.total,'','Order #: '+receipt.reference,receipt.businessName?'Business: '+receipt.businessName:'','Customer: '+receipt.name,'Phone: '+receipt.phone,'Email: '+receipt.email,receipt.pickupArea?'Preferred pickup area: '+receipt.pickupArea:'',receipt.preferredTime?'Preferred time: '+receipt.preferredTime:'',receipt.orderNotes?'Delivery / order instructions: '+receipt.orderNotes:'',...receipt.summary.split('\n').filter(x=>x.startsWith('Custom idea:'))].filter((x,i,a)=>x|| (i>0&&a[i-1])).join('\n').trim();
 const payload={title,date:receipt.date,method,location:method==='Delivery'?[receipt.businessName,receipt.deliveryAddress].filter(Boolean).join(', '):'',notes,management:managementPayload,calendarDraft};
 return new URL('/order-calendar.html',location.origin).href+'#'+encodeURIComponent(JSON.stringify(payload));
}

function openManagement(){
 const status=document.getElementById('status');
 const clearFragment=()=>{try{history.replaceState(null,'',location.pathname);}catch(e){}};
 let receipt,managementPayload,calendarDraft;
 try{
  const fragment=location.hash.slice(1);clearFragment();
  if(!fragment||fragment.length>50000||!/^[A-Za-z0-9_-]+$/.test(fragment))throw Error();
  const binary=atob(fragment.replace(/-/g,'+').replace(/_/g,'/'));
  const payload=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0))));
  if(payload.v!==1||!payload.receipt)throw Error();receipt=payload.receipt;
  managementPayload={v:1,receipt,phone:typeof payload.phone==='string'?payload.phone.slice(0,100):''};calendarDraft=payload.calendarDraft;
  for(const key of ['reference','email','name','phone','summary','total','fulfillment','pickupArea','deliveryAddress','businessName','date','preferredTime','orderNotes'])if(typeof receipt[key]!=='string')throw Error();
  if(!/^PNC-\d{6}-[A-HJ-NP-Z2-9]{4}$/.test(receipt.reference)||!/^\d{4}-\d{2}-\d{2}$/.test(receipt.date)||!receipt.name.trim()||!receipt.summary.trim())throw Error();
  if(typeof payload.phone==='string'&&payload.phone.length<=100)orderContactSite.phone_display=payload.phone;
 }catch(e){status.textContent='No valid order details were supplied. Open Manage Order in the original order notification again.';return;}
 document.getElementById('reference').textContent=receipt.reference;
 document.getElementById('customer').textContent=receipt.name;
 document.getElementById('summary').textContent=customerReceiptText(receipt);
 for(const [id,app] of [['gmail','gmail'],['mail','default']]){
  const link=document.getElementById(id),href=customerEmailLink(receipt,app);
  if(href)link.href=href;else link.hidden=true;
 }
 document.getElementById('calendar').href=calendarOrderLink(receipt,managementPayload,calendarDraft);
 document.getElementById('tools').hidden=false;
 status.textContent='Open a draft or schedule this order. Nothing is sent or saved automatically.';
}
openManagement();
