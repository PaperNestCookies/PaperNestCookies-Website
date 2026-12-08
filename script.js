'use strict';
const fallbackCookies = [{"name":"Chocolate Chip","description":"Butter and brown sugar set the stage, letting the chocolate chips star in this classic.","image":"","active":true},{"name":"Double Chocolate Fudge","description":"A decadent chocolate cookie packed with chocolate chips. A devilishly rich treat.","image":"","active":true},{"name":"Cookies & Cream","description":"Our heavy hitter. This cookie is jam packed with white chocolate chips and chocolate sandwich cookie pieces. This bad boy is dense and delicious.","image":"","active":true},{"name":"Snickerdoodle","description":"The cookie version of a cozy sweater. This tender cookie is rolled in cinnamon sugar for extra pizzazz.","image":"","active":true},{"name":"Apple Cinnamon","description":"A fluffy, cakey cookie sweetened with applesauce and kissed with cinnamon. This cookie is finished with a drizzle of vanilla glaze.","image":"","active":true},{"name":"Pumpkin Chocolate Chip","description":"There’s nothing “basic” about this pumpkin cookie. Warmly spiced and pillowy with a generous helping of chocolate chips.","image":"","active":true},{"name":"Peanut Butter","description":"A soft-centered peanut butter cookie, rolled in sugar. Rich, nutty, and unapologetically peanut buttery.","image":"","active":true}];
const fallbackPricing = {"minimum_per_flavor":5,"increment_per_flavor":5,"packages":[{"quantity":5,"price":20},{"quantity":10,"price":36},{"quantity":20,"price":70}]};
const $=id=>document.getElementById(id);
async function getData(path, fallback){try{const response=await fetch(path,{cache:'no-store'});if(!response.ok)throw Error('Unable to fetch content');return await response.json()}catch(e){console.warn('Could not load '+path,e);return fallback}}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function renderCookies(cookies){const grid=$('cookie-grid');if(!grid)return;grid.replaceChildren();cookies.filter(c=>c.active!==false).sort((a,b)=>{const rank={'Chocolate Chip':0,'Double Chocolate Fudge':1,'Snickerdoodle':2,'Peanut Butter':3};return (rank[a.name]??100)-(rank[b.name]??100)}).forEach(c=>{const card=el('article','cookie-card');const visual=el('div','cookie-visual');const pic=el('img',c.image?'':'cookie-placeholder');pic.src=c.image||'/assets/nest.webp';pic.alt=c.image?c.name+' cookie photograph':'';pic.loading='lazy';pic.onerror=()=>{pic.onerror=null;pic.src='/assets/nest.webp';pic.className='cookie-placeholder';pic.alt=''};visual.append(pic);card.append(visual,el('h3','',c.name),el('p','',c.description));grid.append(card)});if(!grid.childElementCount)grid.append(el('p','','Cookie details coming soon.'))}
function renderEvents(events){
 const target=$('event-list');if(!target)return;target.replaceChildren();
 const today=localISODate();
 const valid=events.filter(e=>e.title&&e.date&&(e.end_date||e.date)>=today).sort((a,b)=>a.date.localeCompare(b.date));
 if(!valid.length){const none=el('div','event-empty');none.append(el('strong','','More Events Coming Soon!'),el('span','','We’re always looking for new places to share our cookies! Check back soon to see where we’ll be popping up next.'),el('span','','In the meantime, you can order cookies directly from us.'));target.append(none);return}
 valid.forEach(e=>{
  const dt=new Date(e.date+'T12:00:00');const day=el('div','event-date');
  day.append(el('strong','',String(dt.getDate())),el('span','',dt.toLocaleDateString('en-US',{month:'short'}).toUpperCase()));
  const details=el('div','event-details');details.append(el('h3','',e.title));
  if(e.end_date&&e.end_date!==e.date){const end=new Date(e.end_date+'T12:00:00');details.append(el('p','event-date-range',dt.toLocaleDateString('en-US',{month:'long',day:'numeric'})+'–'+end.toLocaleDateString('en-US',{day:'numeric',year:'numeric'})));}else{details.append(el('p','event-date-range',dt.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})));}
  details.append(el('p','',[e.time,e.location].filter(Boolean).join(' · ')));
  if(e.description)details.append(el('p','event-description',e.description));
  if(e.link&&/^https:\/\//.test(e.link)){const link=el('a','event-link','View Event Details');link.href=e.link;link.target='_blank';link.rel='noopener noreferrer';details.append(link)}
  const row=el('article','event-item');
  if(e.image){const visual=el('div','event-visual');const img=el('img');img.src=e.image;img.alt=e.title+' promotional graphic';img.loading='lazy';img.onerror=()=>{visual.replaceChildren();visual.classList.add('event-visual-fallback');visual.append(el('span','','Local event'))};visual.append(img);row.append(visual);}else{row.append(day)}
  row.append(details);target.append(row);
 });
}
function loadSite(site){const set=(id,value)=>{if(value&&$(id))$(id).textContent=value};set('announcement',site.announcement);set('hero-intro',site.hero_intro);set('cookies-intro',site.cookies_intro);set('events-intro',site.events_intro);if(site.hello_email&&$('hello-link')){const a=$('hello-link');a.textContent=site.hello_email;a.href='mailto:'+site.hello_email}if(site.phone_display&&site.phone_href&&$('phone-link')){const a=$('phone-link');a.textContent=site.phone_display;a.href='tel:'+site.phone_href}}
function setupOrder(cookies,pricing,site){
 const form=$('order-form');if(!form)return;
 const available=cookies.filter(c=>c.active!==false);
 const packs=(Array.isArray(pricing.packages)?pricing.packages:[]).filter(p=>Number.isSafeInteger(Number(p.quantity))&&Number(p.quantity)>0&&Number(p.price)>=0).map(p=>({quantity:Number(p.quantity),price:Number(p.price)})).sort((a,b)=>a.quantity-b.quantity);
 if(!packs.length){$('selection-feedback').textContent='Ordering is temporarily unavailable. Please contact us directly.';return}
 const minimum=Math.max(1,Number(pricing.minimum_per_flavor)||5);
 const increment=Math.max(1,Number(pricing.increment_per_flavor)||5);
 let selected=packs[0], isQuote=false, quantities={};
 const customPanel=$('custom-flavor-panel'),customToggle=$('custom-flavor-enabled'),customFields=$('custom-flavor-fields');
 const customName=$('custom-flavor-name'),customDescription=$('custom-flavor-description'),customQuantity=$('custom-flavor-quantity');
 const hiddenRequestType=form.querySelector('[name="request_type"]');
 const deliveryDetails=$('delivery-details'),deliveryAddress=$('delivery-address'),pickupArea=$('pickup-area-details'),pickupAreaInput=$('preferred-pickup-area');
 const deliveryFee=Math.max(0,Number(site.delivery_fee)||0),freeDelivery=site.free_delivery_promotion===true;
 function isDelivery(){return form.querySelector('[name="fulfillment_method"]:checked').value.startsWith('Delivery')}
 function updateFulfillment(){const delivery=isDelivery();deliveryDetails.hidden=!delivery;pickupArea.hidden=delivery;deliveryAddress.disabled=!delivery;deliveryAddress.required=delivery;pickupAreaInput.disabled=delivery;if(!delivery)deliveryAddress.value='';validateOrder()}
 form.querySelectorAll('[name="fulfillment_method"]').forEach(r=>r.addEventListener('change',updateFulfillment));
 $('delivery-offer').hidden=!freeDelivery;
 const priceCards=$('price-cards');priceCards.replaceChildren();
 packs.forEach(p=>{
  const card=el('div','price-card');card.append(el('strong','',String(p.quantity)),el('span','',p.quantity===1?'cookie':'cookies'),el('b','',formatMoney(p.price)));
  card.append(el('small','price-description',p.quantity===5?'Choose your favorite flavor.':p.quantity===10?'Save 10%! Choose up to two flavors.':'Save 12.5%! Mix up to four flavors.'));priceCards.append(card);
 });
 const quoteCard=el('div','price-card custom-quote-card');quoteCard.append(el('strong','', '20+'),el('span','','cookies'),el('b','quote-label','Request a Quote'),el('small','price-description','Custom quantities and flavors'));priceCards.append(quoteCard);
 const choices=$('package-options');choices.replaceChildren();
 packs.forEach((p,i)=>{const label=el('label','package-option'+(p.quantity===10?' package-great-value':''));const radio=el('input');radio.type='radio';radio.name='package_choice';radio.value=String(p.quantity);radio.checked=i===0;radio.addEventListener('change',()=>{selected=p;isQuote=false;quantities={};renderFlavorSelects();validateOrder()});label.append(radio,el('strong','',`${p.quantity} cookies`),el('span','',formatMoney(p.price)));if(p.quantity===10)label.append(el('small','great-value-label','Great Value'));choices.append(label)});
 const customLabel=el('label','package-option');const quoteRadio=el('input');quoteRadio.type='radio';quoteRadio.name='package_choice';quoteRadio.value='custom';quoteRadio.addEventListener('change',()=>{isQuote=true;quantities={};renderFlavorSelects();validateOrder()});customLabel.append(quoteRadio,el('strong','','20+ cookies'),el('span','','Request a Quote'));choices.append(customLabel);
 const quoteQtyArea=el('div','quote-quantity-wrap');quoteQtyArea.id='quote-quantity-wrap';quoteQtyArea.hidden=true;
 const quoteQtyLabel=el('label','','Enter a quantity');quoteQtyLabel.htmlFor='quote-total-quantity';
 const quoteQty=el('input');quoteQty.type='number';quoteQty.inputMode='numeric';quoteQty.min='21';quoteQty.step='1';quoteQty.placeholder='e.g., 35';quoteQty.id='quote-total-quantity';quoteQty.addEventListener('input',validateOrder);
 quoteQtyLabel.append(quoteQty);const quoteHint=el('p','quote-quantity-hint','Enter a quantity greater than 20.');quoteHint.id='quote-quantity-hint';quoteQtyArea.append(quoteQtyLabel,quoteHint);choices.insertAdjacentElement('afterend',quoteQtyArea);
 customToggle.addEventListener('change',()=>{customFields.hidden=!customToggle.checked; if(!customToggle.checked){customName.value='';customDescription.value='';customQuantity.value='';}validateOrder()});
 [customName,customDescription,customQuantity].forEach(input=>input.addEventListener('input',validateOrder));
 function renderFlavorSelects(){
  const list=$('flavor-choices');list.replaceChildren();
  quoteQtyArea.hidden=!isQuote;customPanel.hidden=!isQuote;
  if(!isQuote){customToggle.checked=false;customFields.hidden=true;customName.value='';customDescription.value='';customQuantity.value='';}
  $('flavor-rule').textContent=isQuote?'Choose whole-cookie quantities for each listed flavor. You may also propose a custom flavor below.':'Choose flavors in increments of '+increment+' cookies, with at least '+minimum+' cookies per selected flavor. Your discount depends on the total package size.';
  const options=[0];for(let q=increment;q<=selected.quantity;q+=increment){if(q>=minimum)options.push(q)}
  available.forEach((c,index)=>{
   const row=el('div','flavor-row');const label=el('label','',c.name);const id='flavor-'+index;label.htmlFor=id;
   let control;
   if(isQuote){control=el('input');control.type='number';control.min='0';control.step='1';control.inputMode='numeric';control.placeholder='0';control.value=String(quantities[c.name]||0);control.addEventListener('input',()=>{quantities[c.name]=control.value;validateOrder()})}
   else{control=el('select');options.forEach(n=>{const option=el('option','',String(n));option.value=String(n);option.selected=(quantities[c.name]||0)===n;control.append(option)});control.addEventListener('change',()=>{quantities[c.name]=Number(control.value);validateOrder()})}
   control.id=id;control.setAttribute('aria-label',c.name+' quantity');if(c.order_image){const thumb=el('img','flavor-thumb');thumb.src=c.order_image;thumb.alt='';thumb.loading='lazy';thumb.onerror=()=>thumb.remove();row.append(thumb);}row.append(label,control);list.append(row);
  });
 }
 function validateOrder(){
  const target=isQuote?Number(quoteQty.value):selected.quantity;
  const safeTarget=isQuote&&quoteQty.value.trim()===''?NaN:target;
  const nums=available.map(c=>({name:c.name,raw:quantities[c.name]??0,qty:Number(quantities[c.name]??0)}));
  const allValid=nums.every(x=>Number.isSafeInteger(x.qty)&&x.qty>=0&&x.raw!=='-');
  const count=nums.reduce((s,x)=>s+x.qty,0);
  const customSelected=isQuote&&customToggle.checked;
  const customRaw=customSelected?customQuantity.value.trim():'';
  const customQty=customSelected?(customRaw===''?NaN:Number(customRaw)):0;
  const validCustom=!customSelected||(Number.isSafeInteger(customQty)&&customQty>0&&customName.value.trim()!==''&&customDescription.value.trim()!=='');
  const total=count+(customSelected&&Number.isFinite(customQty)?customQty:0);
  const targetValid=isQuote?Number.isSafeInteger(safeTarget)&&safeTarget>20:true;
  const standardValid=nums.every(x=>x.qty===0||(x.qty>=minimum&&x.qty%increment===0));
  const valid=targetValid&&allValid&&validCustom&&total===safeTarget&&(isQuote||standardValid);
  $('order-summary-label').textContent=total+' of '+(targetValid?String(target):isQuote?'custom':'')+' cookies';
  const delivery=isDelivery(),fee=delivery&&!freeDelivery?deliveryFee:0;
  $('order-total-label').textContent=isQuote?'Quote to follow':formatMoney(selected.price+fee);
  $('delivery-fee-line').hidden=!delivery;
  $('delivery-fee-original').hidden=!freeDelivery;
  $('delivery-fee-original').textContent=formatMoney(deliveryFee);
  $('delivery-fee-label').textContent=freeDelivery?'FREE':formatMoney(deliveryFee);
  $('order-total').value=isQuote?'Quote to be confirmed':formatMoney(selected.price+fee);
  hiddenRequestType.value=isQuote?'Custom quote request':'Standard cookie order';
  const parts=nums.filter(x=>x.qty>0).map(x=>x.name+': '+x.qty);
  if(customSelected&&customName.value.trim()&&Number.isInteger(customQty)&&customQty>0)parts.push('Custom flavor ('+customName.value.trim()+'): '+customQty);
  const desc=(isQuote?'Custom quote request':'Standard order')+' ('+(targetValid?target:'?')+' cookies)\n'+parts.join('\n')+(customSelected?'\nCustom idea: '+customDescription.value.trim():'')+'\nCookie subtotal: '+(isQuote?'Quote to be confirmed':formatMoney(selected.price))+'\n'+(delivery?(freeDelivery?'Delivery: '+formatMoney(deliveryFee)+' waived — FREE':'Delivery: '+formatMoney(deliveryFee)):'Local pickup')+'\nEstimated total: '+(isQuote?'Quote to be confirmed':formatMoney(selected.price+fee));
  $('order-summary').value=desc;
  $('order-breakdown').textContent=parts.length?parts.join(' · '):'Choose your flavors above.';
  let reason='';
  if(isQuote&&!targetValid)reason='Please enter a valid total quantity above.';
  else if(!allValid)reason='Enter whole, nonnegative numbers for each flavor.';
  else if(customSelected&&!validCustom)reason='Complete the custom flavor name, description, and whole-cookie quantity.';
  else if(!isQuote&&!standardValid)reason='Each selected flavor must be a multiple of '+increment+'.';
  else if(total>target)reason='Please remove '+(total-target)+' cookies.';
  else if(total<target)reason='Choose '+(target-total)+' more cookies.';
  else if(valid)reason=isQuote?'Your quote request is ready. No price is confirmed yet.':'Your cookie selection is ready.';
  $('selection-feedback').textContent=reason;
  $('order-submit').disabled=!valid;
  $('order-submit').textContent=isQuote?'Request a Quote':'Submit Order Request';
  form.setAttribute('action',isQuote?'/thanks.html?type=quote':'/thanks.html?type=order');
  return valid;
 }
 form.addEventListener('submit',event=>{
  if(!validateOrder()){event.preventDefault();const notice=$('selection-feedback');notice.setAttribute('tabindex','-1');notice.focus();return}
  const date=$('pickup-date').value;
  if(!date||date<localISODate()){event.preventDefault();$('pickup-date').setCustomValidity('Please select today or a future date.');$('pickup-date').reportValidity();return}
  $('pickup-date').setCustomValidity('');
 });
 $('pickup-date').min=localISODate();$('pickup-date').addEventListener('change',()=>$('pickup-date').setCustomValidity(''));
 renderFlavorSelects();updateFulfillment();
}
function formatMoney(n){return '$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:Number(n)%1?2:0,maximumFractionDigits:2})}
function localISODate(){const now=new Date();const yyyy=now.getFullYear(),mm=String(now.getMonth()+1).padStart(2,'0'),dd=String(now.getDate()).padStart(2,'0');return `${yyyy}-${mm}-${dd}`}
function setupNavigation(){const toggle=$('menu-toggle'),nav=$('main-nav');if(!toggle||!nav)return;toggle.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu')});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false')}))}


