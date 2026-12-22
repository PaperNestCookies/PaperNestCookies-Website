'use strict';
// Production release: real order and inquiry submissions enabled; test paths remain inert.
const TEST_BUILD=false;
const fallbackCookies = [{"name": "Chocolate Chip", "description": "Butter and brown sugar set the stage, letting the chocolate chips star in this classic.", "image": "/assets/uploads/chocolate-chip-2026.webp", "active": true, "order_image": "/assets/uploads/chocolate-chip-2026.webp", "photos": []}, {"name": "Double Chocolate Fudge", "description": "A decadent chocolate cookie packed with chocolate chips. A devilishly rich treat.", "image": "/assets/uploads/double-chocolate-2026.webp", "active": true, "order_image": "/assets/uploads/double-chocolate-2026.webp", "photos": []}, {"name": "Cookies & Cream", "description": "Our heavy hitter. This cookie is jam packed with white chocolate chips and chocolate sandwich cookie pieces. This bad boy is dense and delicious.", "image": "/assets/uploads/cookies-cream-2026.jpg", "active": true, "order_image": "/assets/uploads/cookies-cream-2026.jpg", "photos": []}, {"name": "Snickerdoodle", "description": "The cookie version of a cozy sweater. This tender cookie is rolled in cinnamon sugar for extra pizzazz.", "image": "/assets/uploads/snickerdoodle-2026.webp", "active": true, "order_image": "/assets/uploads/snickerdoodle-2026.webp", "photos": []}, {"name": "Apple Cinnamon", "description": "A fluffy, cakey cookie sweetened with applesauce and kissed with cinnamon. This cookie is finished with a drizzle of vanilla glaze.", "image": "", "active": true, "order_image": "", "photos": []}, {"name": "Pumpkin Chocolate Chip", "description": "There’s nothing “basic” about this pumpkin cookie. Warmly spiced and pillowy with a generous helping of chocolate chips.", "image": "/assets/uploads/pumpkin-chocolate-chip-2026.jpg", "active": true, "order_image": "/assets/uploads/pumpkin-chocolate-chip-2026.jpg", "photos": []}, {"name": "Peanut Butter", "description": "A soft-centered peanut butter cookie, rolled in sugar. Rich, nutty, and unapologetically peanut buttery.", "image": "/assets/uploads/peanut-butter-2026.webp", "active": true, "order_image": "/assets/uploads/peanut-butter-2026.webp", "photos": []}];
const fallbackPricing = {"minimum_per_flavor":5,"increment_per_flavor":5,"packages":[{"quantity":5,"price":20},{"quantity":10,"price":36},{"quantity":20,"price":70},{"quantity":40,"price":136}],"large_order_threshold":50};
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
function loadSite(site){const set=(id,value)=>{if(value&&$(id))$(id).textContent=value};set('announcement',site.announcement);set('hero-intro',site.hero_intro);set('home-support',site.home_support);set('cookies-intro',site.cookies_intro);set('events-intro',site.events_intro);if(site.hello_email&&$('hello-link')){const a=$('hello-link');a.textContent=site.hello_email;a.href='mailto:'+site.hello_email}if(site.phone_display&&site.phone_href&&$('phone-link')){const a=$('phone-link');a.textContent=site.phone_display;a.href='tel:'+site.phone_href}}
function giftPrice(site){const n=Number(site.gift_fee);return Number.isFinite(n)?Math.round(Math.max(0,n)*100)/100:0;}
function giftCostText(site){const fee=giftPrice(site);return fee?'Our regular cookie prices apply, plus '+money2(fee)+' for gift packaging and a personalized greeting card.':'Our regular cookie prices apply, with complimentary gift packaging and a personalized greeting card.';}
function loadGiftContent(site,faqs){
 document.querySelectorAll('[data-social]').forEach(a=>{const url=site[a.dataset.social];if(typeof url==='string'&&/^https:\/\//.test(url))a.href=url;});
 document.querySelectorAll('[data-gift-cost]').forEach(e=>e.textContent=e.id==='gift-order-hint'?(giftPrice(site)?'Gift packaging and a personalized card: '+money2(giftPrice(site))+'.':'Complimentary gift packaging and a personalized greeting card are included.'):giftCostText(site));
 document.querySelectorAll('[data-gift-presentation]').forEach(e=>{if(giftPrice(site))e.textContent=e.textContent.replace('complimentary personalized','personalized');});
 const list=$('faq-list');if(!list||!Array.isArray(faqs)||!faqs.length)return;
 const groups=new Map();for(const item of faqs){if(!item.question||!item.answer)continue;const category=item.category||'Frequently asked questions';if(!groups.has(category))groups.set(category,[]);groups.get(category).push(item);}
 if(!groups.size)return;list.replaceChildren();
 for(const [category,items] of groups){const section=el('section','faq-group');section.append(el('h2','',category));for(const item of items){const detail=el('details');detail.append(el('summary','',item.question));const answer=el('div');const text=item.gift_cost&&giftPrice(site)?giftCostText(site)+' Simply select the gift option when placing your order.':item.answer;for(const paragraph of text.split(/\n\s*\n/)){const p=el('p','');if(item.question==='How far in advance should I order?'&&paragraph.includes('Email orders@papernestcookies.com or call or text us at (541) 600-3170')){const [before,after]=paragraph.split('Email orders@papernestcookies.com or call or text us at (541) 600-3170');p.append(document.createTextNode(before+'Email '));for(const [label,href,separator] of [['orders@papernestcookies.com','mailto:orders@papernestcookies.com',' or '],['call','tel:+15416003170',' or '],['text','sms:+15416003170',' us at ']]){const a=el('a','',label);a.href=href;p.append(a,document.createTextNode(separator));}p.append(el('span','contact-number','(541) 600-3170'),document.createTextNode(after));}else p.textContent=paragraph;answer.append(p);}detail.append(answer);section.append(detail);}list.append(section);}
}
function setupOrder(cookies,pricing,site){
 const form=$('order-form');if(!form)return;
 const available=cookies.filter(c=>c.active!==false).sort((a,b)=>Number(a.name==='Apple Cinnamon')-Number(b.name==='Apple Cinnamon'));
 const packs=(Array.isArray(pricing.packages)?pricing.packages:[]).filter(p=>Number.isSafeInteger(Number(p.quantity))&&Number(p.quantity)>0&&Number.isFinite(Number(p.price))&&Number(p.price)>=0).map(p=>({quantity:Number(p.quantity),price:Number(p.price)})).sort((a,b)=>a.quantity-b.quantity);
 if(!packs.length){$('selection-feedback').textContent='Ordering is temporarily unavailable. Please contact us directly.';return}
 const minimum=Math.max(1,Number(pricing.minimum_per_flavor)||5);
 const increment=Math.max(1,Number(pricing.increment_per_flavor)||5);
 let selected=packs.find(p=>p.quantity===10)||packs[0], isQuote=false, isOther=false, quantities={};
 const customPanel=$('custom-flavor-panel'),customToggle=$('custom-flavor-enabled'),customFields=$('custom-flavor-fields');
 const customName=$('custom-flavor-name'),customDescription=$('custom-flavor-description'),customQuantity=$('custom-flavor-quantity');
 const hiddenRequestType=form.querySelector('[name="request_type"]');
 const deliveryDetails=$('delivery-details'),deliveryAddress=$('delivery-address'),pickupArea=$('pickup-area-details'),pickupAreaInput=$('preferred-pickup-area');
 const deliveryFee=Math.max(0,Number(site.delivery_fee)||0),freeDelivery=site.free_delivery_promotion===true;
 const destination=$('delivery-destination'),businessName=$('business-name');
 const giftFields=$('gift-fields'),giftFee=giftPrice(site),billing=$('billing-address');let manualBilling='';
 const isGift=()=>form.querySelector('[name="gift_order"]:checked')?.value==='Yes';
 function syncBilling(){
 const gift=isGift(),business=isBusiness(),needed=gift||business,same=$('billing-same');
 $('billing-wrap').hidden=!needed;billing.disabled=!needed;billing.required=needed;
 $('billing-hint').textContent=gift?'Please enter the address of the person paying for this gift, not the recipient’s delivery address.':'Please enter the address of the person or business paying for this order. This is not the delivery address.';
 $('billing-same-wrap').hidden=!business;if(!business)same.checked=false;
 const useSame=business&&same.checked;if(useSame&&!billing.readOnly)manualBilling=billing.value;if(!useSame&&billing.readOnly)billing.value=manualBilling;billing.readOnly=useSame;if(useSame)billing.value=deliveryAddress.value;
 }
 function syncGift(){const gift=isGift();giftFields.hidden=!gift;giftFields.disabled=!gift;$('personal-fields').hidden=!gift;$('personal-fields').disabled=!gift;$('recipient-name').required=gift;$('gift-order-hint').hidden=!gift;
 $('your-info-heading').hidden=!gift;$('final-details-heading').hidden=!gift;
 const fulfill=$('fulfillment-block'),timing=$('timing-info');
 // Only move nodes when necessary, preserving the actual input values.
 const target=gift?$('gift-fulfillment-slot'):$('fulfillment-slot');
 if(fulfill.parentElement!==target)target.append(fulfill);
 const timingTarget=gift?$('gift-fulfillment-slot'):$('timing-slot');
 if(timing.parentElement!==timingTarget)timingTarget.append(timing);
 $('delivery-address-hint').textContent=gift?'Please enter the local address where you would like the gift delivered. Include apartment or unit, in Eugene or Springfield.':'Please provide your complete street address, including apartment or unit, in Eugene or Springfield.';
 syncBilling();
 }
 form.querySelectorAll('[name="gift_order"]').forEach(input=>input.addEventListener('change',()=>{syncGift();validateOrder();}));
 $('billing-same').addEventListener('change',()=>{syncBilling();validateOrder()});
 deliveryAddress.addEventListener('input',()=>{syncBilling();validateOrder()});
 if(new URLSearchParams(location.search).get('gift')==='1'){form.querySelector('[name="gift_order"][value="Yes"]').checked=true;form.querySelector('[name="fulfillment_method"][value^="Delivery"]').checked=true;}
 const promoMin=Number(site.business_promotion_minimum),promoRate=Number(site.business_promotion_unit_price);
 const promoEnabled=site.business_promotion_enabled===true&&Number.isSafeInteger(promoMin)&&promoMin>0&&Number.isFinite(promoRate)&&promoRate>0;
 const promoTitle=String(site.business_promotion_title||'Special Business Promotion').replace(/[\r\n]+/g,' ');
 const isBusiness=()=>isDelivery()&&destination.value==='business';
 function syncDestination(){const b=isBusiness();$('business-name-wrap').hidden=!b;businessName.disabled=!b;businessName.required=b;destination.disabled=!isDelivery();form.elements.namedItem('order_notes').placeholder=b?'Suite, department, reception desk, entrance, or other details (optional)':'Questions or details about your order (optional)';}
 destination.addEventListener('change',()=>{syncDestination();syncBilling();validateOrder()});
 function isDelivery(){return form.querySelector('[name="fulfillment_method"]:checked').value.startsWith('Delivery')}
 function updateFulfillment(){const delivery=isDelivery();deliveryDetails.hidden=!delivery;pickupArea.hidden=delivery;deliveryAddress.disabled=!delivery;deliveryAddress.required=delivery;pickupAreaInput.disabled=delivery;if(!delivery){deliveryAddress.value='';destination.value='home'}syncDestination();syncGift();validateOrder()}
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
  card.append(el('strong','',String(p.quantity)),el('span','',p.quantity===1?'cookie':'cookies'),price,el('span','price-card-unit',money2(p.price/p.quantity)+' per cookie'));priceCards.append(card);
 });

 const choices=$('package-options');choices.replaceChildren();
 packs.forEach((p,i)=>{const label=el('label','package-option');const radio=el('input');radio.type='radio';radio.name='package_choice';radio.value=String(p.quantity);radio.checked=p===selected;radio.addEventListener('change',()=>{selected=p;isQuote=false;isOther=false;quantities=Object.fromEntries(Object.entries(quantities).map(([k,v])=>[k,Math.min(100,Math.floor(Number(v)/increment)*increment)]));renderFlavorSelects();validateOrder()});const radioPrice=el('span','package-option-price');const original=Math.round(baseUnitPrice*p.quantity*100)/100;if(original>p.price)radioPrice.append(el('s','price-card-original',formatMoney(original)));radioPrice.append(document.createTextNode(formatMoney(p.price)));label.append(radio,el('strong','',`${p.quantity} cookies`),radioPrice);if(p.quantity===10)label.append(el('small','great-value-label','Great Value'));choices.append(label)});
 const otherLabel=el('label','package-option other-package'),otherRadio=el('input');otherRadio.type='radio';otherRadio.name='package_choice';otherRadio.value='other';
 otherRadio.addEventListener('change',()=>{isOther=true;isQuote=false;quantities=Object.fromEntries(Object.entries(quantities).map(([k,v])=>[k,Math.min(100,Math.floor(Number(v)/increment)*increment)]));renderFlavorSelects();validateOrder()});
 otherLabel.append(otherRadio,el('strong','','Other Quantity'),el('span','','Build your own selection'));choices.append(otherLabel);
 const quoteLabel=el('label','package-option quote-choice'),quoteRadio=el('input');quoteRadio.type='radio';quoteRadio.name='package_choice';quoteRadio.value='custom';
 quoteRadio.addEventListener('change',()=>{isQuote=true;isOther=false;quoteQty.value=String(Object.values(quantities).reduce((a,b)=>a+Number(b),0)||'');renderFlavorSelects();validateOrder()});
 quoteLabel.append(quoteRadio,el('strong','','Custom Order'),el('span','','Request a personalized quote'));choices.append(quoteLabel);
 // Package cards trigger the existing radio-change logic; no pricing code duplicated.
 [...priceCards.children].forEach((card,index)=>{
  const radio=choices.querySelector(`input[value="${packs[index].quantity}"]`);
  card.setAttribute('role','button');card.setAttribute('tabindex','0');
  card.setAttribute('aria-label','Choose '+packs[index].quantity+' cookies'+' and jump to package selection');
  const activate=()=>{radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));
   $('package-selection-heading').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  };
  card.addEventListener('click',activate);
  card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();activate()}});
 });
 const quoteQtyArea=el('div','quote-quantity-wrap');quoteQtyArea.id='quote-quantity-wrap';quoteQtyArea.hidden=true;
 const quoteQtyLabel=el('label','','Enter a quantity');quoteQtyLabel.htmlFor='quote-total-quantity';
 const quoteQty=el('input');quoteQty.type='number';quoteQty.inputMode='numeric';quoteQty.min='1';quoteQty.step='1';quoteQty.placeholder='e.g., 35';quoteQty.id='quote-total-quantity';quoteQty.addEventListener('input',validateOrder);
 quoteQtyLabel.append(quoteQty);const quoteHint=el('p','quote-quantity-hint','Enter your requested total quantity. We’ll confirm custom orders personally.');quoteHint.id='quote-quantity-hint';quoteQtyArea.append(quoteQtyLabel,quoteHint);choices.insertAdjacentElement('afterend',quoteQtyArea);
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
  const options=[0];for(let q=increment;q<=(isOther?100:selected.quantity);q+=increment){if(q>=minimum)options.push(q)}
  available.forEach((c,index)=>{
   const row=el('div','flavor-row');const label=el('label','',c.name);const id='flavor-'+index;label.htmlFor=id;
   let control;
   if(isQuote){control=el('input');control.type='number';control.min='0';control.step='1';control.inputMode='numeric';control.placeholder='0';control.value=String(quantities[c.name]||0);control.addEventListener('input',()=>{quantities[c.name]=control.value;validateOrder()})}
   else{control=el('select');[...new Set([...options,Number(quantities[c.name]||0)])].sort((a,b)=>a-b).forEach(n=>{const option=el('option','',String(n));option.value=String(n);option.selected=(quantities[c.name]||0)===n;control.append(option)});control.addEventListener('change',()=>{quantities[c.name]=Number(control.value);validateOrder()})}
   control.id=id;control.setAttribute('aria-label',c.name+' quantity');if(c.order_image){const photoButton=el('button','flavor-photo-button');photoButton.type='button';photoButton.setAttribute('aria-label','Enlarge '+c.name+' cookie photo');const thumb=el('img','flavor-thumb');thumb.src=c.order_image;thumb.alt='';thumb.loading='lazy';thumb.onerror=()=>photoButton.remove();photoButton.append(thumb);photoButton.addEventListener('click',()=>showOrderPhoto(c.order_image,c.name));row.append(photoButton);}row.append(label,control);list.append(row);
  });
 }
 function validateOrder(){
  
  const nums=available.map(c=>({name:c.name,raw:quantities[c.name]??0,qty:Number(quantities[c.name]??0)}));
  const allValid=nums.every(x=>Number.isSafeInteger(x.qty)&&x.qty>=0&&x.raw!=='-');
  const count=nums.reduce((s,x)=>s+x.qty,0);
  const customSelected=isQuote&&customToggle.checked;
  const customRaw=customSelected?customQuantity.value.trim():'';
  const customQty=customSelected?(customRaw===''?NaN:Number(customRaw)):0;
  const validCustom=!customSelected||(Number.isSafeInteger(customQty)&&customQty>0&&customName.value.trim()!==''&&customDescription.value.trim()!=='');
  const total=count+(customSelected&&Number.isFinite(customQty)?customQty:0);
  const target=isQuote?Number(quoteQty.value):isOther?total:selected.quantity;
  const safeTarget=isQuote&&quoteQty.value.trim()===''?NaN:target;
  const combination=isQuote?null:bestPackages(target,packs);
  const targetValid=isQuote?Number.isSafeInteger(safeTarget)&&safeTarget>0:isOther?target>0&&!!combination:true;
  const standardValid=nums.every(x=>x.qty===0||(x.qty>=minimum&&x.qty<=100&&x.qty%increment===0));
  const valid=targetValid&&allValid&&validCustom&&total===safeTarget&&(isQuote||standardValid);
  $('order-summary-label').textContent=isQuote?(total.toLocaleString('en-US')+(targetValid?' of '+target.toLocaleString('en-US')+' cookies':' cookies selected')):isOther?total+' cookies':total+' of '+String(target)+' cookies';
  const delivery=isDelivery();$('payment-explanation').textContent=isGift()&&delivery?'No payment is collected when you submit your gift order request. Once your order is confirmed, we’ll email you a secure payment link through Square for advance payment.':'No payment is collected when you submit your order request. You can pay by cash or card at the time of '+(delivery?'delivery':'pickup')+'. If you prefer to pay ahead, we can email you a secure payment link through Square.';const business=isBusiness(),qualified=promoEnabled&&business&&targetValid&&target>=promoMin;
  const packageList=isOther?combination:[selected];
  const price=calculatePricing(targetValid?target:0,baseUnitPrice,packageList,isQuote||!targetValid,qualified,promoRate,delivery,deliveryFee,freeDelivery,promoTitle,isGift(),giftFee);
  const otherPrice=$('other-price');otherPrice.hidden=!isOther||!targetValid;otherPrice.replaceChildren();
  if(isOther&&targetValid){const original=Math.round(target*baseUnitPrice*100),subtotal=qualified?Math.round(target*promoRate*100):combination.reduce((a,p)=>a+Math.round(p.price*100),0);otherPrice.append(el('span','',target+' cookies — '));if(original>subtotal)otherPrice.append(el('s','',money2(original/100)));otherPrice.append(el('strong','',money2(subtotal/100)));}
  const threshold=Number(pricing.large_order_threshold)||50;const largeNotice=$('large-order-notice');largeNotice.hidden=!(targetValid&&target>=threshold);largeNotice.textContent='Planning something big? For orders of '+threshold+' cookies or more, we’ll personally coordinate with you to confirm availability, timing, and order details.';
  largeNotice.dataset.threshold=String(threshold);
  $('large-order-submit-notice').hidden=largeNotice.hidden;
  $('large-order-submit-text').textContent='For orders of '+threshold+' cookies or more, we’ll personally confirm availability, timing, and order details before finalizing your order.';
  const promo=$('business-promo');promo.hidden=!(promoEnabled&&business);promo.classList.toggle('promo-qualified',qualified);
  $('business-promo-title').textContent=promoTitle;
  const message=qualified?(site.business_promotion_eligible_message||'Your order qualifies for special business pricing of {rate} per cookie! This is our lowest available price per cookie.'):(site.business_promotion_ineligible_message||'Orders of {minimum} or more cookies delivered to a business qualify for special pricing of {rate} per cookie.');
  $('business-promo-message').textContent=String(message).replaceAll('{rate}',money2(promoRate)).replaceAll('{minimum}',String(promoMin));
  
  const upgrade=packs.find(p=>p.quantity>=promoMin),up=$('business-upgrade');up.hidden=!(promoEnabled&&business&&!qualified&&!isQuote&&!isOther&&upgrade&&upgrade.quantity>target);up.textContent=upgrade?'Upgrade to '+upgrade.quantity+' Cookies':'';
  up.onclick=()=>{if(!upgrade||isQuote)return;const radio=choices.querySelector(`input[value="${upgrade.quantity}"]`);radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));$('package-selection-heading').scrollIntoView({behavior:'smooth',block:'start'});};
  $('order-total-label').textContent=isOther&&!targetValid?'Choose quantity':price.total===null?'Quote to follow':money2(price.total/100);
  $('order-total').value=price.total===null?'Quote to be confirmed':money2(price.total/100);
  $('price-detail').replaceChildren(...price.rows.map(([label,amount,discount,original])=>{const row=el('div','price-detail-row'+(discount?' price-discount':''));const value=el('span');if(original>amount)value.append(el('s','',money2(original/100)));value.append(document.createTextNode(amount===null?'Quote to be confirmed':(discount?'−':'')+money2(amount/100)));row.append(el('span','',label),value);return row;}));
  $('order-savings').hidden=price.total===null||price.savings<=0;$('order-savings').textContent='You’re saving '+money2(price.savings/100)+' on this order!';
  hiddenRequestType.value=isQuote?'Custom quote request':'Standard cookie order';
  const parts=nums.filter(x=>x.qty>0).map(x=>x.name+': '+x.qty);
  if(customSelected&&customName.value.trim()&&Number.isInteger(customQty)&&customQty>0)parts.push('Custom flavor ('+customName.value.trim()+'): '+customQty);
  const desc=(isQuote?'Custom quote request':'Standard order')+' ('+(targetValid?target:'?')+' cookies)\n'+parts.join('\n')+(customSelected?'\nCustom idea: '+customDescription.value.trim():'')+'\n'+price.rows.map(([label,amount,discount])=>label+': '+(amount===null?'Quote to be confirmed':(discount?'−':'')+money2(amount/100))).join('\n')+'\nEstimated total: '+$('order-total').value+(price.total!==null&&price.savings>0?'\nTotal savings: '+money2(price.savings/100):'');
  $('order-summary').value=desc;
  $('order-breakdown').textContent=parts.length?parts.join(' · '):'Choose your flavors above.';
  let reason='';
  if(isOther&&!targetValid)reason='Choose cookies in increments of '+increment+' to build your order.';
  else if(isQuote&&!targetValid)reason='Please enter a valid total quantity above.';
  else if(!allValid)reason='Enter whole, nonnegative numbers for each flavor.';
  else if(customSelected&&!validCustom)reason='Complete the custom flavor name, description, and whole-cookie quantity.';
  else if(!isQuote&&!standardValid)reason='Each selected flavor must be a multiple of '+increment+'.';
  else if(total>target)reason='Please remove '+(total-target)+' cookies or select a larger package to continue.';
  else if(total<target)reason='Choose '+(target-total)+' more cookies.';
  else if(valid)reason=isQuote?'Your quote request is ready. No price is confirmed yet.':'Your cookie selection is ready.';
  $('selection-feedback').textContent=reason;
  const errors=[];if(!valid)errors.push(reason);
  if((isGift()||business)&&!billing.value.trim())errors.push('Enter the billing address.');
  if(isGift()&&!$('recipient-name').value.trim())errors.push('Enter the gift recipient’s name.');
  if(business&&!businessName.value.trim())errors.push('Enter the business name.');
  if(delivery&&!deliveryAddress.value.trim())errors.push('Enter the delivery address.');
  for(const [name,message] of [['customer_name','Enter your name.'],['customer_email','Enter a valid email address.'],['customer_phone','Enter your phone number.']]){const field=form.elements.namedItem(name);if(!field.value.trim()||!field.validity.valid)errors.push(message);}
  if(!requestedDateIsValid())errors.push('Choose a pickup or delivery date at least 2 days from today.');
  $('submit-errors').replaceChildren(...errors.map(message=>el('li','',message)));$('submit-errors').hidden=!errors.length;
  $('order-submit').disabled=errors.length>0||form.dataset.submissionLocked==='true';
  $('order-submit').textContent=TEST_BUILD?(isQuote?'Preview Test Quote':'Preview Test Order'):(isQuote?'Request a Quote':'Submit Order Request');
  form.setAttribute('action',isQuote?'/thanks.html?type=quote':'/thanks.html?type=order');
  return errors.length===0;
 }
 form.addEventListener('submit',event=>{
  if(!validateOrder()){event.preventDefault();const notice=$('selection-feedback');notice.setAttribute('tabindex','-1');notice.focus();return}
  if(!validateRequestedDate()){event.preventDefault();return}
 });
 setupRequestedDate();form.addEventListener('input',validateOrder);form.addEventListener('change',validateOrder);
 renderFlavorSelects();updateFulfillment();
 if(TEST_BUILD){
  const sample=el('button','btn outline','Fill Sample Test Order');sample.type='button';sample.addEventListener('click',()=>{
   const pack=packs.find(p=>p.quantity===10)||packs[0];const radio=choices.querySelector(`input[value="${pack.quantity}"]`);radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));
   quantities={};if(available.length){quantities[available[0].name]=pack.quantity;renderFlavorSelects();}
   form.querySelector('[name="fulfillment_method"][value^="Delivery"]').checked=true;updateFulfillment();
   const put=(name,value)=>{form.elements.namedItem(name).value=value;};put('customer_name','Test Purchaser');put('customer_email','test@example.test');put('customer_phone','5415550100');deliveryAddress.value='1830 W Broadway, Eugene OR 97402';$('pickup-date').value=minimumOrderDate();$('pickup-date').dispatchEvent(new Event('change',{bubbles:true}));
   if(isGift()||isBusiness())billing.value='10 Example Lane, Seattle WA 98101';
   if(isGift()){$('recipient-name').value='Test Recipient';$('recipient-phone').value='5415550101';$('gift-occasion').value='Birthday';$('gift-message').value='Happy birthday!';$('gift-surprise').checked=true;}
   validateOrder();
  });form.prepend(sample);
 }
}
function money2(n){return '$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
// Find the least expensive combination of available packages in integer cents.
function bestPackages(q,packs){
 if(!Number.isSafeInteger(q)||q<0||q>10000)return null;
 const best=Array(q+1).fill(null);best[0]={cost:0,items:[]};
 for(let n=1;n<=q;n++)for(const p of [...packs].reverse()){
  if(n<p.quantity||!best[n-p.quantity])continue;
  const prev=best[n-p.quantity],cost=prev.cost+Math.round(p.price*100),items=[...prev.items,p];
  if(!best[n]||cost<best[n].cost||(cost===best[n].cost&&items.length<best[n].items.length))best[n]={cost,items};
 }
 return best[q]?.items.sort((a,b)=>b.quantity-a.quantity)??null;
}
function calculatePricing(q,base,packages,quote,eligible,rate,delivery,fee,free,title,gift=false,giftFee=0){
 const cents=n=>Math.round(n*100),known=!quote||eligible,original=cents(q*base),rows=[];
 let regular=0,bd=0;
 if(eligible){regular=cents(q*rate);bd=original-regular;rows.push(['Cookie Subtotal',original,false],['Business Promotion ('+money2(rate)+' per cookie)',bd,true]);}
 else if(quote){rows.push(['Cookie Subtotal',null,false]);}
 else {
  const groups=new Map();for(const p of packages||[]){const key=p.quantity+'-'+p.price;const g=groups.get(key)||{quantity:p.quantity,price:p.price,count:0};g.count++;groups.set(key,g);}
  for(const g of groups.values()){const amount=cents(g.price)*g.count;regular+=amount;rows.push([(g.count>1?g.count+' × ':'')+g.quantity+'-Cookie Package',amount,false,cents(g.quantity*base)*g.count]);}
 }
 const df=delivery?cents(fee):0,dd=free?df:0;if(delivery){rows.push(['Delivery',df,false]);if(dd)rows.push(['Free Delivery Promotion',dd,true]);}
 const gf=gift?cents(giftFee):0;if(gift)rows.push(['Gift Packaging & Greeting Card',gf,false]);
 return {rows,total:known?regular+df-dd+gf:null,savings:known?Math.max(0,original-regular)+dd:0,businessDiscount:bd};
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
 return {reference:String(values.get('order_reference')||''),email:String(values.get('customer_email')||''),name:String(values.get('customer_name')||''),phone:String(values.get('customer_phone')||''),summary:readableSummary,total:String($('order-total')?.value||''),deliveryText,fulfillment:String(values.get('fulfillment_method')||''),pickupArea:$('preferred-pickup-area')?.disabled?'':String($('preferred-pickup-area')?.value||''),deliveryAddress:String($('delivery-address')?.value||''),businessName:!$('business-name').disabled?$('business-name').value.trim():'',date:String(values.get('requested_pickup_date')||''),preferredTime:String($('preferred-time')?.value||'').trim(),orderNotes:String(values.get('order_notes')||''),gift:values.get('gift_order')==='Yes',purchaserAddress:String(values.get('billing_address')||''),recipientName:String(values.get('recipient_name')||''),recipientPhone:String(values.get('recipient_phone')||''),giftOccasion:String(values.get('gift_occasion')||''),giftMessage:String(values.get('gift_message')||''),giftSurprise:values.get('gift_surprise')==='Yes',discoverySource:String(values.get('discovery_source')||'')};
}
function giftReceiptLines(receipt,includeAddress=false){if(!receipt.gift)return includeAddress&&receipt.purchaserAddress?['Billing address: '+receipt.purchaserAddress]:[];return ['Gift order'+(receipt.giftSurprise?' — SURPRISE — coordinate with purchaser first':''),'Recipient: '+receipt.recipientName,receipt.recipientPhone?'Recipient phone: '+receipt.recipientPhone:'',receipt.giftOccasion?'Occasion: '+receipt.giftOccasion:'',receipt.giftMessage?'Gift message: '+receipt.giftMessage:'',includeAddress&&receipt.purchaserAddress?'Billing address: '+receipt.purchaserAddress:''].filter(Boolean);}
function makeReceiptText(receipt){
 const details=[receipt.name,receipt.fulfillment,...giftReceiptLines(receipt,true),receipt.businessName?'Business name: '+receipt.businessName:'',receipt.deliveryAddress?'Delivery address: '+receipt.deliveryAddress:'',receipt.pickupArea?'Preferred pickup area: '+receipt.pickupArea:'',receipt.date?'Requested date: '+receipt.date:'',receipt.preferredTime?'Preferred time: '+receipt.preferredTime:''].filter(Boolean).join('\n');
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
 $('verified-order-details').textContent=[receipt.name,receipt.fulfillment,...giftReceiptLines(receipt,true),receipt.businessName?'Business name: '+receipt.businessName:'',receipt.deliveryAddress?'Delivery address: '+receipt.deliveryAddress:'',receipt.pickupArea?'Preferred pickup area: '+receipt.pickupArea:'',receipt.date?'Requested date: '+receipt.date:'',receipt.preferredTime?'Preferred time: '+receipt.preferredTime:''].filter(Boolean).join('\n');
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
  ...giftReceiptLines(orderReceiptFromForm(form),true),
  fd.get('discovery_source')?'How they heard about us: '+fd.get('discovery_source'):'',
  details.split('\n').filter(line=>!line.startsWith('Preferred time: ')).join('\n'),
  '', 'Order Summary:',spacedPricing(String(fd.get('order_summary')||'')), '',
  'Order Notes: '+String(fd.get('order_notes')||''),
  '', 'Please contact me to confirm availability and the order.', '', 'No payment has been collected.'
 ];
 const link=$('email-order-backup');if(link)link.href='mailto:orders@papernestcookies.com?subject='+encodeURIComponent('Paper Nest Cookies — Order Request')+'&body='+encodeURIComponent(lines.join('\n'));
}
function spacedPricing(summary){return summary.replace(/\n(?=Cookie Subtotal:|(?:\d+ × )?\d+-Cookie Package:)/,'\n\n');}
let orderContactSite={};
function incomingOrderSubject(receipt){
 const clean=value=>String(value||'').replace(/[\r\n\t]+/g,' ').replace(/\s+/g,' ').trim();
 const summary=String(receipt.summary||'');
 const count=summary.match(/\((\d+) cookies\)/)?.[1];
 const threshold=Number($('large-order-notice')?.dataset.threshold)||50;const type=(Number(count)>=threshold?'Large Order — ':'')+(summary.startsWith('Custom quote request')?'Quote Request':'New Order');
 const method=String(receipt.fulfillment||'').startsWith('Delivery')?(receipt.businessName&&!receipt.gift?'Business Delivery':'Delivery'):'Pickup';
 return [type,clean(receipt.name),count?count+' Cookies':'Cookie quantity pending',method+(receipt.gift?' Gift':''),receipt.giftSurprise?'SURPRISE':'',clean(receipt.reference)].filter(Boolean).join(' — ');
}
function managementOrderLink(receipt){
 // Compact URL-safe fragment; not encryption. No customer data is sent to the page server.
 const {reference,email,name,phone,summary,total,fulfillment,pickupArea,deliveryAddress,businessName,date,preferredTime,orderNotes,gift,recipientName,recipientPhone,giftOccasion,giftMessage,giftSurprise}=receipt;
 const payload={v:1,receipt:{reference,email,name,phone,summary,total,fulfillment,pickupArea,deliveryAddress,businessName,date,preferredTime,orderNotes,gift,recipientName,recipientPhone,giftOccasion,giftMessage,giftSurprise},phone:orderContactSite.phone_display||''};
 const bytes=new TextEncoder().encode(JSON.stringify(payload));
 const encoded=btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 return new URL('/order-management.html',location.origin).href+'#'+encoded;
}
function notificationOrderSections(receipt){
 const delivery=receipt.fulfillment.startsWith('Delivery'),method=delivery?'Delivery':'Pickup';
 const date=new Date(receipt.date+'T12:00:00');
 const pretty=Number.isNaN(date.getTime())?receipt.date:date.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
 const lines=receipt.summary.split('\n'),count=lines[0].match(/\((\d+) cookies\)/)?.[1];
 const priceStart=lines.findIndex(line=>/^(Cookie Subtotal:|(?:\d+ × )?\d+-Cookie Package:)/i.test(line));
 const flavors=lines.slice(1,priceStart<0?lines.length:priceStart).filter(Boolean).map(line=>{const m=line.match(/^(.+): (\d+)$/);return m?m[2]+' × '+m[1]:line;});
 const prices=priceStart<0?[]:lines.slice(priceStart).filter(x=>!x.startsWith('Total savings:'));
 const threshold=Number($('large-order-notice')?.dataset.threshold)||50;
 const heading=receipt.gift?method+' — Gift Order':delivery&&receipt.businessName?'Business Delivery':delivery?'Local Delivery':'Local Pickup';
 const warnings=[...(receipt.giftSurprise?['SURPRISE GIFT — Coordinate with purchaser first']:[]),...(Number(count)>=threshold?['LARGE ORDER — Review availability and timing']:[])];
 const sections=[{heading,lines:[...warnings,'Requested Date: '+pretty,'Preferred Time: '+(receipt.preferredTime||'Flexible / not specified')]},
 {heading:count?count+' Cookies Total'+(lines[0].startsWith('Custom quote request')?' (Quote Request)':''):lines[0],lines:flavors},
 {heading:'Order Pricing',lines:[...prices,'Estimated Total: '+receipt.total]},
 {heading:'Purchaser Information',lines:['Purchaser: '+receipt.name,'Purchaser Phone: '+displayPhone(receipt.phone),'Purchaser Email: '+receipt.email,...(receipt.purchaserAddress?['Billing Address: '+receipt.purchaserAddress]:[])]},
 {heading:method+' Information',lines:delivery?[...(receipt.gift?['Recipient: '+receipt.recipientName,'Recipient Phone: '+(displayPhone(receipt.recipientPhone)||'Not provided')]:[]),...(receipt.businessName?['Business Name: '+receipt.businessName]:[]),'Delivery Address: '+receipt.deliveryAddress,'Delivery Instructions: '+(receipt.orderNotes||'None')]: [...(receipt.gift?['Recipient: '+receipt.recipientName,'Recipient Phone: '+(displayPhone(receipt.recipientPhone)||'Not provided')]:[]),'Preferred Pickup Area: '+(receipt.pickupArea||'Not specified'),'Pickup Instructions: '+(receipt.orderNotes||'None')]}];
 if(receipt.gift)sections.push({heading:'Gift Details',lines:['Occasion: '+(receipt.giftOccasion||'Not specified'),'Gift Message: '+(receipt.giftMessage||'Not provided')]});
 sections.push({heading:'Additional Details',lines:[...(receipt.discoverySource?['How did you hear about us? '+receipt.discoverySource]:[]),'Order #: '+receipt.reference]});
 return sections;
}
function displayPhone(phone){const value=String(phone||'').trim(),digits=value.replace(/\D/g,'');const local=digits.length===11&&digits.startsWith('1')?digits.slice(1):digits;return local.length===10?'('+local.slice(0,3)+') '+local.slice(3,6)+'-'+local.slice(6):value;}
function notificationOrderSummary(receipt){return notificationOrderSections(receipt).map(section=>[section.heading,...section.lines].join('\n')).join('\n\n');}
function renderNotificationPreview(receipt){
 const preview=el('section','test-preview');preview.append(el('h3','','Sample Incoming Order Notification'),el('p','form-hint','Preview of the order details submitted to Netlify. Gmail and Netlify may display their own spacing and additional form fields.'));
 preview.append(el('span','notification-subject-label','Subject'),el('strong','notification-subject',incomingOrderSubject(receipt)));
 for(const {heading,lines} of notificationOrderSections(receipt)){
  const block=el('section','notification-section');block.append(el('h4','',heading));
  for(const line of lines){const row=el('p',line.startsWith('SURPRISE GIFT')||line.startsWith('LARGE ORDER')?'notification-warning':line.startsWith('Estimated Total:')?'notification-total':'',line);block.append(row);}
  preview.append(block);
 }
 return preview;
}
function setupNetlifyForms(){
 // Netlify strips data-netlify from deployed HTML: select by stable form names.
 document.querySelectorAll('form[name="cookie-order"], form[name="event-inquiry"], form[name="general-inquiry"]').forEach(form=>{
  const button=form.querySelector('button[type="submit"]'),feedback=form.querySelector('.submission-feedback');
  if(!button||!feedback)return;
  if(form.id!=='order-form'){button.disabled=false;if(TEST_BUILD)button.textContent='Preview Test Message';}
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
     try{form.elements.namedItem('manage_order').value=managementOrderLink(attemptedOrder.receipt);}catch(e){console.warn('Could not prepare internal order actions');}
    }
   }catch(error){feedback.hidden=false;feedback.className='submission-feedback submission-error';feedback.textContent='Could not prepare a secure order reference. Please call us to order.';return}
   if(TEST_BUILD){
    if(!isOrder){feedback.hidden=false;feedback.textContent='TEST ONLY — message validated but not sent.';return;}
    const receipt=attemptedOrder.receipt;attemptedOrder=null;
    renderVerifiedReceipt(receipt);
    const section=$('verified-order-receipt');section.querySelector('h2').textContent='Test Order Preview — Not Sent';
    const preview=renderNotificationPreview(receipt);
    const manage=el('a','btn primary','Manage Order (Test)');manage.href=managementOrderLink(receipt);preview.append(manage);const restart=el('a','btn outline','Start Another Test');restart.href='/order';preview.append(restart);section.append(preview);
    section.querySelector('.receipt-kicker').textContent='Mock order #';
    const next=section.querySelectorAll('h2');for(const h of next){if(h.textContent==='What Happens Next?'){h.textContent='Test only';let n=h.nextElementSibling;while(n?.tagName==='P'){n.textContent='No order was sent or stored. Do not use real customer information.';n=n.nextElementSibling;}}}
    section.querySelector('.receipt-adjust-order').hidden=true;
    return;
   }
   sending=true;if(isOrder)form.dataset.submissionLocked='true';button.disabled=true;
   const original=button.textContent;button.textContent='Sending…';
   feedback.hidden=false;feedback.className='submission-feedback';feedback.textContent='Sending your request…';
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
   try{
    const data=new FormData(form);data.set('form-name',form.getAttribute('name'));
    if(isOrder){
     if(data.get('gift_order')!=='Yes')data.delete('gift_order');
     // Netlify's default email lists submitted fields. Avoid sending empty
     // pickup/delivery notes or redundant package/total details already in
     // the full order_summary. Keep 'subject' for the per-order email subject.
     ['package_choice','order_total'].forEach(name=>data.delete(name));
     data.set('order_summary',notificationOrderSummary(attemptedOrder.receipt));
     for(const [name,value] of [...data.entries()]){
      if(typeof value==='string'&&!value.trim()&&name!=='bot-field')data.delete(name);
     }
     // Submit in preferred email order; Netlify notification rendering is provider-controlled.
     const preferred=['form-name','bot-field','order_summary','fulfillment_details','customer_name','customer_phone','customer_email','billing_address','recipient_name','recipient_phone','gift_occasion','gift_message','gift_surprise','gift_order','discovery_source','order_notes','order_reference','fulfillment_method','requested_pickup_date','request_type','subject','manage_order'];
     const ordered=new FormData();
     for(const name of preferred){if(data.has(name))ordered.set(name,data.get(name));}
     for(const [name,value] of data.entries()){if(!ordered.has(name))ordered.append(name,value);}
     if(ordered.has('manage_order')){const link=ordered.get('manage_order');ordered.delete('manage_order');ordered.append('manage_order',link);}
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


async function start(){setupNavigation();if($('year'))$('year').textContent=new Date().getFullYear();const [site,cookies,events,pricing,gallery,faqs]=await Promise.all([getData('/data/site.json',{}),getData('/data/cookies.json',fallbackCookies),getData('/data/events.json',[]),getData('/data/pricing.json',fallbackPricing),getData('/data/gallery.json',[]),getData('/data/faq.json',[])]);orderContactSite=site;loadSite(site);loadGiftContent(site,faqs);renderCookies(cookies);renderEvents(events);setupGallery(gallery);setupOrder(cookies,pricing,site);setupNetlifyForms()}
start();
