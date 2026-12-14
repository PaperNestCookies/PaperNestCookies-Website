'use strict';
const fallbackCookies = [{"name":"Chocolate Chip","description":"Butter and brown sugar set the stage, letting the chocolate chips star in this classic.","image":"","active":true},{"name":"Double Chocolate Fudge","description":"A decadent chocolate cookie packed with chocolate chips. A devilishly rich treat.","image":"","active":true},{"name":"Cookies & Cream","description":"Our heavy hitter. This cookie is jam packed with white chocolate chips and chocolate sandwich cookie pieces. This bad boy is dense and delicious.","image":"","active":true},{"name":"Snickerdoodle","description":"The cookie version of a cozy sweater. This tender cookie is rolled in cinnamon sugar for extra pizzazz.","image":"","active":true},{"name":"Apple Cinnamon","description":"A fluffy, cakey cookie sweetened with applesauce and kissed with cinnamon. This cookie is finished with a drizzle of vanilla glaze.","image":"","active":true},{"name":"Pumpkin Chocolate Chip","description":"There’s nothing “basic” about this pumpkin cookie. Warmly spiced and pillowy with a generous helping of chocolate chips.","image":"","active":true},{"name":"Peanut Butter","description":"A soft-centered peanut butter cookie, rolled in sugar. Rich, nutty, and unapologetically peanut buttery.","image":"","active":true}];
const fallbackPricing = {"minimum_per_flavor":5,"increment_per_flavor":5,"packages":[{"quantity":5,"price":20},{"quantity":10,"price":36},{"quantity":20,"price":70}]};
const $=id=>document.getElementById(id);
async function getData(path, fallback){try{const response=await fetch(path,{cache:'no-store'});if(!response.ok)throw Error('Unable to fetch content');return await response.json()}catch(e){console.warn('Could not load '+path,e);return fallback}}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function renderCookies(cookies){
 const grid=$('cookie-grid');if(!grid)return;grid.replaceChildren();
 const dialog=$('cookies-photo-lightbox');
 const openPhoto=(src,name)=>{if(!dialog)return;$('cookies-photo-large').src=src;$('cookies-photo-large').alt=name+' cookie photograph';$('cookies-photo-caption').textContent=name;if(typeof dialog.showModal==='function')dialog.showModal();};
 $('cookies-photo-close')?.addEventListener('click',()=>dialog.close());
 dialog?.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 cookies.filter(c=>c.active!==false).sort((a,b)=>{const rank={'Chocolate Chip':0,'Double Chocolate Fudge':1,'Snickerdoodle':2,'Peanut Butter':3};return (rank[a.name]??100)-(rank[b.name]??100)}).forEach(c=>{
  const card=el('article','cookie-card');const visual=el('div','cookie-visual');
  if(c.name==='Peanut Butter')visual.classList.add('cookie-visual-peanut-butter');
  if(c.name==='Double Chocolate Fudge')visual.classList.add('cookie-visual-double-chocolate');
  const pic=el('img',c.image?'':'cookie-placeholder');pic.src=c.image||'/assets/nest.webp';pic.alt=c.image?c.name+' cookie photograph':'';pic.loading='lazy';
  pic.onerror=()=>{pic.onerror=null;pic.src='/assets/nest.webp';pic.className='cookie-placeholder';pic.alt=''};
  if(c.image&&dialog){const button=el('button','cookie-visual-zoom');button.type='button';button.setAttribute('aria-label','Enlarge '+c.name+' cookie photo');button.append(pic);button.addEventListener('click',()=>openPhoto(c.image,c.name));visual.append(button)}
  else visual.append(pic);
  card.append(visual,el('h3','',c.name),el('p','',c.description));grid.append(card)
 });if(!grid.childElementCount)grid.append(el('p','','Cookie details coming soon.'))
}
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
 const destination=$('delivery-destination'),businessName=$('business-name');
 const promoMin=Number(site.business_promotion_minimum),promoRate=Number(site.business_promotion_unit_price);
 const promoEnabled=site.business_promotion_enabled===true&&Number.isSafeInteger(promoMin)&&promoMin>0&&Number.isFinite(promoRate)&&promoRate>0;
 const promoTitle=String(site.business_promotion_title||'Special Business Promotion').replace(/[\r\n]+/g,' ');
 const isBusiness=()=>isDelivery()&&destination.value==='business';
 function syncDestination(){const b=isBusiness();$('business-name-wrap').hidden=!b;businessName.disabled=!b;businessName.required=b;destination.disabled=!isDelivery();form.elements.namedItem('order_notes').placeholder=b?'Suite, department, reception desk, entrance, or other details (optional)':'Questions or details about your order (optional)';}
 destination.addEventListener('change',()=>{syncDestination();validateOrder()});
 function isDelivery(){return form.querySelector('[name="fulfillment_method"]:checked').value.startsWith('Delivery')}
 function updateFulfillment(){const delivery=isDelivery();deliveryDetails.hidden=!delivery;pickupArea.hidden=delivery;deliveryAddress.disabled=!delivery;deliveryAddress.required=delivery;pickupAreaInput.disabled=delivery;if(!delivery){deliveryAddress.value='';destination.value='home'}syncDestination();validateOrder()}
 form.querySelectorAll('[name="fulfillment_method"]').forEach(r=>r.addEventListener('change',updateFulfillment));
 $('delivery-offer').hidden=!freeDelivery; $('delivery-offer-title').textContent=site.delivery_promotion_message||'Limited-Time Free Delivery!'; $('delivery-intro-promo').hidden=!freeDelivery;
 const priceCards=$('price-cards');priceCards.replaceChildren();
 const baseUnitPrice=packs[0].price/packs[0].quantity;const maxPackage=packs.at(-1).quantity;
 packs.forEach(p=>{
  const card=el('div','price-card');
  const price=el('b','price-card-price');
  const original=Math.round(baseUnitPrice*p.quantity*100)/100;
  if(original>p.price){const previous=el('s','price-card-original',formatMoney(original));previous.setAttribute('aria-label','Regular price '+formatMoney(original));price.append(previous);}
  price.append(document.createTextNode(formatMoney(p.price)));
  card.append(el('strong','',String(p.quantity)),el('span','',p.quantity===1?'cookie':'cookies'),price);priceCards.append(card);
 });
 const quoteCard=el('div','price-card custom-quote-card');quoteCard.append(el('strong','', String(maxPackage)+'+'),el('span','','cookies'),el('b','quote-label','Request a Quote'));priceCards.append(quoteCard);
 const choices=$('package-options');choices.replaceChildren();
 packs.forEach((p,i)=>{const label=el('label','package-option'+(p.quantity===10?' package-great-value':''));const radio=el('input');radio.type='radio';radio.name='package_choice';radio.value=String(p.quantity);radio.checked=i===0;radio.addEventListener('change',()=>{selected=p;isQuote=false;quantities={};renderFlavorSelects();validateOrder()});const radioPrice=el('span','package-option-price');const original=Math.round(baseUnitPrice*p.quantity*100)/100;if(original>p.price)radioPrice.append(el('s','price-card-original',formatMoney(original)));radioPrice.append(document.createTextNode(formatMoney(p.price)));label.append(radio,el('strong','',`${p.quantity} cookies`),radioPrice);if(p.quantity===10)label.append(el('small','great-value-label','Great Value'));choices.append(label)});
 const customLabel=el('label','package-option');const quoteRadio=el('input');quoteRadio.type='radio';quoteRadio.name='package_choice';quoteRadio.value='custom';quoteRadio.addEventListener('change',()=>{isQuote=true;quantities={};renderFlavorSelects();validateOrder()});customLabel.append(quoteRadio,el('strong','',maxPackage+'+ cookies'),el('span','','Request a Quote'));choices.append(customLabel);
 // Package cards trigger the existing radio-change logic; no pricing code duplicated.
 [...priceCards.children].forEach((card,index)=>{
  const radio=index<packs.length?choices.querySelector(`input[value="${packs[index].quantity}"]`):quoteRadio;
  card.setAttribute('role','button');card.setAttribute('tabindex','0');
  card.setAttribute('aria-label','Choose '+(index<packs.length?packs[index].quantity+' cookies':'more than '+maxPackage+' cookies')+' and jump to package selection');
  const activate=()=>{radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));
   $('package-selection-heading').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  };
  card.addEventListener('click',activate);
  card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();activate()}});
 });
 const quoteQtyArea=el('div','quote-quantity-wrap');quoteQtyArea.id='quote-quantity-wrap';quoteQtyArea.hidden=true;
 const quoteQtyLabel=el('label','','Enter a quantity');quoteQtyLabel.htmlFor='quote-total-quantity';
 const quoteQty=el('input');quoteQty.type='number';quoteQty.inputMode='numeric';quoteQty.min=String(maxPackage+1);quoteQty.step='1';quoteQty.placeholder='e.g., 35';quoteQty.id='quote-total-quantity';quoteQty.addEventListener('input',validateOrder);
 quoteQtyLabel.append(quoteQty);const quoteHint=el('p','quote-quantity-hint','Enter a quantity greater than '+maxPackage+'.');quoteHint.id='quote-quantity-hint';quoteQtyArea.append(quoteQtyLabel,quoteHint);choices.insertAdjacentElement('afterend',quoteQtyArea);
 customToggle.addEventListener('change',()=>{customFields.hidden=!customToggle.checked; if(!customToggle.checked){customName.value='';customDescription.value='';customQuantity.value='';}validateOrder()});
 [customName,customDescription,customQuantity].forEach(input=>input.addEventListener('input',validateOrder));
 function showOrderPhoto(src,name){const dialog=$('order-photo-lightbox');if(!dialog)return;const large=$('order-photo-large');large.src=src;large.alt=name+' cookie';$('order-photo-caption').textContent=name;dialog.showModal?.();}
 $('order-photo-close')?.addEventListener('click',()=>$('order-photo-lightbox').close());
 $('order-photo-lightbox')?.addEventListener('click',e=>{if(e.target.id==='order-photo-lightbox')e.target.close()});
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
   control.id=id;control.setAttribute('aria-label',c.name+' quantity');if(c.order_image){const photoButton=el('button','flavor-photo-button');photoButton.type='button';photoButton.setAttribute('aria-label','Enlarge '+c.name+' cookie photo');const thumb=el('img','flavor-thumb');thumb.src=c.order_image;thumb.alt='';thumb.loading='lazy';thumb.onerror=()=>photoButton.remove();photoButton.append(thumb);photoButton.addEventListener('click',()=>showOrderPhoto(c.order_image,c.name));row.append(photoButton);}row.append(label,control);list.append(row);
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
  const targetValid=isQuote?Number.isSafeInteger(safeTarget)&&safeTarget>maxPackage:true;
  const standardValid=nums.every(x=>x.qty===0||(x.qty>=minimum&&x.qty%increment===0));
  const valid=targetValid&&allValid&&validCustom&&total===safeTarget&&(isQuote||standardValid);
  $('order-summary-label').textContent=total+' of '+(targetValid?String(target):isQuote?'custom':'')+' cookies';
  const delivery=isDelivery();$('payment-explanation').textContent='No payment is collected when you submit your order request. You can pay by cash or card at the time of '+(delivery?'delivery':'pickup')+'. If you prefer to pay ahead, we can email you a secure payment link through Square.';const business=isBusiness(),qualified=promoEnabled&&business&&targetValid&&target>=promoMin;
  const price=calculatePricing(target,baseUnitPrice,selected.price,isQuote,qualified,promoRate,delivery,deliveryFee,freeDelivery,promoTitle);
  const promo=$('business-promo');promo.hidden=!(promoEnabled&&business);promo.classList.toggle('promo-qualified',qualified);
  $('business-promo-title').textContent=promoTitle;
  const message=qualified?(site.business_promotion_eligible_message||'Your order qualifies for special business pricing of {rate} per cookie! This is our lowest available price per cookie.'):(site.business_promotion_ineligible_message||'Orders of {minimum} or more cookies delivered to a business qualify for special pricing of {rate} per cookie.');
  $('business-promo-message').textContent=String(message).replaceAll('{rate}',money2(promoRate)).replaceAll('{minimum}',String(promoMin));
  if(qualified&&price.businessDiscount===0&&!isQuote)$('business-promo-message').textContent='Your order already has pricing equal to or better than this promotion.';
  const upgrade=packs.find(p=>p.quantity>=promoMin),up=$('business-upgrade');up.hidden=!(promoEnabled&&business&&!qualified&&!isQuote&&upgrade&&upgrade.quantity>target);up.textContent=upgrade?'Upgrade to '+upgrade.quantity+' Cookies':'';
  up.onclick=()=>{if(!upgrade||isQuote)return;selected=upgrade;choices.querySelector(`input[value="${upgrade.quantity}"]`).checked=true;renderFlavorSelects();validateOrder();$('package-selection-heading').scrollIntoView({behavior:'smooth',block:'start'});};
  $('order-total-label').textContent=price.total===null?'Quote to follow':money2(price.total/100);
  $('order-total').value=price.total===null?'Quote to be confirmed':money2(price.total/100);
  $('price-detail').replaceChildren(...price.rows.map(([label,amount,discount])=>{const row=el('div','price-detail-row'+(discount?' price-discount':''));row.append(el('span','',label),el('span','',amount===null?'Quote to be confirmed':(discount?'−':'')+money2(amount/100)));return row;}));
  $('order-savings').hidden=price.total===null||price.savings<=0;$('order-savings').textContent='You’re saving '+money2(price.savings/100)+' on this order!';
  hiddenRequestType.value=isQuote?'Custom quote request':'Standard cookie order';
  const parts=nums.filter(x=>x.qty>0).map(x=>x.name+': '+x.qty);
  if(customSelected&&customName.value.trim()&&Number.isInteger(customQty)&&customQty>0)parts.push('Custom flavor ('+customName.value.trim()+'): '+customQty);
  const desc=(isQuote?'Custom quote request':'Standard order')+' ('+(targetValid?target:'?')+' cookies)\n'+parts.join('\n')+(customSelected?'\nCustom idea: '+customDescription.value.trim():'')+'\n'+price.rows.map(([label,amount,discount])=>label+': '+(amount===null?'Quote to be confirmed':(discount?'−':'')+money2(amount/100))).join('\n')+'\nEstimated total: '+$('order-total').value+(price.total!==null&&price.savings>0?'\nTotal savings: '+money2(price.savings/100):'');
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
  const errors=[];if(!valid)errors.push(reason);
  if(business&&!businessName.value.trim())errors.push('Enter the business name.');
  if(delivery&&!deliveryAddress.value.trim())errors.push('Enter the delivery address.');
  for(const [name,message] of [['customer_name','Enter your name.'],['customer_email','Enter a valid email address.'],['customer_phone','Enter your phone number.']]){const field=form.elements.namedItem(name);if(!field.value.trim()||!field.validity.valid)errors.push(message);}
  if(!requestedDateIsValid())errors.push('Choose a pickup or delivery date at least 2 days from today.');
  $('submit-errors').replaceChildren(...errors.map(message=>el('li','',message)));$('submit-errors').hidden=!errors.length;
  $('order-submit').disabled=errors.length>0||form.dataset.submissionLocked==='true';
  $('order-submit').textContent=isQuote?'Request a Quote':'Submit Order Request';
  form.setAttribute('action',isQuote?'/thanks.html?type=quote':'/thanks.html?type=order');
  return errors.length===0;
 }
 form.addEventListener('submit',event=>{
  if(!validateOrder()){event.preventDefault();const notice=$('selection-feedback');notice.setAttribute('tabindex','-1');notice.focus();return}
  if(!validateRequestedDate()){event.preventDefault();return}
 });
 setupRequestedDate();form.addEventListener('input',validateOrder);form.addEventListener('change',validateOrder);
 renderFlavorSelects();updateFulfillment();
}
function money2(n){return '$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
function calculatePricing(q,base,pack,quote,eligible,rate,delivery,fee,free,title){
 const cents=n=>Math.round(n*100),known=!quote||eligible,original=known?cents(q*base):null,regular=quote?original:cents(pack),pd=quote?0:Math.max(0,original-regular),bd=eligible?Math.max(0,regular-cents(q*rate)):0,df=delivery?cents(fee):0,dd=free?df:0;
 const rows=[['Cookie Subtotal',known?Math.max(original,regular):null,false]];if(bd)rows.push([title,pd+bd,true]);else if(pd)rows.push([q+'-Cookie Package Discount',pd,true]);if(delivery){rows.push(['Delivery',df,false]);if(dd)rows.push(['Free Delivery Promotion',dd,true]);}
 return {rows,total:known?regular-bd+df-dd:null,savings:pd+bd+dd,businessDiscount:bd};
}
function formatMoney(n){return '$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:Number(n)%1?2:0,maximumFractionDigits:2})}
function localISODate(){const now=new Date();const yyyy=now.getFullYear(),mm=String(now.getMonth()+1).padStart(2,'0'),dd=String(now.getDate()).padStart(2,'0');return `${yyyy}-${mm}-${dd}`}
// Local calendar-day minimum: today's date plus two days (independent of UTC and DST changes).
function minimumOrderDate(){const day=new Date();day.setHours(12,0,0,0);day.setDate(day.getDate()+2);return `${day.getFullYear()}-${String(day.getMonth()+1).padStart(2,'0')}-${String(day.getDate()).padStart(2,'0')}`}
// Site-controlled calendar: disabled dates work consistently across browsers.
function setupRequestedDate(){
 const field=$('pickup-date'),trigger=$('order-date-trigger'),panel=$('order-date-calendar'),error=$('order-date-error');
 field.min=minimumOrderDate();field.type='hidden';trigger.hidden=false;
 let month=new Date(minimumOrderDate()+'T12:00:00');month.setDate(1);
 const pretty=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
 function close(){panel.hidden=true;trigger.setAttribute('aria-expanded','false')}
 function sync(){trigger.textContent=field.value?pretty(field.value):'Choose a date';if(field.value>=minimumOrderDate()){error.hidden=true;trigger.removeAttribute('aria-invalid')}}
 function render(){
  const min=minimumOrderDate();panel.replaceChildren();
  const nav=el('div','order-calendar-nav'),prev=el('button','','‹'),next=el('button','','›');
  prev.type=next.type='button';prev.setAttribute('aria-label','Previous month');next.setAttribute('aria-label','Next month');
  prev.disabled=localDateString(month).slice(0,7)<=min.slice(0,7);
  const move=n=>{month.setMonth(month.getMonth()+n);render();(panel.querySelector(n===1?'[aria-label="Next month"]':'[aria-label="Previous month"]:not(:disabled)')||panel.querySelector('[aria-label="Next month"]')).focus()};
  prev.onclick=()=>move(-1);next.onclick=()=>move(1);
  nav.append(prev,el('strong','',month.toLocaleDateString('en-US',{month:'long',year:'numeric'})),next);panel.append(nav);
  const grid=el('div','order-calendar-grid');
  for(const day of ['Su','Mo','Tu','We','Th','Fr','Sa'])grid.append(el('span','',day));
  for(let i=0;i<month.getDay();i++)grid.append(el('span'));
  const last=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  for(let i=1;i<=last;i++){
   const value=localDateString(new Date(month.getFullYear(),month.getMonth(),i,12)),day=el('button','',String(i));day.type='button';day.disabled=value<min;day.dataset.date=value;day.setAttribute('aria-label',pretty(value));day.setAttribute('aria-pressed',String(value===field.value));
   day.onclick=()=>{if(value<minimumOrderDate()){render();return}field.value=value;field.dispatchEvent(new Event('change',{bubbles:true}));close();trigger.focus()};grid.append(day);
  }
  panel.append(grid);
 }
 trigger.addEventListener('click',()=>{if(!panel.hidden){close();return}const start=field.value>=minimumOrderDate()?field.value:minimumOrderDate();month=new Date(start+'T12:00:00');month.setDate(1);render();panel.hidden=false;trigger.setAttribute('aria-expanded','true')});
 field.addEventListener('change',sync);
 document.addEventListener('click',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!trigger.contains(e.target))close()});
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){close();trigger.focus()}});
 sync();
}
function requestedDateIsValid(){const v=$('pickup-date').value;if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v<minimumOrderDate())return false;const d=new Date(v+'T12:00:00');return !isNaN(d)&&localDateString(d)===v;}
function validateRequestedDate(){
 const field=$('pickup-date'),trigger=$('order-date-trigger'),error=$('order-date-error');
 const value=field.value,min=minimumOrderDate();
 if(/^\d{4}-\d{2}-\d{2}$/.test(value)&&value>=min){const d=new Date(value+'T12:00:00');if(!isNaN(d)&&localDateString(d)===value)return true}
 error.hidden=false;trigger.setAttribute('aria-invalid','true');trigger.focus();return false;
}
function localDateString(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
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
 const deliveryText='';
 const readableSummary=lines.filter(line=>!line.startsWith('Estimated total: ')).join('\n');
 return {reference:String(values.get('order_reference')||''),email:String(values.get('customer_email')||''),name:String(values.get('customer_name')||''),phone:String(values.get('customer_phone')||''),summary:readableSummary,total:String($('order-total')?.value||''),deliveryText,fulfillment:String(values.get('fulfillment_method')||''),pickupArea:String($('preferred-pickup-area')?.value||''),deliveryAddress:String($('delivery-address')?.value||''),businessName:!$('business-name').disabled?$('business-name').value.trim():'',date:String(values.get('requested_pickup_date')||''),preferredTime:String($('preferred-time')?.value||'').trim(),orderNotes:String(values.get('order_notes')||'')};
}
function makeReceiptText(receipt){
 const details=[receipt.name,receipt.fulfillment,receipt.businessName?'Business name: '+receipt.businessName:'',receipt.deliveryAddress?'Delivery address: '+receipt.deliveryAddress:'',receipt.pickupArea?'Preferred pickup area: '+receipt.pickupArea:'',receipt.date?'Requested date: '+receipt.date:'',receipt.preferredTime?'Preferred time: '+receipt.preferredTime:''].filter(Boolean).join('\n');
 return 'Paper Nest Cookies — '+receipt.reference+'\n'+receipt.summary+'\n'+(receipt.deliveryText?receipt.deliveryText+'\n':'')+'Estimated total: '+receipt.total+'\n'+details+'\nOrder not yet confirmed; no payment collected.';
}
function renderVerifiedReceipt(receipt){
 const section=$('verified-order-receipt');
 if(!section)return;
 $('order-form').hidden=true;
 section.hidden=false;
 $('verified-order-reference').textContent=receipt.reference;
 $('verified-order-summary').replaceChildren(...receipt.summary.split('\n').map(line=>el('span',/: −\$/.test(line)||line.startsWith('Total savings:')?'receipt-price-discount':'',line)));
 $('verified-order-total').textContent=receipt.total;
 const delivery=$('verified-order-delivery');delivery.replaceChildren();delivery.hidden=!receipt.deliveryText;
 if(receipt.deliveryText){
  delivery.append(el('span','','Delivery'));
  const amount=el('span');
  if(receipt.deliveryText.includes('waived')){amount.append(el('s','',receipt.deliveryText.replace('Delivery: ','').split(' waived')[0]),el('strong','','FREE'));}
  else amount.textContent=receipt.deliveryText.replace('Delivery: ','');
  delivery.append(amount);
 }
 $('verified-order-details').textContent=[receipt.name,receipt.fulfillment,receipt.businessName?'Business name: '+receipt.businessName:'',receipt.deliveryAddress?'Delivery address: '+receipt.deliveryAddress:'',receipt.pickupArea?'Preferred pickup area: '+receipt.pickupArea:'',receipt.date?'Requested date: '+receipt.date:'',receipt.preferredTime?'Preferred time: '+receipt.preferredTime:''].filter(Boolean).join('\n');
 const copyText=makeReceiptText(receipt);
 const copy=(value,btn)=>navigator.clipboard?.writeText(value).then(()=>{btn.textContent='Copied!'}).catch(()=>{btn.textContent='Please copy manually'});
 
 $('verified-copy-summary').onclick=event=>copy(copyText,event.currentTarget);
 const change=$('receipt-text-change');if(change)change.href='sms:+15416003170?body='+encodeURIComponent('Hi Paper Nest Cookies! I would like to make a change to my order # '+receipt.reference+'.');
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
function updateOrderFulfillmentDetails(form){
 const delivery=String(form.querySelector('[name="fulfillment_method"]:checked')?.value||'').startsWith('Delivery');
 const details=delivery
  ? 'Delivery destination: '+($('delivery-destination').value==='business'?'Business':'Home')+($('delivery-destination').value==='business'?'\nBusiness name: '+$('business-name').value.trim():'')+'\nDelivery address: '+($('delivery-address')?.value||'').trim()
  : (($('preferred-pickup-area')?.value||'').trim()?'Preferred pickup area: '+$('preferred-pickup-area').value.trim():'Pickup location to be arranged');
 const preferredTime=($('preferred-time')?.value||'').trim();
 $('fulfillment-details').value=details+(preferredTime?'\nPreferred time: '+preferredTime:'');
}
function updateEmailOrderBackup(form){
 updateOrderFulfillmentDetails(form);
 const fd=new FormData(form);
 const details=String(fd.get('fulfillment_details')||'');
 const lines=[
  'Hello Paper Nest Cookies,','',"I'd like to request the following cookies:",'',
  'Customer Name: '+String(fd.get('customer_name')||''),
  'Customer Email: '+String(fd.get('customer_email')||''),
  'Customer Phone: '+String(fd.get('customer_phone')||''),
  'Requested Date: '+String(fd.get('requested_pickup_date')||''),
  'Preferred Time: '+(($('preferred-time')?.value||'').trim()||'Flexible / not specified'),
  'Fulfillment: '+String(fd.get('fulfillment_method')||''),
  details.split('\n').filter(line=>!line.startsWith('Preferred time: ')).join('\n'),
  '', 'Order Summary:',spacedPricing(String(fd.get('order_summary')||'')), '',
  'Order Notes: '+String(fd.get('order_notes')||''),
  '', 'Please contact me to confirm availability and the order.', '', 'No payment has been collected.'
 ];
 const link=$('email-order-backup');if(link)link.href='mailto:orders@papernestcookies.com?subject='+encodeURIComponent('Paper Nest Cookies — Order Request')+'&body='+encodeURIComponent(lines.join('\n'));
}
function spacedPricing(summary){return summary.replace(/\n(?=Cookie Subtotal:)/,'\n\n');}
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
function incomingOrderSubject(receipt){
 const clean=value=>String(value||'').replace(/[\r\n\t]+/g,' ').replace(/\s+/g,' ').trim();
 const summary=String(receipt.summary||'');
 const count=summary.match(/\((\d+) cookies\)/)?.[1];
 const type=summary.startsWith('Custom quote request')?'Quote Request':'New Order';
 const method=String(receipt.fulfillment||'').startsWith('Delivery')?'Delivery':'Pickup';
 return [type,clean(receipt.name),count?count+' Cookies':'Cookie quantity pending',method,clean(receipt.reference)].join(' — ');
}
function calendarOrderLink(receipt){
 const method=receipt.fulfillment.startsWith('Delivery')?'Delivery':'Pickup';const count=receipt.summary.match(/\((\d+) cookies\)/)?.[1];
 const title='🍪 '+method+' — '+receipt.name+(count?' — '+count+' Cookies':'');
 const notes=[...receiptFlavorLines(receipt),'',count?'Total Cookies: '+count:'','Total Due: '+receipt.total,'','Order #: '+receipt.reference,receipt.businessName?'Business: '+receipt.businessName:'','Customer: '+receipt.name,'Phone: '+receipt.phone,'Email: '+receipt.email,receipt.pickupArea?'Preferred pickup area: '+receipt.pickupArea:'',receipt.preferredTime?'Preferred time: '+receipt.preferredTime:'',receipt.orderNotes?'Delivery / order instructions: '+receipt.orderNotes:'',...receipt.summary.split('\n').filter(x=>x.startsWith('Custom idea:'))].filter((x,i,a)=>x|| (i>0&&a[i-1])).join('\n').trim();
 const payload={title,date:receipt.date,method,location:method==='Delivery'?[receipt.businessName,receipt.deliveryAddress].filter(Boolean).join(', '):'',notes};
 return new URL('/order-calendar.html',location.origin).href+'#'+encodeURIComponent(JSON.stringify(payload));
}
function setupNetlifyForms(){
 // Netlify strips data-netlify from deployed HTML: select by stable form names.
 document.querySelectorAll('form[name="cookie-order"], form[name="event-inquiry"], form[name="general-inquiry"]').forEach(form=>{
  const button=form.querySelector('button[type="submit"]'),feedback=form.querySelector('.submission-feedback');
  if(!button||!feedback)return;
  let sending=false,attemptedOrder=null;
  const isOrder=form.id==='order-form';
  const problem=$('order-verification-problem');
  const showProblem=()=>{
   if(isOrder)updateEmailOrderBackup(form);
   if(!problem)return;
   problem.hidden=false;
   problem.scrollIntoView({behavior:'smooth',block:'start'});
  };
  form.addEventListener('submit',async event=>{
   if(event.defaultPrevented)return;
   event.preventDefault();
   if(sending||!form.reportValidity())return;
   if(isOrder&&(button.disabled||!validateRequestedDate()))return;
   if(isOrder&&attemptedOrder){
    showProblem();return;
   }
   try{
    if(isOrder){
     const ref=form.querySelector('[name="order_reference"]');
     ref.value=makeRequestReference();
     // Send one relevant fulfillment field instead of registering mutually
     // exclusive pickup/delivery labels that show as blank in Netlify emails.
     updateOrderFulfillmentDetails(form);
     attemptedOrder={receipt:orderReceiptFromForm(form)};
     form.querySelector('[name="subject"]').value=incomingOrderSubject(attemptedOrder.receipt);
     // Internal actions are optional; a link-generation failure must not block an order.
     try{form.elements.namedItem('email_customer').value=customerEmailLink(attemptedOrder.receipt);form.elements.namedItem('email_customer_gmail').value=customerEmailLink(attemptedOrder.receipt,'gmail');form.elements.namedItem('add_to_apple_calendar').value=calendarOrderLink(attemptedOrder.receipt);}catch(e){console.warn('Could not prepare internal order actions');}
    }
   }catch(error){feedback.hidden=false;feedback.className='submission-feedback submission-error';feedback.textContent='Could not prepare a secure order reference. Please call us to order.';return}
   sending=true;if(isOrder)form.dataset.submissionLocked='true';button.disabled=true;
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
     // Submit in preferred email order; Netlify notification rendering is provider-controlled.
     const preferred=['form-name','bot-field','customer_name','customer_email','customer_phone','requested_pickup_date','fulfillment_details','order_summary','order_notes','request_type','order_reference','subject','email_customer_gmail','email_customer','add_to_apple_calendar'];
     const ordered=new FormData();
     for(const name of preferred){if(data.has(name))ordered.set(name,data.get(name));}
     for(const [name,value] of data.entries()){if(!ordered.has(name))ordered.append(name,value);}
     for(const name of [...data.keys()])data.delete(name);
     for(const [name,value] of ordered.entries())data.append(name,value);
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
     showProblem();
    }
   }catch(error){
    console.error('Paper Nest form submission uncertain:',error);
    if(isOrder){feedback.hidden=true;showProblem()}
    else{feedback.classList.add('submission-error');feedback.textContent='Your request could not be sent. Please try again, or call us using the number on our Contact Us page.'}
   }finally{
    clearTimeout(timer);sending=false;
    if(!isOrder){button.disabled=false;button.textContent=original}
    else{button.textContent=original;button.disabled=true}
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


async function start(){setupNavigation();if($('year'))$('year').textContent=new Date().getFullYear();const [site,cookies,events,pricing,gallery]=await Promise.all([getData('/data/site.json',{}),getData('/data/cookies.json',fallbackCookies),getData('/data/events.json',[]),getData('/data/pricing.json',fallbackPricing),getData('/data/gallery.json',[])]);orderContactSite=site;loadSite(site);renderCookies(cookies);renderEvents(events);setupGallery(gallery);setupOrder(cookies,pricing,site);setupNetlifyForms()}
start();
