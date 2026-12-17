'use strict';
const byId=id=>document.getElementById(id);
function escapeICS(value){return String(value??'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');}
// RFC 5545 lines are folded at 75 octets, without splitting UTF-8 characters.
function foldICS(line){const encoder=new TextEncoder();let bytes=0,out='';for(const ch of line){const size=encoder.encode(ch).length;if(bytes+size>75){out+='\r\n ';bytes=1;}out+=ch;bytes+=size;}return out;}
function pacificInstant(date,time){
 const desired=date+'T'+time+':00';const naive=Date.parse(desired+'Z');if(!Number.isFinite(naive))throw Error('Choose a valid date and time.');
 const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const matches=[];for(const offset of [7,8]){const candidate=naive+offset*3600000;const parts=Object.fromEntries(formatter.formatToParts(new Date(candidate)).map(p=>[p.type,p.value]));if(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`===desired)matches.push(candidate);}
 if(matches.length!==1)throw Error(matches.length?'This time is ambiguous because clocks change. Choose another time.':'This time does not exist in Pacific time. Choose another time.');return matches[0];
}
// Use explicit Pacific local timestamps and a matching timezone definition, not UTC display timestamps.
const pacificZone=['BEGIN:VTIMEZONE','TZID:America/Los_Angeles','X-LIC-LOCATION:America/Los_Angeles','BEGIN:DAYLIGHT','DTSTART:20070311T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU','TZOFFSETFROM:-0800','TZOFFSETTO:-0700','TZNAME:PDT','END:DAYLIGHT','BEGIN:STANDARD','DTSTART:20071104T020000','RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU','TZOFFSETFROM:-0700','TZOFFSETTO:-0800','TZNAME:PST','END:STANDARD','END:VTIMEZONE'];
function pacificStamp(n){const f=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});const p=Object.fromEntries(f.formatToParts(new Date(n)).map(x=>[x.type,x.value]));return p.year+p.month+p.day+'T'+p.hour+p.minute+p.second;}
function makeICS(event){const start=pacificInstant(event.date,event.time),duration=Number(event.duration);if(!Number.isInteger(duration)||duration<1||duration>1440)throw Error('Choose a valid duration.');const stamp=n=>new Date(n).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');const uid=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);const alarms=[];for(const value of new Set([event.alertFirst,event.alertSecond])){if(!['15','30','60','720','1440','2880'].includes(String(value)))continue;const trigger=value==='1440'?'-P1D':value==='2880'?'-P2D':'-PT'+Number(value)+'M';alarms.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:'+trigger,'DESCRIPTION:'+escapeICS(event.title),'END:VALARM');}return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Paper Nest Cookies//Order Calendar//EN','CALSCALE:GREGORIAN',...pacificZone,'BEGIN:VEVENT','UID:'+uid+'@papernestcookies.com','DTSTAMP:'+stamp(Date.now()),'DTSTART;TZID=America/Los_Angeles:'+pacificStamp(start),'DTEND;TZID=America/Los_Angeles:'+pacificStamp(start+duration*60000),'SUMMARY:'+escapeICS(event.title),'LOCATION:'+escapeICS(event.location),'DESCRIPTION:'+escapeICS(event.notes),...alarms,'END:VEVENT','END:VCALENDAR'].map(foldICS).join('\r\n')+'\r\n';}
function setup(){const status=byId('status');let payload;try{const fragment=location.hash.slice(1);if(!fragment||fragment.length>100000)throw Error();payload=JSON.parse(decodeURIComponent(fragment));if(!payload||typeof payload.title!=='string'||!payload.title.trim()||typeof payload.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(payload.date)||typeof payload.location!=='string'||typeof payload.notes!=='string')throw Error();}catch(e){status.textContent='No valid order details were supplied. Open the private calendar link in your order notification again.';return;}
 try{history.replaceState(null,'',location.pathname);}catch(e){} // remove private details from the visible address bar
 byId('event-time').value='13:00';byId('event-alert-first').value='1440';byId('event-alert-second').value=(payload.method==='Delivery'||(!payload.method&&payload.title.includes('Delivery')))?'60':'15';byId('event-title').value=payload.title;byId('event-date').value=payload.date;byId('event-location').value=payload.location;byId('event-notes').value=payload.notes;byId('calendar-form').hidden=false;
 const draftFields={title:'event-title',date:'event-date',time:'event-time',duration:'event-duration',alertFirst:'event-alert-first',alertSecond:'event-alert-second',location:'event-location',notes:'event-notes'};
 if(payload.calendarDraft&&typeof payload.calendarDraft==='object'){
  for(const [key,id] of Object.entries(draftFields)){const value=payload.calendarDraft[key];if(typeof value==='string'&&value.length<=12000)byId(id).value=value;}
 }
 const back=byId('back-to-management');
 if(payload.management?.v===1&&payload.management.receipt){
  back.hidden=false;back.addEventListener('click',()=>{
   const calendarDraft=Object.fromEntries(Object.entries(draftFields).map(([key,id])=>[key,byId(id).value]));
   const bytes=new TextEncoder().encode(JSON.stringify({...payload.management,calendarDraft}));
   const encoded=btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
   if(encoded.length>50000){status.textContent='The calendar notes are too long to carry back. Shorten them or reopen your original order email.';return;}
   location.assign(new URL('/order-management.html',location.origin).href+'#'+encoded);
  });
 }
 byId('calendar-form').addEventListener('submit',event=>{event.preventDefault();try{const data={title:byId('event-title').value,date:byId('event-date').value,time:byId('event-time').value,duration:byId('event-duration').value,alertFirst:byId('event-alert-first').value,alertSecond:byId('event-alert-second').value,location:byId('event-location').value,notes:byId('event-notes').value};const ics=makeICS(data);const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='Paper-Nest-Cookie-Order.ics';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent='Calendar file created. Open it and choose Add to save the event. Nothing has been added automatically.';}catch(e){status.textContent=e.message||'Could not create the calendar file.';}});
}
setup();
