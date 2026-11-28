'use strict';
const fallbackCookies = [{"name":"Chocolate Chip","description":"Butter and brown sugar set the stage, letting the chocolate chips star in this classic.","image":"","active":true},{"name":"Double Chocolate Fudge","description":"A decadent chocolate cookie packed with chocolate chips. A devilishly rich treat.","image":"","active":true},{"name":"Cookies & Cream","description":"Our heavy hitter. This cookie is jam packed with white chocolate chips and chocolate sandwich cookie pieces. This bad boy is dense and delicious.","image":"","active":true},{"name":"Snickerdoodle","description":"The cookie version of a cozy sweater. This tender cookie is rolled in cinnamon sugar for extra pizzazz.","image":"","active":true},{"name":"Apple Cinnamon","description":"A fluffy, cakey cookie sweetened with applesauce and kissed with cinnamon. This cookie is finished with a drizzle of vanilla glaze.","image":"","active":true},{"name":"Pumpkin Chocolate Chip","description":"There’s nothing “basic” about this pumpkin cookie. Warmly spiced and pillowy with a generous helping of chocolate chips.","image":"","active":true},{"name":"Peanut Butter","description":"A soft-centered peanut butter cookie, rolled in sugar. Rich, nutty, and unapologetically peanut buttery.","image":"","active":true}];
const fallbackPricing = {"minimum_per_flavor":5,"increment_per_flavor":5,"packages":[{"quantity":5,"price":20},{"quantity":10,"price":36},{"quantity":20,"price":70}]};
const $=id=>document.getElementById(id);
async function getData(path, fallback){try{const response=await fetch(path,{cache:'no-store'});if(!response.ok)throw Error('Unable to fetch content');return await response.json()}catch(e){console.warn('Could not load '+path,e);return fallback}}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function renderCookies(cookies){const grid=$('cookie-grid');if(!grid)return;grid.replaceChildren();cookies.filter(c=>c.active!==false).forEach(c=>{const card=el('article','cookie-card');const visual=el('div','cookie-visual');const pic=el('img',c.image?'':'cookie-placeholder');pic.src=c.image||'/assets/nest.webp';pic.alt=c.image?c.name+' cookie photograph':'';pic.loading='lazy';pic.onerror=()=>{pic.onerror=null;pic.src='/assets/nest.webp';pic.className='cookie-placeholder';pic.alt=''};visual.append(pic);card.append(visual,el('h3','',c.name),el('p','',c.description));grid.append(card)});if(!grid.childElementCount)grid.append(el('p','','Cookie details coming soon.'))}
function renderEvents(events){
 const target=$('event-list');if(!target)return;target.replaceChildren();
 const today=localISODate();
 const valid=events.filter(e=>e.title&&e.date&&(e.end_date||e.date)>=today).sort((a,b)=>a.date.localeCompare(b.date));
 if(!valid.length){const none=el('div','event-empty');none.append(el('strong','','More events coming soon.'),el('span','','Keep an eye out for where we’ll be popping up next.'));target.append(none);return}
 valid.forEach(e=>{
  const dt=new Date(e.date+'T12:00:00');const day=el('div','event-date');
  day.append(el('strong','',String(dt.getDate())),el('span','',dt.toLocaleDateString('en-US',{month:'short'}).toUpperCase()));
  const details=el('div','event-details');details.append(el('h3','',e.title));
  if(e.end_date&&e.end_date!==e.date){const end=new Date(e.end_date+'T12:00:00');details.append(el('p','event-range',dt.toLocaleDateString('en-US',{month:'long',day:'numeric'})+'–'+end.toLocaleDateString('en-US',{day:'numeric',year:'numeric'})));}
  details.append(el('p','',[e.time,e.location].filter(Boolean).join(' · ')));
  if(e.description)details.append(el('p','event-description',e.description));
  if(e.link&&/^https:\/\//.test(e.link)){const link=el('a','event-link','View Event Details');link.href=e.link;link.target='_blank';link.rel='noopener noreferrer';details.append(link)}
  const row=el('article','event-item');
  if(e.image){const visual=el('div','event-visual');const img=el('img');img.src=e.image;img.alt=e.title+' promotional graphic';img.loading='lazy';img.onerror=()=>{visual.replaceChildren();visual.classList.add('event-visual-fallback');visual.append(el('span','','Local event'))};visual.append(img);row.append(visual);}else{row.append(day)}
  row.append(details);target.append(row);
 });
}
function loadSite(site){const set=(id,value)=>{if(value&&$(id))$(id).textContent=value};set('announcement',site.announcement);set('hero-intro',site.hero_intro);set('cookies-intro',site.cookies_intro);set('events-intro',site.events_intro);if(site.hello_email&&$('hello-link')){const a=$('hello-link');a.textContent=site.hello_email;a.href='mailto:'+site.hello_email}if(site.phone_display&&site.phone_href&&$('phone-link')){const a=$('phone-link');a.textContent=site.phone_display;a.href='tel:'+site.phone_href}}
function setupOrder(cookies,pricing){
 const form=$('order-form');if(!form)return;
 const available=cookies.filter(c=>c.active!==false);
 const packs=(Array.isArray(pricing.packages)?pricing.packages:[]).filter(p=>Number.isSafeInteger(Number(p.quantity))&&Number(p.quantity)>0&&Number(p.price)>=0).map(p=>({quantity:Number(p.quantity),price:Number(p.price)})).sort((a,b)=>a.quantity-b.quantity);
 if(!packs.length){$('selection-feedback').textContent='Ordering is temporarily unavailable. Please contact us directly.';return}
 const minimum=Math.max(1,Number(pricing.minimum_per_flavor)||5);
 const increment=Math.max(1,Number(pricing.increment_per_flavor)||5);
 let selected=packs[0];let quantities={};
 $('flavor-rule').textContent=`Choose flavors in increments of ${increment} cookies, with at least ${minimum} cookies per selected flavor. Your discount depends on the total package size.`;
 const priceCards=$('price-cards');priceCards.replaceChildren();
 packs.forEach(p=>{
  const card=el('div','price-card');const number=el('strong','',String(p.quantity));const word=el('span','',p.quantity===1?'cookie':'cookies');const cost=el('b','',formatMoney(p.price));
  const discount=Math.round((1-p.price/(p.quantity*4))*1000)/10;
  card.append(number,word,cost);
  const note=el('small','price-description',p.quantity===5?'Choose your favorite flavor.':p.quantity===10?'Save 10%! Choose up to two flavors.':'Save 12.5%! Mix up to four flavors.');
  card.append(note);priceCards.append(card);
 });
 const choices=$('package-options');choices.replaceChildren();
 packs.forEach((p,i)=>{const label=el('label','package-option');const radio=el('input');radio.type='radio';radio.name='package_choice';radio.value=String(p.quantity);radio.checked=i===0;radio.addEventListener('change',()=>{selected=p;quantities={};renderFlavorSelects();validateOrder()});label.append(radio,el('strong','',`${p.quantity} cookies`),el('span','',formatMoney(p.price)));choices.append(label)});
 function renderFlavorSelects(){
  const list=$('flavor-choices');list.replaceChildren();
  const options=[0];for(let q=increment;q<=selected.quantity;q+=increment){if(q>=minimum)options.push(q)}
  available.forEach((c,index)=>{
   const row=el('div','flavor-row');const label=el('label','',c.name);const id=`flavor-${index}`;label.htmlFor=id;
   const select=el('select');select.id=id;select.setAttribute('aria-label',c.name+' quantity');
   options.forEach(n=>{const o=el('option','',String(n));o.value=String(n);o.selected=(quantities[c.name]||0)===n;select.append(o)});
   select.addEventListener('change',()=>{quantities[c.name]=Number(select.value);validateOrder()});row.append(label,select);list.append(row)
  });
 }
 function validateOrder(){
  const count=Object.values(quantities).reduce((s,v)=>s+Number(v||0),0);
  const valid=count===selected.quantity&&Object.values(quantities).every(v=>!v||(v>=minimum&&v%increment===0));
  $('order-summary-label').textContent=count+' of '+selected.quantity+' cookies';
  $('order-total-label').textContent=formatMoney(selected.price);
  $('order-package').value=String(selected.quantity);$('chosen-size').value=String(selected.quantity);$('order-total').value=formatMoney(selected.price);
  const parts=available.filter(c=>quantities[c.name]>0).map(c=>`${c.name}: ${quantities[c.name]}`);
  const desc=parts.join('; ');$('order-summary').value=desc;
  $('order-breakdown').textContent=parts.length?parts.join(' · '):'Choose your flavors above.';
  const feedback=$('selection-feedback');
  feedback.textContent=valid?'Your cookie selection is ready.':count>selected.quantity?`Please remove ${count-selected.quantity} cookies.`:count<selected.quantity?`Choose ${selected.quantity-count} more cookies.`:'Please check each flavor quantity.';
  $('order-submit').disabled=!valid;return valid;
 }
 form.addEventListener('submit',event=>{
  if(!validateOrder()){event.preventDefault();const notice=$('selection-feedback');notice.setAttribute('tabindex','-1');notice.focus();return}
  const date=$('pickup-date').value;
  if(!date||date<localISODate()){event.preventDefault();$('pickup-date').setCustomValidity('Please select today or a future date.');$('pickup-date').reportValidity();return}
  $('pickup-date').setCustomValidity('');
 });
 $('pickup-date').min=localISODate();$('pickup-date').addEventListener('change',()=>$('pickup-date').setCustomValidity(''));
 renderFlavorSelects();validateOrder();
}
function formatMoney(n){return '$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:Number(n)%1?2:0,maximumFractionDigits:2})}
function localISODate(){const now=new Date();const yyyy=now.getFullYear(),mm=String(now.getMonth()+1).padStart(2,'0'),dd=String(now.getDate()).padStart(2,'0');return `${yyyy}-${mm}-${dd}`}
function setupNavigation(){const toggle=$('menu-toggle'),nav=$('main-nav');if(!toggle||!nav)return;toggle.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu')});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false')}))}