// Create a customer-facing reference before submission. The server checks the
// matching reference AND customer email against stored, verified Netlify submissions.
// No private verification key is included in notification emails.
const REQUEST_ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function randomBytes(count){
 const bytes=new Uint8Array(count);
 if(!globalThis.crypto?.getRandomValues)throw new Error('Secure randomness unavailable');
 crypto.getRandomValues(bytes);return bytes;
}
function makeRequestReference(){
 const now=new Date(),date=String(now.getFullYear()).slice(-2)+String(now.getMonth()+1).padStart(2,'0')+String(now.getDate()).padStart(2,'0');
 const bytes=randomBytes(4);
 return 'PNC-'+date+'-'+Array.from(bytes,b=>REQUEST_ALPHABET[b%32]).join('');
}
function orderReceiptFromForm(form){
 const values=new FormData(form);
 const lines=String(values.get('order_summary')||'').split('\n');
 const deliveryText=lines.find(line=>line.startsWith('Delivery: '))||'';
 const readableSummary=lines.filter(line=>!line.startsWith('Delivery: ')&&!line.startsWith('Estimated total: ')).join('\n');
 return {reference:String(values.get('order_reference')||''),email:String(values.get('customer_email')||''),name:String(values.get('customer_name')||''),summary:readableSummary,total:String($('order-total')?.value||''),deliveryText,fulfillment:String(values.get('fulfillment_method')||''),pickupArea:String($('preferred-pickup-area')?.value||''),deliveryAddress:String($('delivery-address')?.value||''),date:String(values.get('requested_pickup_date')||'')};
}
function makeReceiptText(receipt){
 const details=[receipt.name,receipt.fulfillment,receipt.deliveryAddress?'Delivery address: '+receipt.deliveryAddress:'',receipt.pickupArea?'Preferred pickup area: '+receipt.pickupArea:'',receipt.date?'Requested date: '+receipt.date:''].filter(Boolean).join('\n');
 return 'Paper Nest Cookies — '+receipt.reference+'\n'+receipt.summary+'\n'+(receipt.deliveryText?receipt.deliveryText+'\n':'')+'Estimated total: '+receipt.total+'\n'+details+'\nOrder not yet confirmed; no payment collected.';
}
function renderVerifiedReceipt(receipt){
 const section=$('verified-order-receipt');
 if(!section)return;
 $('order-form').hidden=true;
 section.hidden=false;
 $('verified-order-reference').textContent=receipt.reference;
 $('verified-order-summary').textContent=receipt.summary;
 $('verified-order-total').textContent=receipt.total;
 const delivery=$('verified-order-delivery');delivery.replaceChildren();delivery.hidden=!receipt.deliveryText;
 if(receipt.deliveryText){
  delivery.append(el('span','','Delivery'));
  const amount=el('span');
  if(receipt.deliveryText.includes('waived')){amount.append(el('s','',receipt.deliveryText.replace('Delivery: ','').split(' waived')[0]),el('strong','','FREE'));}
  else amount.textContent=receipt.deliveryText.replace('Delivery: ','');
  delivery.append(amount);
 }
 $('verified-order-details').textContent=[receipt.name,receipt.fulfillment,receipt.deliveryAddress?'Delivery address: '+receipt.deliveryAddress:'',receipt.pickupArea?'Preferred pickup area: '+receipt.pickupArea:'',receipt.date?'Requested date: '+receipt.date:''].filter(Boolean).join('\n');
 const copyText=makeReceiptText(receipt);
 const copy=(value,btn)=>navigator.clipboard?.writeText(value).then(()=>{btn.textContent='Copied!'}).catch(()=>{btn.textContent='Please copy manually'});
 $('verified-copy-reference').onclick=event=>copy(receipt.reference,event.currentTarget);
 $('verified-copy-summary').onclick=event=>copy(copyText,event.currentTarget);
 section.scrollIntoView({behavior:'smooth',block:'start'});
}
async function verifyRecordedOrder(reference,email){
 const response=await fetch('/.netlify/functions/verify-order',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({reference,email}),cache:'no-store'
 });
 let result={};try{result=await response.json()}catch(e){}
 if(!response.ok){return {verified:false,status:result.status||'unavailable'}}
 return {verified:result.verified===true,status:result.status||'pending'};
}
function setupNetlifyForms(){
 // Netlify strips data-netlify from deployed HTML: select by stable form names.
 document.querySelectorAll('form[name="cookie-order"], form[name="event-inquiry"], form[name="general-inquiry"]').forEach(form=>{
  const button=form.querySelector('button[type="submit"]'),feedback=form.querySelector('.submission-feedback');
  if(!button||!feedback)return;
  let sending=false,attemptedOrder=null;
  const isOrder=form.id==='order-form';
  const problem=$('order-verification-problem');
  const showProblem=(message)=>{
   if(!problem)return;
   problem.hidden=false;
   $('unverified-message').textContent=message;
   $('unverified-reference').textContent=attemptedOrder?.receipt.reference||'';
   $('unverified-order-summary').textContent=attemptedOrder?makeReceiptText(attemptedOrder.receipt):'';
   problem.scrollIntoView({behavior:'smooth',block:'start'});
  };
  if(isOrder&&problem){
   $('retry-order-verification').addEventListener('click',async()=>{
    if(!attemptedOrder)return;
    const retry=$('retry-order-verification');retry.disabled=true;retry.textContent='Checking…';
    try{
     const check=await verifyRecordedOrder(attemptedOrder.receipt.reference,attemptedOrder.receipt.email);
     if(check.verified){problem.hidden=true;renderVerifiedReceipt(attemptedOrder.receipt)}
     else showProblem(check.status==='not_configured'?'Online verification is not set up yet. Please call us so we can check your request.':'We still could not verify your request. It may be delayed; please call us before submitting another order.');
    }catch(error){showProblem('Verification is temporarily unavailable. Please call us before submitting another order.')}
    finally{retry.disabled=false;retry.textContent='Try Again — Check Order'}
   });
   $('copy-unverified-order').addEventListener('click',async event=>{
    if(!attemptedOrder)return;
    try{await navigator.clipboard.writeText(makeReceiptText(attemptedOrder.receipt));event.currentTarget.textContent='Copied!'}catch(e){event.currentTarget.textContent='Copy unavailable'}
   });
  }
  form.addEventListener('submit',async event=>{
   if(event.defaultPrevented)return;
   event.preventDefault();
   if(sending||!form.reportValidity())return;
   if(isOrder&&button.disabled)return;
   if(isOrder&&attemptedOrder){
    showProblem('This request was already sent for checking. Please use Try Again to verify it, or call us before resubmitting to avoid duplicate orders.');return;
   }
   try{
    if(isOrder){
     const ref=form.querySelector('[name="order_reference"]');
     ref.value=makeRequestReference();
     form.querySelector('[name="subject"]').value='Paper Nest Cookies — Order Request '+ref.value;
     // Send one relevant fulfillment field instead of registering mutually
     // exclusive pickup/delivery labels that show as blank in Netlify emails.
     const delivery=String(form.querySelector('[name="fulfillment_method"]:checked')?.value||'').startsWith('Delivery');
     const details=delivery
       ? 'Delivery address: '+$('delivery-address').value.trim()
       : ($('preferred-pickup-area').value.trim()?'Preferred pickup area: '+$('preferred-pickup-area').value.trim():'Pickup location to be arranged');
     const pickupNotes=$('pickup-notes')?.value.trim()||'';
     $('fulfillment-details').value=details+(pickupNotes?'\nPickup / delivery notes: '+pickupNotes:'');
     attemptedOrder={receipt:orderReceiptFromForm(form)};
    }
   }catch(error){feedback.hidden=false;feedback.className='submission-feedback submission-error';feedback.textContent='Could not prepare a secure order reference. Please call us to order.';return}
   sending=true;button.disabled=true;
   const original=button.textContent;button.textContent='Sending…';
   feedback.hidden=false;feedback.className='submission-feedback';feedback.textContent='Sending your request…';
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
   try{
    const data=new FormData(form);data.set('form-name',form.getAttribute('name'));
    if(isOrder){
     // Netlify's default email lists submitted fields. Avoid sending empty
     // pickup/delivery notes or redundant package/total details already in
     // the full order_summary. Keep 'subject' for the per-order email subject.
     ['package_choice','order_total'].forEach(name=>data.delete(name));
     for(const [name,value] of [...data.entries()]){
      if(typeof value==='string'&&!value.trim()&&name!=='bot-field')data.delete(name);
     }
    }
    const response=await fetch(isOrder?'/order.html':'/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data).toString(),signal:controller.signal});
    if(!response.ok)throw new Error('HTTP '+response.status);
    if(!isOrder){location.assign(form.getAttribute('action')||'/thanks.html');return}
    feedback.textContent='Checking that Netlify recorded your order…';
    let check={verified:false,status:'pending'};
    for(let i=0;i<7;i++){
     try{check=await verifyRecordedOrder(attemptedOrder.receipt.reference,attemptedOrder.receipt.email)}catch(e){check={verified:false,status:'unavailable'}}
     if(check.verified||check.status==='not_configured')break;
     if(i<6)await new Promise(resolve=>setTimeout(resolve,1800));
    }
    if(check.verified){feedback.hidden=true;problem.hidden=true;renderVerifiedReceipt(attemptedOrder.receipt)}
    else{
     feedback.hidden=true;
     showProblem(check.status==='not_configured'?'Online order verification is not configured yet. Please call us to check whether your request arrived.':'We could not confirm that Netlify recorded your order. Your details are preserved below. Please try checking again or call us.');
    }
   }catch(error){
    console.error('Paper Nest form submission uncertain:',error);
    if(isOrder){feedback.hidden=true;showProblem('The request could not be confirmed. It might have been received, so please check again or call us before submitting another order.')}
    else{feedback.classList.add('submission-error');feedback.textContent='Your request could not be sent. Please try again, or call us using the number on our Contact Us page.'}
   }finally{
    clearTimeout(timer);sending=false;
    if(!isOrder){button.disabled=false;button.textContent=original}
    else{button.textContent='Check Order Status';button.disabled=true}
   }
  });
 });
}


function setupGallery(gallery){
 const grid=$('gallery-grid');if(!grid)return;
 grid.replaceChildren();
 const photos=(Array.isArray(gallery)?gallery:[]).filter(entry=>entry&&typeof entry.image==='string'&&entry.image.startsWith('/assets/uploads/'));
 if(!photos.length){const empty=el('div','gallery-empty');empty.append(el('h3','','Photos coming soon!'),el('p','','We’re gathering our favorite cookie moments. Check back soon.'));grid.append(empty);return}
 const dialog=$('gallery-lightbox'),large=$('gallery-large'),caption=$('gallery-caption');let index=0;
 function show(i){index=(i+photos.length)%photos.length;const photo=photos[index];large.src=photo.image;large.alt=photo.caption||'Paper Nest Cookies gallery photo';caption.textContent=photo.caption||'';}
 photos.forEach((photo,i)=>{const tile=el('button','gallery-tile');tile.type='button';tile.setAttribute('aria-label','Enlarge photo '+(i+1)+(photo.caption?' — '+photo.caption:''));const pic=el('img');pic.src=photo.image;pic.alt=photo.caption||'Paper Nest Cookies photo';pic.loading='lazy';pic.onerror=()=>tile.remove();tile.append(pic);if(photo.caption)tile.append(el('span','',photo.caption));tile.addEventListener('click',()=>{show(i);if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')});grid.append(tile)});
 $('gallery-close').addEventListener('click',()=>dialog.close());$('gallery-prev').addEventListener('click',()=>show(index-1));$('gallery-next').addEventListener('click',()=>show(index+1));
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});dialog.addEventListener('keydown',event=>{if(event.key==='ArrowRight')show(index+1);else if(event.key==='ArrowLeft')show(index-1)});
}

async function start(){setupNavigation();if($('year'))$('year').textContent=new Date().getFullYear();const [site,cookies,events,pricing,gallery]=await Promise.all([getData('/data/site.json',{}),getData('/data/cookies.json',fallbackCookies),getData('/data/events.json',[]),getData('/data/pricing.json',fallbackPricing),getData('/data/gallery.json',[])]);loadSite(site);renderCookies(cookies);renderEvents(events);setupGallery(gallery);setupOrder(cookies,pricing,site);setupNetlifyForms()}
start();