// Submit through Netlify Forms as URL-encoded data, and display actionable errors.
// A successful HTTP response is not a guarantee that the form was registered;
// verify all form names and actual entries in the Netlify Forms dashboard.
function setupNetlifyForms(){
  document.querySelectorAll('form[data-netlify="true"]').forEach(form=>{
    const button=form.querySelector('button[type="submit"]');
    const feedback=form.querySelector('.submission-feedback');
    if(!button||!feedback)return;
    let sending=false;
    form.addEventListener('submit',async event=>{
      if(event.defaultPrevented)return;
      event.preventDefault();
      if(sending)return;
      if(!form.reportValidity())return;
      if(form.id==='order-form'){
        const notice=$('selection-feedback');
        if(button.disabled){if(notice)notice.focus();return;}
      }
      sending=true;
      button.disabled=true;
      const original=button.textContent;
      button.textContent='Sending…';
      feedback.hidden=false;
      feedback.className='submission-feedback';
      feedback.textContent='Sending your request…';
      const timeout=new AbortController();
      const timer=setTimeout(()=>timeout.abort(),20000);
      try{
        const data=new FormData(form);
        data.set('form-name',form.getAttribute('name'));
        const response=await fetch('/',{
          method:'POST',
          headers:{'Content-Type':'application/x-www-form-urlencoded'},
          body:new URLSearchParams(data).toString(),
          signal:timeout.signal
        });
        if(!response.ok)throw new Error('HTTP '+response.status);
        const dest=new URL(form.getAttribute('action')||'/thanks.html',location.origin);
        location.assign(dest.pathname+dest.search);
      }catch(error){
        feedback.classList.add('submission-error');
        feedback.textContent='Your request could not be sent. Please try again, or email hello@papernestcookies.com. No order has been confirmed.';
        console.error('Paper Nest form submission failed:',error);
        button.textContent=original;
        button.disabled=false;
        sending=false;
        feedback.focus();
      }finally{clearTimeout(timer)}
    });
  });
}

async function start(){setupNavigation();if($('year'))$('year').textContent=new Date().getFullYear();const [site,cookies,events,pricing]=await Promise.all([getData('/data/site.json',{}),getData('/data/cookies.json',fallbackCookies),getData('/data/events.json',[]),getData('/data/pricing.json',fallbackPricing)]);loadSite(site);renderCookies(cookies);renderEvents(events);setupOrder(cookies,pricing);setupNetlifyForms()}
start();
