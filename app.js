"use strict";
/* TapVibe — original digital business card PWA. Local data in localStorage; published cards + exchange leads sync via /api (Cloudflare KV). */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const TEMPLATES=["Classic","Executive","Luxe","Aurora","Bold","Glass","Bento","Minimal","Midnight","Slate","Studio","Ember"];
const LOGO=`<svg viewBox="0 0 96 96" fill="none" aria-hidden="true"><defs><linearGradient id="tvg" x1="0" y1="0" x2="96" y2="96"><stop stop-color="#2E7CF6"/><stop offset="1" stop-color="#0F3D9E"/></linearGradient></defs><rect x="4" y="4" width="88" height="88" rx="26" fill="url(#tvg)"/><rect x="20" y="30" width="42" height="30" rx="7" fill="#fff"/><rect x="27" y="39" width="16" height="5" rx="2.5" fill="#0F3D9E"/><rect x="27" y="48" width="24" height="4" rx="2" fill="#9CC2FF"/><path d="M63 34c7 5 7 15 0 20" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M72 27c11 9 11 25 0 34" stroke="#8FBBFF" stroke-width="6" stroke-linecap="round"/></svg>`;
const I={
 home:'<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6M18.5 15.4c1.6.7 2.7 2.2 3.1 4.6"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
 qr:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z"/>',
 team:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a3 3 0 0 1 6 0v2M3 13h18"/>',
 palette:'<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.4" fill="currentColor"/><circle cx="12" cy="7.5" r="1.4" fill="currentColor"/><circle cx="15.8" cy="10.5" r="1.4" fill="currentColor"/><path d="M12 21c4 0 3-4 6-4"/>',
 cards:'<rect x="2.5" y="6" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/>',
 scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M3 12h18"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
 link:'<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
 eye:'<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"/><circle cx="12" cy="12" r="3"/>',
 edit:'<path d="M16.5 4.5 19.5 7.5 9 18l-4 1 1-4Z"/>',
 share:'<circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="5.5" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="m8.3 10.8 7.4-4M8.3 13.2l7.4 4"/>',
 x:'<path d="M5 5l14 14M19 5 5 19"/>',
 check:'<path d="m4.5 12.5 5 5 10-11"/>',
 phone:'<path d="M5 3h4l1.5 5L8 10a13 13 0 0 0 6 6l2-2.5 5 1.5v4a2 2 0 0 1-2.2 2A18 18 0 0 1 3 5.2 2 2 0 0 1 5 3Z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9Z"/>',
 pin:'<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.8"/>',
 chat:'<path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L4 21l1.6-4.4A8.5 8.5 0 1 1 21 12Z"/><path d="M8.5 10.5h7M8.5 14h4.5"/>',
 download:'<path d="M12 3v12m0 0 4.5-4.5M12 15 7.5 10.5M4 20h16"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
 nfc:'<path d="M7 8a6 6 0 0 1 0 8M10.5 5.5a10 10 0 0 1 0 13M14 3a14.5 14.5 0 0 1 0 18"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 lead:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4"/>',
 device:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
 office:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
};
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]||""}</svg>`;
const initials=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"?";
const AV_COLORS=["linear-gradient(140deg,#1B5FE0,#07142B)","linear-gradient(140deg,#0E9F6E,#065F46)","linear-gradient(140deg,#F97316,#DB2777)","linear-gradient(140deg,#7C3AED,#312E81)","linear-gradient(140deg,#0891B2,#164E63)","linear-gradient(140deg,#E5484D,#7F1D1D)"];
const avColor=n=>AV_COLORS[[...String(n)].reduce((a,c)=>a+c.charCodeAt(0),0)%AV_COLORS.length];

function seed(){
 const now=Date.now(), d=864e5;
 return {
  activeId:"c1",
  cards:[
   {id:"c1",username:"moinul",name:"Moinul Islam",title:"Founder & Web Creator",company:"Moinul Studio",location:"Noakhali, Bangladesh",bio:"I build fast websites, web apps and browser tools for creators and small brands — demo first, then we build it together.",phone:"+8801618043931",email:"",whatsapp:"+8801618043931",website:"https://moinulstudio.xyz",template:"Classic",accent:"#0F3D9E",photo:"",socials:{facebook:"",instagram:"",linkedin:"",youtube:"",github:"https://github.com/moinul-dev",x:""}},
   {id:"c2",username:"moinul-events",name:"Moinul Islam",title:"Creator — Events Card",company:"TapVibe",location:"Dhaka, Bangladesh",bio:"Tap, scan or open the link — my details save straight to your phone. No app needed on your side.",phone:"+8801618043931",email:"",whatsapp:"+8801618043931",website:"https://tapvibe.moinulstudio.xyz",template:"Aurora",accent:"#0E7C7B",photo:"",socials:{facebook:"",instagram:"",linkedin:"",youtube:"",github:"https://github.com/moinul-dev",x:""}}
  ],
  contacts:[
   {id:uid(),name:"Farhana Rahman",title:"Brand Designer",company:"Studio Fable",email:"farhana@studiofable.example",phone:"+8801700000001",source:"exchanged",note:"Loved the portfolio demo. Send pricing for a landing page.",followUp:"Friday, 9:00 AM",at:now-1*d},
   {id:uid(),name:"Daniel Osei",title:"Content Creator",company:"Osei Media",email:"daniel@oseimedia.example",phone:"+447700900123",source:"swap",note:"Met at creator meetup. Wants a link-in-bio page.",followUp:"",at:now-2*d},
   {id:uid(),name:"Priya Nair",title:"Marketing Lead",company:"BrightCart",email:"priya@brightcart.example",phone:"+919876543210",source:"scanned",note:"Paper card scanned at expo booth.",followUp:"Monday, 10:00 AM",at:now-3*d},
   {id:uid(),name:"Tomás Rivera",title:"Café Owner",company:"Casa Verde",email:"tomas@casaverde.example",phone:"+34600123456",source:"exchanged",note:"Asked about online menu + booking page.",followUp:"",at:now-5*d}
  ],
  analytics:{views:1284,clicks:412,qr:236,vcf:158,exchanges:47,history:[86,112,98,141,126,168,154]},
  eventMode:false,
  team:{name:"Moinul Studio",plan:"Free workspace",seats:3,seatLimit:5,leadSharing:true,inviteCode:"",members:[{id:uid(),name:"Moinul Islam",role:"Owner"},{id:uid(),name:"Farhana Rahman",role:"Designer"},{id:uid(),name:"Daniel Osei",role:"Creator"}],offices:[{id:uid(),name:"Noakhali HQ",city:"Noakhali, Bangladesh"}],events:[{id:uid(),name:"Creator Meetup — Dhaka",when:"Next Friday"}],devices:[{id:uid(),name:"TapVibe NFC Card 01",status:"Ready"}],settings:{company:"Moinul Studio",website:"https://moinulstudio.xyz",supportEmail:"",brandColor:"#0F3D9E"}}
 };
}
let S;
try{S=JSON.parse(localStorage.getItem("tapvibe_v1"))||seed()}catch(e){S=seed()}
const save=()=>{try{localStorage.setItem("tapvibe_v1",JSON.stringify(S))}catch(e){}};
save();
const card=()=>S.cards.find(c=>c.id===S.activeId)||S.cards[0];
const cardUrl=c=>location.origin+"/c/"+encodeURIComponent((c||card()).username);
let view="home", contactFilter="all", contactQuery="", homeQuery="", deferredInstall=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;render()});
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3200)}
async function copyText(txt,msg){try{await navigator.clipboard.writeText(txt);toast(msg||"Copied to clipboard")}catch(e){const ta=document.createElement("textarea");ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();toast(msg||"Copied to clipboard")}}
function bump(k){S.analytics[k]=(S.analytics[k]||0)+1;S.analytics.history[6]++;save()}
/* ---------- cloud sync ---------- */
const tokenKey=u=>"tapvibe_owner_"+u, syncKey=u=>"tapvibe_sync_"+u;
const getToken=u=>{try{return localStorage.getItem(tokenKey(u))||""}catch(e){return""}};
const syncMeta=u=>{try{return JSON.parse(localStorage.getItem(syncKey(u)))||{}}catch(e){return{}}};
const setSyncMeta=(u,m)=>{try{localStorage.setItem(syncKey(u),JSON.stringify(m))}catch(e){}};
function ensureToken(u){
 let t=getToken(u);
 if(!t){const b=new Uint8Array(32);crypto.getRandomValues(b);t=[...b].map(x=>x.toString(16).padStart(2,"0")).join("");
  try{localStorage.setItem(tokenKey(u),t)}catch(e){}}
 return t;
}
async function apiFetch(path,opts,timeoutMs){
 const ctrl=new AbortController();const h=setTimeout(()=>ctrl.abort(),timeoutMs||6000);
 try{return await fetch(path,Object.assign({},opts,{signal:ctrl.signal}))}finally{clearTimeout(h)}
}
async function publishCard(c,opts){
 opts=opts||{};
 const token=ensureToken(c.username);
 try{
  const res=await apiFetch("/api/cards/"+encodeURIComponent(c.username),{method:"PUT",
   headers:{"Content-Type":"application/json","X-Owner-Token":token},body:JSON.stringify(c)});
  const data=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(data.error||("Publish failed ("+res.status+")"));
  setSyncMeta(c.username,{claimed:true,lastSynced:data.updatedAt||new Date().toISOString()});
  if(!opts.silent)toast(data.firstClaim?"Published — /c/"+c.username+" is now claimed by this device ✓":"Synced — visitors now see your latest card ✓");
  return true;
 }catch(e){
  if(!opts.silent)toast(e.name==="AbortError"?"Publish timed out — check your connection and try again.":(e.message||"Publish failed"));
  return false;
 }
}
function autoSync(){const c=card();if(syncMeta(c.username).claimed&&getToken(c.username))publishCard(c,{silent:true}).then(ok=>{if(ok&&view==="design")render()})}
async function fetchCloudCard(u){
 try{
  const res=await apiFetch("/api/cards/"+encodeURIComponent(u),{headers:{"Accept":"application/json"}},4000);
  if(!res.ok)return null;
  const data=await res.json().catch(()=>null);
  return data&&data.card&&data.card.name?data.card:null;
 }catch(e){return null}
}
async function pullLeads(announce){
 let added=0;
 for(const c of S.cards){
  const token=getToken(c.username);
  if(!token||!syncMeta(c.username).claimed)continue;
  try{
   const res=await apiFetch("/api/leads/"+encodeURIComponent(c.username),{headers:{"X-Owner-Token":token}},6000);
   if(!res.ok)continue;
   const data=await res.json().catch(()=>({}));
   for(const lead of (data.leads||[])){
    const dup=S.contacts.some(x=>x.cloudId===lead.id||(lead.phone&&x.phone===lead.phone&&x.name===lead.name&&x.source==="exchanged"));
    if(dup)continue;
    S.contacts.unshift({id:uid(),cloudId:lead.id,name:lead.name||"—",title:"",company:lead.company||"",email:lead.email||"",phone:lead.phone||"",source:"exchanged",note:lead.note||"Exchanged details on my TapVibe card.",followUp:"Tomorrow, 10:00 AM",at:Date.parse(lead.at)||Date.now()});
    added++;
   }
  }catch(e){}
 }
 if(added){save();if(announce)toast(added+" new exchanged contact"+(added>1?"s":"")+" synced ✓");if(!isPublic())render()}
 return added;
}
function greeting(){const h=new Date().getHours();return h<12?"Good morning":h<17?"Good afternoon":"Good evening"}
function sourcePill(s){return s==="exchanged"?'<span class="ledger-tag green">Exchanged on my card</span>':s==="swap"?'<span class="ledger-tag">Card swap</span>':'<span class="ledger-tag amber">Scanned</span>'}
function contactRow(c,full){
 return `<article class="contact"><div class="row"><div class="avatar" style="background:${avColor(c.name)}">${esc(initials(c.name))}</div>
 <div class="grow"><b class="ell" style="display:block">${esc(c.name)}</b><div class="mut small ell">${esc([c.title,c.company].filter(Boolean).join(" · ")||"—")}</div>
 <div class="mut small ell">${esc(c.email||c.phone||"")}</div></div>${sourcePill(c.source)}</div>
 ${c.note?`<p class="small" style="margin-top:11px;line-height:1.55">${esc(c.note)}</p>`:""}
 ${c.followUp?`<div style="margin-top:10px"><span class="ledger-tag amber">${icon("bell")} Follow up ${esc(c.followUp)}</span></div>`:""}
 ${full?`<div class="acts">${c.phone?`<a class="btn soft sm" href="tel:${esc(c.phone)}">${icon("phone")} Call</a>`:""}${c.email?`<a class="btn soft sm" href="mailto:${esc(c.email)}">${icon("mail")} Email</a>`:""}<button class="btn ghost sm" data-edit-contact="${c.id}">${icon("edit")} Edit</button><button class="btn danger sm" data-del-contact="${c.id}">${icon("trash")} Delete</button></div>`:""}
 </article>`;
}
function publicCardHTML(c,preview){
 const soc=Object.entries(c.socials||{}).filter(([,v])=>v);
 const socName={facebook:"Facebook",instagram:"Instagram",linkedin:"LinkedIn",youtube:"YouTube",github:"GitHub",x:"X"};
 const wa=(c.whatsapp||"").replace(/[^\d]/g,"");
 return `<div class="pcard tpl-${esc(c.template.toLowerCase())}" style="--accent:${esc(c.accent||"#0F3D9E")}">
  <div class="cover"></div><div class="body">
  <div class="ava">${c.photo?`<img src="${esc(c.photo)}" alt="${esc(c.name)} profile photo">`:esc(initials(c.name))}</div>
  <h1>${esc(c.name)}</h1>
  <div class="role">${esc([c.title,c.company].filter(Boolean).join(" · "))}</div>
  ${c.location?`<div class="loc">📍 ${esc(c.location)}</div>`:""}
  ${c.bio?`<p class="bio">${esc(c.bio)}</p>`:""}
  <div class="pacts">
   ${c.phone?`<a href="tel:${esc(c.phone)}" data-track="clicks">${icon("phone")}Call</a>`:""}
   ${c.email?`<a href="mailto:${esc(c.email)}" data-track="clicks">${icon("mail")}Email</a>`:""}
   ${wa?`<a href="https://wa.me/${wa}" target="_blank" rel="noopener" data-track="clicks">${icon("chat")}WhatsApp</a>`:""}
   ${c.website?`<a href="${esc(c.website)}" target="_blank" rel="noopener" data-track="clicks">${icon("globe")}Website</a>`:""}
   ${c.location?`<a href="https://www.google.com/maps/search/${encodeURIComponent(c.location)}" target="_blank" rel="noopener" data-track="clicks">${icon("pin")}Map</a>`:""}
  </div>
  ${soc.length?`<div class="socials">${soc.map(([k,v])=>`<a href="${esc(v)}" target="_blank" rel="noopener" data-track="clicks">${socName[k]||k}</a>`).join("")}</div>`:""}
  <div class="pbtns">
   <button class="btn block" id="saveVcf">${icon("download")} Save Contact</button>
   <button class="btn block ghost" id="exchangeBtn">${icon("share")} Exchange Contact</button>
   ${preview?`<button class="btn block soft" data-go="design">${icon("palette")} Change template</button>`:""}
  </div></div></div>`;
}
function qrSVG(text){
 const q=qrcode(0,"M");q.addData(text);q.make();
 const n=q.getModuleCount(),cell=10,pad=30,size=n*cell+pad*2;let rects="";
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))rects+=`<rect x="${pad+c*cell}" y="${pad+r*cell}" width="${cell}" height="${cell}"/>`;
 return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="QR code for ${esc(text)}"><rect width="${size}" height="${size}" fill="#fff"/><g fill="#07142B">${rects}</g></svg>`;
}
function openModal(html,cls){
 $("#modalRoot").innerHTML=`<div class="overlay ${cls||""}" id="overlay"><div class="${cls==="qr-overlay"?"qr-card":"sheet"}" role="dialog" aria-modal="true">${html}</div></div>`;
 $("#overlay").addEventListener("click",e=>{if(e.target.id==="overlay")closeModal()});
 $$("[data-close]").forEach(b=>b.onclick=closeModal);
}
function closeModal(){$("#modalRoot").innerHTML=""}
function sheetHead(title,sub){return `<div class="sheet-head"><div><h2>${title}</h2>${sub?`<p class="sub small">${sub}</p>`:""}</div><button class="x" data-close aria-label="Close">${icon("x")}</button></div>`}
function showQR(){
 const c=card(),url=cardUrl(c);bump("qr");
 openModal(`<div class="brand" style="justify-content:center">${LOGO}<b>Tap<span>Vibe</span></b></div>
 ${c.photo?`<img class="qr-photo" src="${esc(c.photo)}" alt="${esc(c.name)} profile photo">`:""}
 <div class="qr-box">${qrSVG(url)}</div>
 <h2 style="color:#fff;font-size:26px">${esc(c.name)}</h2>
 <p style="color:#C7D9F7;margin:6px 0">${esc([c.title,c.company].filter(Boolean).join(" · "))}</p>
 <p class="url">${esc(url.replace(/^https?:\/\//,""))}</p>
 <p class="small" style="color:#9FB6DA;margin:14px auto;max-width:340px;line-height:1.6">Point a camera at this code — the card opens in any browser, no app needed. This code is generated on your device, so it works with no signal.</p>
 <div style="display:grid;gap:11px;max-width:340px;margin:0 auto">
 <button class="btn block" id="qrShare">${icon("share")} Share card</button>
 <button class="btn block ghost" id="qrNfc">${icon("nfc")} Write to NFC tag</button>
 <button class="btn block dark" data-close>Done</button></div>`,"qr-overlay");
 $("#qrShare").onclick=()=>shareCard();
 $("#qrNfc").onclick=()=>writeNFC(url);
}
async function shareCard(){
 const c=card(),url=cardUrl(c);
 if(navigator.share){try{await navigator.share({title:c.name+" — TapVibe card",text:"Here's my digital business card:",url});bump("clicks");return}catch(e){if(e.name==="AbortError")return}}
 copyText(url,"Card link copied — paste it anywhere");
}
async function writeNFC(url){
 if(!("NDEFReader" in window)){toast("Web NFC needs Chrome on Android — use the QR code or link on this device.");return}
 try{toast("Hold your phone against the NFC tag…");const w=new NDEFReader();await w.write({records:[{recordType:"url",data:url}]});toast("NFC tag written — tapping it now opens your card ✓")}
 catch(e){toast("NFC write didn't finish: "+(e.message||e))}
}
function download(name,content,type){
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function vcard(c){
 const [first,...rest]=c.name.split(" ");
 return ["BEGIN:VCARD","VERSION:3.0",`N:${rest.join(" ")};${first};;;`,`FN:${c.name}`,c.company?`ORG:${c.company}`:"",c.title?`TITLE:${c.title}`:"",c.phone?`TEL;TYPE=CELL:${c.phone}`:"",c.email?`EMAIL:${c.email}`:"",c.website?`URL:${c.website}`:"",c.location?`ADR:;;${c.location};;;;`:"",`URL:${cardUrl(c)}`,"END:VCARD"].filter(Boolean).join("\r\n");
}

/* ---------- views ---------- */
function navHTML(){
 const items=[["home","Home","home"],["contacts","Contacts","users"],["analytics","Analytics","chart"],["design","Design","palette"],["team","Team","team"]];
 return `<aside class="side"><div class="brand">${LOGO}<div><b>Tap<span>Vibe</span></b><small>Your Card, One Tap Away.</small></div></div>
 <nav>${items.map(([v,l,ic])=>`<button data-go="${v}" class="${view===v?"on":""}">${icon(ic)} ${l}</button>`).join("")}
 <button id="sideQR">${icon("qr")} Show QR Code</button></nav><div class="sp"></div>
 <div class="install-box"><b>Take TapVibe anywhere</b>Install it on your home screen — it opens like an app and your QR works offline.
 <button class="btn sm block" id="installBtn" style="margin-top:11px">${icon("download")} Install app</button></div></aside>
 <nav class="bottomnav">
  <button data-go="home" class="${view==="home"?"on":""}">${icon("home")}Home</button>
  <button data-go="contacts" class="${view==="contacts"?"on":""}">${icon("users")}Contacts</button>
  <button class="qr-fab" id="fabQR" aria-label="Show QR code">${icon("qr")}</button>
  <button data-go="analytics" class="${view==="analytics"?"on":""}">${icon("chart")}Analytics</button>
  <button data-go="team" class="${view==="team"?"on":""}">${icon("team")}Team</button></nav>`;
}
function homeHTML(){
 const c=card();
 const recent=[...S.contacts].sort((a,b)=>b.at-a.at).filter(x=>!homeQuery||(x.name+x.email+x.company).toLowerCase().includes(homeQuery.toLowerCase())).slice(0,4);
 const due=S.contacts.filter(x=>x.followUp);
 return `<section class="hero"><div class="hero-grid"><div>
  <div class="eyebrow" style="color:#8FBBFF">${greeting()}, ${esc(c.name.split(" ")[0])}</div>
  <h1 style="margin-top:8px">Your card, one tap away.</h1>
  <p class="sub">Share by QR, NFC tap or link. The person you meet needs no app — your card opens in their browser.</p>
  <div class="search">${icon("search")}<input id="homeSearch" placeholder="Search contacts, companies…" value="${esc(homeQuery)}" aria-label="Search contacts"></div>
  <div class="quick">
   <button id="qCopy">${icon("link")}Copy Link</button>
   <button id="qOpen">${icon("eye")}Open Public Card</button>
   <button id="qQR">${icon("qr")}Show QR Code</button>
   <button data-go="design">${icon("edit")}Edit Card</button>
  </div></div>
  <div class="card-preview">${publicCardHTML(c,true)}</div>
 </div></section>
 <section class="section"><div class="sec-head"><div><h2>Everything in one place</h2><p class="sub small">Design, contacts, numbers and your team.</p></div></div>
 <div class="grid g5">
  ${[["design","palette","Edit Design","12 templates, colours and your details."],["contacts","users","Contacts","Everyone you've met, searchable."],["analytics","chart","Analytics","Views, scans and exchanges."],["design","cards","My Cards",S.cards.length+" card"+(S.cards.length>1?"s":"")+" — switch anytime."],["team","team","Team / Workspace","Members, leads and events."]].map(([v,ic,t,p])=>`<button class="tile" data-go="${v}"><span class="ic">${icon(ic)}</span><b>${t}</b><p>${p}</p></button>`).join("")}
 </div></section>
 <section class="section"><div class="scan-banner"><span class="ic">${icon("scan")}</span>
  <div class="grow"><h2>Scan a paper card</h2><p class="sub small">Snap a photo — TapVibe reads the name, email and phone on your device and saves a contact you can check first.</p></div>
  <button class="btn" id="scanBtn">${icon("scan")} Scan a Card</button></div></section>
 <section class="section"><div class="banner ${due.length?"warn":""}">${icon(due.length?"bell":"check")}<div>${due.length?`You have ${due.length} follow-up${due.length>1?"s":""} waiting — next: <b>${esc(due[0].name)}</b>, ${esc(due[0].followUp)}.`:"You're all caught up — no follow-ups waiting. Nice work."}</div></div></section>
 <section class="section"><div class="sec-head"><h2>Recent contacts</h2><button class="btn soft sm" data-go="contacts">View all ${S.contacts.length}</button></div>
 <div class="list">${recent.length?recent.map(x=>contactRow(x,false)).join(""):'<div class="panel empty">No contacts match that search yet.</div>'}</div></section>
 <div class="contact-actions" aria-label="Contact Moinul Studio"><a class="contact-btn contact-wa" href="https://wa.me/8801618043931?text=Hi%20Moinul%21%20I%20have%20a%20question%20about%20TapVibe." target="_blank" rel="noopener" aria-label="Chat on WhatsApp about TapVibe"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>WhatsApp</a><a class="contact-btn contact-mail" href="mailto:hello@moinulstudio.xyz?subject=Question%20about%20TapVibe&amp;body=Hi%20Moinul%2C%0A%0AI%20have%20a%20question%20about%20TapVibe.%0A%0A" aria-label="Email Moinul Studio about TapVibe"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>Email</a></div>
 <p class="small" style="text-align:center;color:var(--mut);margin:18px 0 6px">Questions: <a href="mailto:hello@moinulstudio.xyz">hello@moinulstudio.xyz</a> · Built by <a href="https://moinulstudio.xyz" target="_blank" rel="noopener">Moinul Studio</a></p>`;
}
function contactsHTML(){
 const list=S.contacts.filter(c=>(contactFilter==="all"||c.source===contactFilter)&&(!contactQuery||(c.name+" "+c.email+" "+c.company).toLowerCase().includes(contactQuery.toLowerCase()))).sort((a,b)=>b.at-a.at);
 return `<div class="eyebrow">Contacts & CRM</div><h1 style="margin-top:6px">Contacts <span style="color:var(--blue2)">${S.contacts.length}</span></h1>
 <p class="sub">Everyone who shared with you, swapped cards or landed here from a scan — with notes and follow-up reminders.</p>
 <section class="section" style="margin-top:24px"><div class="toolbar">
  <div class="search">${icon("search")}<input id="cSearch" placeholder="Search name, email, company…" value="${esc(contactQuery)}"></div>
  <button class="btn" id="scanBtn2">${icon("scan")} Scan a Card</button>
  <button class="btn ghost" id="addContact">${icon("plus")} Add Contact</button>
  <button class="btn ghost" id="exportCsv">${icon("download")} Export CSV</button>
 </div>
 <div class="row" style="margin-top:18px;flex-wrap:wrap"><div class="ledger-tags grow">
  ${[["all","All Sources"],["exchanged","Exchanged on my card"],["swap","Card swaps"],["scanned","Scanned"]].map(([k,l])=>`<button data-filter="${k}" class="${contactFilter===k?"on":""}">${l}</button>`).join("")}
 </div>
 <div class="row" style="gap:10px"><div><b>Event Mode</b><div class="mut small">Fast capture at events</div></div>
 <label class="switch"><input type="checkbox" id="eventMode" ${S.eventMode?"checked":""}><i></i></label></div></div>
 ${S.eventMode?`<div class="banner" style="margin-top:16px">${icon("qr")}<div>Event Mode is <b>on</b> — show your QR, then add each new person in seconds. <button class="btn sm" id="eventQR" style="margin-left:8px">Show QR</button></div></div>`:""}
 <div class="list" style="margin-top:20px">${list.length?list.map(c=>contactRow(c,true)).join(""):'<div class="panel empty">No contacts here yet. Scan a paper card or add one manually.</div>'}</div></section>`;
}
function analyticsHTML(){
 const a=S.analytics,max=Math.max(...a.history,1),days=["Mon","Tue","Wed","Thu","Fri","Sat","Today"];
 const stats=[["Card views",a.views,"eye"],["Link clicks",a.clicks,"link"],["QR opens",a.qr,"qr"],["Contacts saved",a.vcf,"download"],["Exchanges",a.exchanges,"share"]];
 const W=640,H=190,bw=W/7;
 const bars=a.history.map((v,i)=>{const h=Math.round(v/max*(H-46));return `<rect x="${i*bw+16}" y="${H-28-h}" width="${bw-32}" height="${h}" rx="9" fill="${i===6?"#1B5FE0":"#B9D2F7"}"/><text x="${i*bw+bw/2}" y="${H-8}" text-anchor="middle" font-size="13" fill="#5B6B85" font-weight="700">${days[i]}</text><text x="${i*bw+bw/2}" y="${H-36-h}" text-anchor="middle" font-size="13" fill="#0E1B33" font-weight="800">${v}</text>`}).join("");
 const rows=[["Views",a.views],["Link clicks",a.clicks],["QR opens",a.qr],["vCard saves",a.vcf],["Exchanges",a.exchanges]];
 const rmax=Math.max(...rows.map(r=>r[1]),1);
 return `<div class="eyebrow">Analytics</div><h1 style="margin-top:6px">How your card is doing</h1>
 <p class="sub">Counters live on this device and grow with every real view, tap and exchange. Demo history is included so the charts aren't empty on day one.</p>
 <section class="section" style="margin-top:24px"><div class="grid g5">${stats.map(([l,n,ic])=>`<div class="stat"><span class="ic" style="width:42px;height:42px;border-radius:13px;background:#E7EEFC;color:var(--blue);display:flex;align-items:center;justify-content:center;margin-bottom:12px">${icon(ic)}</span><div class="n">${n.toLocaleString()}</div><div class="l">${l}</div></div>`).join("")}</div></section>
 <section class="section"><div class="grid g2">
  <div class="chart"><h3>Activity — last 7 days</h3><p class="mut small" style="margin:4px 0 12px">Views, taps and saves combined.</p><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">${bars}</svg></div>
  <div class="chart"><h3>What people do</h3><p class="mut small" style="margin:4px 0 8px">From first view to a saved contact.</p>
  ${rows.map(([l,n])=>`<div class="bar-row"><span>${l}</span><span class="bar"><i style="width:${Math.round(n/rmax*100)}%"></i></span><b>${n.toLocaleString()}</b></div>`).join("")}
  <p class="notice" style="margin-top:14px">Tip: exchanges are your warmest leads — follow up within a day while the conversation is fresh.</p></div>
 </div></section>`;
}
function teamHTML(){
 const t=S.team;
 const sec=(title,ic,items,addLabel,addId,fmt)=>`<div class="panel"><div class="sec-head" style="margin-bottom:8px"><h3>${title}</h3><button class="btn soft sm" id="${addId}">${icon("plus")} ${addLabel}</button></div>
 ${items.length?items.map(fmt).join(""):'<p class="mut small">Nothing here yet.</p>'}</div>`;
 return `<div class="eyebrow">Built for teams</div><h1 style="margin-top:6px">${esc(t.name)}</h1>
 <p class="sub">One brand for every card — members, offices, leads and events in one console.</p>
 <section class="section" style="margin-top:24px"><div class="grid g4">
  <button class="tile" id="inviteBtn"><span class="ic">${icon("share")}</span><b>Invite</b><p>Generate an invite link for a teammate.</p></button>
  <button class="tile" data-go="contacts"><span class="ic">${icon("users")}</span><b>Contacts</b><p>${S.contacts.length} people in the CRM.</p></button>
  <button class="tile" id="leadsBtn"><span class="ic">${icon("lead")}</span><b>Leads</b><p>${S.contacts.filter(c=>c.source==="exchanged").length} exchanged on your card.</p></button>
  <button class="tile" data-go="analytics"><span class="ic">${icon("chart")}</span><b>Analytics</b><p>Views, scans and exchanges.</p></button>
 </div></section>
 <section class="section"><div class="grid g2">
  <div class="panel"><h3 style="margin-bottom:8px">Overview</h3>
   <div class="kv"><span class="mut">Seats used</span><b>${t.members.length} of ${t.seatLimit}</b></div>
   <div class="kv"><span class="mut">Plan status</span><b>${esc(t.plan)}</b></div>
   <div class="kv"><span class="mut">Lead sharing</span><label class="switch"><input type="checkbox" id="leadSharing" ${t.leadSharing?"checked":""}><i></i></label></div>
   <p class="notice" style="margin-top:10px">Lead sharing ${t.leadSharing?"is on — exchanged contacts are visible to the workspace.":"is off — exchanged contacts stay private to you."}</p></div>
  <div class="panel"><h3 style="margin-bottom:14px">Company settings</h3>
   <div class="field"><label>Company name</label><input id="setCompany" value="${esc(t.settings.company)}"></div>
   <div class="grid2"><div class="field"><label>Website</label><input id="setWebsite" value="${esc(t.settings.website)}"></div>
   <div class="field"><label>Brand colour</label><input id="setColor" type="color" value="${esc(t.settings.brandColor)}" style="height:48px;padding:6px"></div></div>
   <button class="btn" id="saveSettings">${icon("check")} Save settings</button></div>
 </div></section>
 <section class="section"><div class="grid g2">
  ${sec("Members","users",t.members,"Add member","addMember",m=>`<div class="kv"><span><b>${esc(m.name)}</b></span><span class="ledger-tag">${esc(m.role)}</span></div>`)}
  ${sec("Offices","office",t.offices,"Add office","addOffice",o=>`<div class="kv"><span><b>${esc(o.name)}</b></span><span class="mut">${esc(o.city)}</span></div>`)}
  ${sec("Events","cal",t.events,"Add event","addEvent",e=>`<div class="kv"><span><b>${esc(e.name)}</b></span><span class="mut">${esc(e.when)}</span></div>`)}
  ${sec("Devices","device",t.devices,"Add device","addDevice",dv=>`<div class="kv"><span><b>${esc(dv.name)}</b></span><span class="ledger-tag green">${esc(dv.status)}</span></div>`)}
 </div></section>`;
}
function syncStatusText(c){
 const m=syncMeta(c.username);
 if(m.claimed)return "✅ Published — visitors opening "+esc(cardUrl(c).replace(/^https?:\/\//,""))+" see this card."+(m.lastSynced?" Last synced "+esc(new Date(m.lastSynced).toLocaleString())+".":"")+" Saving edits auto-syncs.";
 return "⚠️ Not published yet — visitors only see the starter card. Tap Publish once to claim /c/"+esc(c.username)+" and push your real card to everyone.";
}
function designHTML(){
 const c=card();
 const f=(id,label,val,type)=>`<div class="field"><label>${label}</label><input id="f_${id}" type="${type||"text"}" value="${esc(val||"")}"></div>`;
 return `<div class="eyebrow">Design & details</div><h1 style="margin-top:6px">Make it unmistakably yours</h1>
 <p class="sub">Switch templates anytime — your link and QR code stay exactly the same. The live preview stays on screen while you scroll.</p>
 <div class="design-layout"><div class="design-controls">
 <section class="section" style="margin-top:18px"><div class="sec-head"><h2>My Cards</h2>
 <div class="toolbar"><button class="btn soft sm" id="newCard">${icon("plus")} New card</button><button class="btn ghost sm" id="dupCard">${icon("copy")} Duplicate</button></div></div>
 <div class="ledger-tags">${S.cards.map(x=>`<button data-switch-card="${x.id}" class="${x.id===S.activeId?"on":""}">${x.photo?`<img class="ledger-tag-photo" src="${esc(x.photo)}" alt="">`:""}${esc(x.name)} · /c/${esc(x.username)}</button>`).join("")}</div></section>
 <section class="section"><div class="panel"><h3 style="margin-bottom:16px">Card details</h3>
   <div class="photo-edit">
    <div class="photo-preview">${c.photo?`<img src="${esc(c.photo)}" alt="Your profile photo">`:esc(initials(c.name))}</div>
    <div class="grow"><b>Profile photo</b>
     <p class="sub small">Shows on your public card, dashboard and QR screen. Square-cropped and compressed on your device, then synced when you publish.</p>
     <div class="toolbar" style="margin-top:11px">
      <button class="btn soft sm" id="photoBtn">${icon("plus")} ${c.photo?"Change photo":"Add photo"}</button>
      ${c.photo?`<button class="btn danger sm" id="photoRemove">${icon("trash")} Remove</button>`:""}
     </div>
     <input type="file" id="photoFile" accept="image/*" hidden>
    </div>
   </div>
   <div class="grid2">${f("name","Full name *",c.name)}${f("username","Username (your link) *",c.username)}</div>
   <div class="grid2">${f("title","Job title",c.title)}${f("company","Company",c.company)}</div>
   <div class="grid2">${f("location","Location",c.location)}${f("phone","Phone",c.phone,"tel")}</div>
   <div class="grid2">${f("email","Email",c.email,"email")}${f("whatsapp","WhatsApp number",c.whatsapp,"tel")}</div>
   ${f("website","Website",c.website,"url")}
   <div class="field"><label>Bio</label><textarea id="f_bio" rows="3">${esc(c.bio||"")}</textarea></div>
   <div class="grid2">${f("github","GitHub URL",c.socials.github,"url")}${f("linkedin","LinkedIn URL",c.socials.linkedin,"url")}</div>
   <div class="grid2">${f("facebook","Facebook URL",c.socials.facebook,"url")}${f("instagram","Instagram URL",c.socials.instagram,"url")}</div>
   <div class="grid2">${f("youtube","YouTube URL",c.socials.youtube,"url")}<div class="field"><label>Accent colour</label><input id="f_accent" type="color" value="${esc(c.accent||"#0F3D9E")}" style="height:48px;padding:6px"></div></div>
   <div class="toolbar"><button class="btn" id="saveCard">${icon("check")} Save card</button>
   ${S.cards.length>1?`<button class="btn danger" id="delCard">${icon("trash")} Delete this card</button>`:""}</div>
   <p class="notice" style="margin-top:12px">Your public link: <b>${esc(cardUrl(c))}</b> — it never changes when you switch templates.</p>
   <div style="border-top:1px solid #E3EBFA;margin-top:18px;padding-top:16px">
    <h3 style="margin-bottom:6px">☁️ Cloud sync</h3>
    <p class="sub small" id="syncStatus">${syncStatusText(c)}</p>
    <div class="toolbar" style="margin-top:12px">
     <button class="btn" id="publishBtn">${icon("share")} Publish to cloud / Sync now</button>
     <button class="btn ghost" id="copyKeyBtn">${icon("copy")} Copy owner key</button>
    </div>
    <div class="grid2" style="margin-top:14px">
     <div class="field" style="margin:0"><label>Restore owner key (from another device)</label><input id="restoreKey" placeholder="Paste owner key" autocomplete="off"></div>
     <div class="field" style="margin:0"><label>&nbsp;</label><button class="btn soft block" id="restoreKeyBtn">Restore key</button></div>
    </div>
    <p class="notice" style="margin-top:12px">First publish <b>claims</b> /c/${esc(c.username)} for this device — do it once so nobody else can take the username. Your owner key lives only on this device: copy and keep it safe, because clearing browser data without it loses edit access to this username.</p>
   </div></div></section>
 <section class="section"><div class="sec-head"><div><h2>Choose your template</h2><p class="sub small">Twelve original designs, from classic to ember. Tap one — the preview updates instantly.</p></div></div>
 <div class="tpl-grid">${TEMPLATES.map(t=>`<button class="tpl-pick ${c.template===t?"on":""}" data-template="${t}"><span class="mini mini-${t.toLowerCase()}"><i></i><em></em><em></em></span><b>${t}${c.template===t?" ✓":""}</b></button>`).join("")}</div></section>
 </div>
 <aside class="design-preview" id="designPreview" aria-label="Live card preview">
  <div class="preview-head"><span>👁 Live preview</span><button class="preview-toggle" id="previewToggle" aria-expanded="true">Hide</button></div>
  <div class="card-preview" id="livePreview">${publicCardHTML(c,true)}</div>
 </aside></div>`;
}

/* ---------- profile photo ---------- */
async function processPhoto(file){
 if(!file||!/^image\//.test(file.type)){toast("Please choose an image file");return}
 try{
  toast("Preparing your photo…");
  const bmp=await createImageBitmap(file).catch(()=>null);
  let img=bmp;
  if(!img){img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file)})}
  const side=Math.min(img.width,img.height),sx=(img.width-side)/2,sy=(img.height-side)/2;
  const cv=document.createElement("canvas");cv.width=cv.height=400;
  cv.getContext("2d").drawImage(img,sx,sy,side,side,0,0,400,400);
  let data=cv.toDataURL("image/jpeg",0.85);
  for(const q of [0.7,0.55,0.42]){if(data.length<110000)break;data=cv.toDataURL("image/jpeg",q)}
  card().photo=data;save();render();
  toast("Profile photo updated ✓"+(syncMeta(card().username).claimed?" Syncing to cloud…":" Publish to show it to visitors."));
  autoSync();
 }catch(e){toast("Couldn't read that photo — try another image")}
}
/* ---------- forms & actions ---------- */
function contactForm(existing,prefill){
 const c=existing||Object.assign({name:"",title:"",company:"",email:"",phone:"",note:"",followUp:"",source:"swap"},prefill||{});
 openModal(`${sheetHead(existing?"Edit contact":"Add contact","Saved on this device, ready for follow-up.")}
 <div class="field"><label>Name *</label><input id="cf_name" value="${esc(c.name)}" placeholder="Full name"></div>
 <div class="grid2"><div class="field"><label>Job title</label><input id="cf_title" value="${esc(c.title)}"></div>
 <div class="field"><label>Company</label><input id="cf_company" value="${esc(c.company)}"></div></div>
 <div class="grid2"><div class="field"><label>Email</label><input id="cf_email" type="email" value="${esc(c.email)}"></div>
 <div class="field"><label>Phone</label><input id="cf_phone" type="tel" value="${esc(c.phone)}"></div></div>
 <div class="field"><label>Follow-up reminder</label><input id="cf_follow" value="${esc(c.followUp)}" placeholder="e.g. Friday, 9:00 AM"></div>
 <div class="field"><label>Notes</label><textarea id="cf_note" rows="3" placeholder="Where you met, what they need…">${esc(c.note)}</textarea></div>
 <button class="btn block" id="cf_save">${icon("check")} ${existing?"Save changes":"Save contact"}</button>`);
 $("#cf_save").onclick=()=>{
  const name=$("#cf_name").value.trim();if(!name){toast("Please add a name first");$("#cf_name").focus();return}
  const data={name,title:$("#cf_title").value.trim(),company:$("#cf_company").value.trim(),email:$("#cf_email").value.trim(),phone:$("#cf_phone").value.trim(),followUp:$("#cf_follow").value.trim(),note:$("#cf_note").value.trim()};
  if(existing)Object.assign(existing,data);
  else S.contacts.unshift(Object.assign({id:uid(),source:c.source||"swap",at:Date.now()},data));
  save();closeModal();render();toast(existing?"Contact updated ✓":"Contact saved ✓");
 };
}
function exchangeForm(c){
 openModal(`${sheetHead("Exchange contact","Share your details with "+esc(c.name)+" — only with your consent.")}
 <div class="field"><label>Your name *</label><input id="ex_name" placeholder="Full name"></div>
 <div class="grid2"><div class="field"><label>Email</label><input id="ex_email" type="email"></div>
 <div class="field"><label>Phone</label><input id="ex_phone" type="tel"></div></div>
 <div class="field"><label>Company</label><input id="ex_company"></div>
 <div class="field"><label>Message</label><textarea id="ex_note" rows="2" placeholder="Great meeting you…"></textarea></div>
 <input id="ex_hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
 <label class="check"><input type="checkbox" id="ex_consent"><span>I agree to share these details with ${esc(c.name)} so they can follow up with me.</span></label>
 <button class="btn block" id="ex_send">${icon("share")} Send my details</button>`);
 $("#ex_send").onclick=async()=>{
  const name=$("#ex_name").value.trim();
  if(!name){toast("Please add your name");return}
  if(!$("#ex_consent").checked){toast("Please tick the consent box first");return}
  const lead={name,email:$("#ex_email").value.trim(),phone:$("#ex_phone").value.trim(),company:$("#ex_company").value.trim(),note:$("#ex_note").value.trim(),consent:true,hp:$("#ex_hp").value};
  if(!lead.email&&!lead.phone){toast("Please add an email or phone number");return}
  const btn=$("#ex_send");btn.disabled=true;btn.textContent="Sending…";
  const isOwner=!!getToken(c.username);
  let cloudOk=false,cloudErr="";
  try{
   const res=await apiFetch("/api/leads/"+encodeURIComponent(c.username),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(lead)},6000);
   const data=await res.json().catch(()=>({}));
   cloudOk=res.ok;cloudErr=data.error||"";
  }catch(e){cloudErr="network"}
  if(isOwner){
   S.contacts.unshift({id:uid(),name,title:"",company:lead.company,email:lead.email,phone:lead.phone,source:"exchanged",note:lead.note||"Exchanged details on my TapVibe card.",followUp:"Tomorrow, 10:00 AM",at:Date.now()});
   save();
  }
  bump("exchanges");closeModal();
  if(cloudOk)toast("Details sent — "+c.name.split(" ")[0]+" can now follow up ✓");
  else if(isOwner)toast("Saved on this device, but cloud send failed — check connection.");
  else toast("Couldn't send just now"+(cloudErr&&cloudErr!=="network"?": "+cloudErr:" — check your connection and try again."));
  if(!isPublic())render();
 };
}
function exportCSV(){
 const head="Name,Title,Company,Email,Phone,Source,Follow-up,Notes";
 const q=v=>'"'+String(v||"").replace(/"/g,'""')+'"';
 const rows=S.contacts.map(c=>[c.name,c.title,c.company,c.email,c.phone,c.source,c.followUp,c.note].map(q).join(","));
 download("tapvibe-contacts.csv",[head,...rows].join("\n"),"text/csv");
 toast("CSV downloaded — "+S.contacts.length+" contacts");
}
function parseCardText(text){
 const lines=text.split(/\n/).map(l=>l.trim()).filter(Boolean);
 const email=(text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)||[""])[0];
 const phone=(text.match(/(\+?\d[\d\s\-()]{7,}\d)/)||[""])[0].trim();
 const name=lines.find(l=>/^[A-Za-z][A-Za-z .'-]{2,40}$/.test(l)&&!/@|www|http/i.test(l))||"";
 const company=lines.find(l=>l!==name&&!/[@\d]|www|http/i.test(l)&&l.length>2&&l.length<48)||"";
 return {name,email,phone,company,source:"scanned",note:"Scanned from a paper card."};
}
let ocrBusy=false;
async function scanImage(file){
 if(ocrBusy)return;ocrBusy=true;
 const url=URL.createObjectURL(file);
 openModal(`${sheetHead("Scan a paper card","Reading the card on your device…")}
 <img class="scan-prev" src="${url}" alt="Scanned card preview">
 <p class="sub" id="ocrStatus" style="margin-top:16px"><span class="spin" style="border-color:#C6D8F5;border-top-color:var(--blue)"></span> Loading the free on-device reader (first scan downloads it once)…</p>`);
 try{
  if(!window.Tesseract)await new Promise((res,rej)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";s.onload=res;s.onerror=rej;document.head.appendChild(s)});
  $("#ocrStatus").innerHTML='<span class="spin" style="border-color:#C6D8F5;border-top-color:var(--blue)"></span> Reading text…';
  const {data}=await Tesseract.recognize(file,"eng");
  const found=parseCardText(data.text||"");
  ocrBusy=false;
  if(!found.name&&!found.email&&!found.phone){toast("Couldn't read that card clearly — add the details manually");contactForm(null,{source:"scanned",note:"Paper card scan (typed manually)."});return}
  toast("Card read — check the details, then save");
  contactForm(null,found);
 }catch(e){
  ocrBusy=false;
  toast("The reader couldn't load (needs internet once) — add it manually");
  contactForm(null,{source:"scanned",note:"Paper card (typed manually)."});
 }
}
function simpleAdd(title,label,placeholder,cb){
 openModal(`${sheetHead(title)}<div class="field"><label>${label}</label><input id="sa_input" placeholder="${placeholder}"></div>
 <button class="btn block" id="sa_save">${icon("check")} Add</button>`);
 $("#sa_input").focus();
 $("#sa_save").onclick=()=>{const v=$("#sa_input").value.trim();if(!v){toast("Type something first");return}cb(v);save();closeModal();render();toast("Added ✓")};
}

/* ---------- render & routing ---------- */
function isPublic(){return /^\/c\//.test(location.pathname)||/^#\/c\//.test(location.hash)}
function publicUsername(){
 const m=location.pathname.match(/^\/c\/([^/]+)/)||location.hash.match(/^#\/c\/([^/]+)/);
 return m?decodeURIComponent(m[1]):null;
}
function renderPublic(){
 const uname=publicUsername();
 const c=S.cards.find(x=>x.username.toLowerCase()===String(uname).toLowerCase())||card();
 bump("views");
 /* cloud card wins when reachable — visitors see the owner's latest publish */
 fetchCloudCard(uname).then(cloud=>{
  if(!cloud||!isPublic()||publicUsername()!==uname)return;
  const wrap=$(".pub-wrap");if(!wrap)return;
  const merged=Object.assign({},c,cloud,{id:c.id,socials:Object.assign({},c.socials,cloud.socials)});
  const holder=document.createElement("div");holder.innerHTML=publicCardHTML(merged,false);
  const old=wrap.querySelector(".pcard");if(old)old.replaceWith(holder.firstElementChild);
  bindPublic(merged);
 });
 $("#app").innerHTML=`<div class="pub-wrap">
  <div class="pub-top"><a class="brand" href="/">${LOGO}<b>Tap<span>Vibe</span></b></a><a class="ledger-tag" href="/" style="background:rgba(255,255,255,.14);color:#fff">Get your own card</a></div>
  ${publicCardHTML(c,false)}
  <p class="pub-foot">No app needed — this card opens in any browser.<br>Made with <a href="/">TapVibe</a> · Your Card, One Tap Away.</p></div>`;
 bindPublic(c);
}
function bindPublic(c){
 const sv=$("#saveVcf");if(sv)sv.onclick=()=>{download(c.username+".vcf",vcard(c),"text/vcard");bump("vcf");toast("Contact file downloaded — open it to save ✓")};
 const ex=$("#exchangeBtn");if(ex)ex.onclick=()=>exchangeForm(c);
 $$("[data-track]").forEach(a=>a.addEventListener("click",()=>bump("clicks")));
 $$("[data-go]").forEach(b=>b.onclick=()=>{view=b.dataset.go;location.hash="";history.replaceState(null,"","/");render();scrollTo(0,0)});
}
function render(){
 if(isPublic()){renderPublic();return}
 const views={home:homeHTML,contacts:contactsHTML,analytics:analyticsHTML,team:teamHTML,design:designHTML};
 $("#app").innerHTML=`<div class="shell">${navHTML()}<main class="main">${(views[view]||homeHTML)()}</main></div>`;
 bind();
}
function bind(){
 $$("[data-go]").forEach(b=>b.onclick=()=>{view=b.dataset.go;render();scrollTo(0,0)});
 const on=(id,fn)=>{const el=$(id);if(el)el.onclick=fn};
 on("#fabQR",showQR);on("#sideQR",showQR);on("#qQR",showQR);on("#eventQR",showQR);
 on("#qCopy",()=>copyText(cardUrl(),"Card link copied ✓"));
 on("#qOpen",()=>{location.href="/c/"+encodeURIComponent(card().username)});
 on("#scanBtn",()=>$("#scanFile").click());on("#scanBtn2",()=>$("#scanFile").click());
 on("#installBtn",async()=>{
  if(deferredInstall){deferredInstall.prompt();const r=await deferredInstall.userChoice;if(r.outcome==="accepted")toast("TapVibe installed ✓");deferredInstall=null}
  else toast("In your browser menu choose “Add to Home Screen” / “Install app”.");
 });
 bindPublic(card());
 const hs=$("#homeSearch");if(hs)hs.oninput=()=>{homeQuery=hs.value;const pos=hs.selectionStart;render();const n=$("#homeSearch");n.focus();n.setSelectionRange(pos,pos)};
 const cs=$("#cSearch");if(cs)cs.oninput=()=>{contactQuery=cs.value;const pos=cs.selectionStart;render();const n=$("#cSearch");n.focus();n.setSelectionRange(pos,pos)};
 $$("[data-filter]").forEach(b=>b.onclick=()=>{contactFilter=b.dataset.filter;render()});
 on("#addContact",()=>contactForm(null));
 on("#exportCsv",exportCSV);
 const em=$("#eventMode");if(em)em.onchange=()=>{S.eventMode=em.checked;save();render();toast(em.checked?"Event Mode on — capture fast":"Event Mode off")};
 $$("[data-edit-contact]").forEach(b=>b.onclick=()=>contactForm(S.contacts.find(c=>c.id===b.dataset.editContact)));
 $$("[data-del-contact]").forEach(b=>b.onclick=()=>{const c=S.contacts.find(x=>x.id===b.dataset.delContact);if(confirm("Delete "+c.name+" from contacts?")){S.contacts=S.contacts.filter(x=>x.id!==c.id);save();render();toast("Contact deleted")}});
 /* design */
 $$("[data-template]").forEach(b=>b.onclick=()=>{const y=scrollY;card().template=b.dataset.template;save();render();scrollTo(0,y);toast(b.dataset.template+" template applied — link & QR unchanged ✓");autoSync()});
 on("#previewToggle",()=>{const a=$("#designPreview"),btn=$("#previewToggle");const hid=a.classList.toggle("collapsed");btn.textContent=hid?"Show":"Hide";btn.setAttribute("aria-expanded",String(!hid))});
 on("#photoBtn",()=>$("#photoFile").click());
 const pf=$("#photoFile");if(pf)pf.onchange=()=>{const f=pf.files[0];pf.value="";if(f)processPhoto(f)};
 on("#photoRemove",()=>{card().photo="";save();render();toast("Profile photo removed");autoSync()});
 on("#publishBtn",async()=>{const btn=$("#publishBtn");btn.disabled=true;btn.textContent="Publishing…";const ok=await publishCard(card());if(ok)pullLeads(true);render()});
 on("#copyKeyBtn",()=>copyText(ensureToken(card().username),"Owner key copied — keep it somewhere safe 🔑"));
 on("#restoreKeyBtn",()=>{
  const v=$("#restoreKey").value.trim();
  if(v.length<16){toast("Paste a valid owner key first");return}
  try{localStorage.setItem(tokenKey(card().username),v)}catch(e){}
  setSyncMeta(card().username,{claimed:true,lastSynced:syncMeta(card().username).lastSynced||null});
  toast("Owner key restored — tap Publish to verify and sync ✓");render();
 });
 $$("[data-switch-card]").forEach(b=>b.onclick=()=>{S.activeId=b.dataset.switchCard;save();render();toast("Active card switched")});
 on("#newCard",()=>{const c=JSON.parse(JSON.stringify(card()));c.id=uid();c.username=card().username+"-"+uid().slice(0,4);c.name=card().name;S.cards.push(c);S.activeId=c.id;save();render();toast("New card created — edit its details below")});
 on("#dupCard",()=>{const c=JSON.parse(JSON.stringify(card()));c.id=uid();c.username=card().username+"-copy";S.cards.push(c);S.activeId=c.id;save();render();toast("Card duplicated")});
 on("#delCard",()=>{if(S.cards.length<2)return;if(confirm("Delete this card? Its link will stop matching.")){S.cards=S.cards.filter(x=>x.id!==S.activeId);S.activeId=S.cards[0].id;save();render();toast("Card deleted")}});
 const liveIds=["name","username","title","company","location","phone","email","whatsapp","website","bio"];
 const paintPreview=()=>{const draft=JSON.parse(JSON.stringify(card()));liveIds.forEach(k=>{const e=$("#f_"+k);if(e)draft[k]=e.value});const ac=$("#f_accent");if(ac)draft.accent=ac.value;const lp=$("#livePreview");if(lp)lp.innerHTML=publicCardHTML(draft,true);bindPublic(card())};
 liveIds.forEach(id=>{const el=$("#f_"+id);if(el)el.oninput=paintPreview});
 const acEl=$("#f_accent");if(acEl){acEl.oninput=paintPreview;acEl.onchange=paintPreview}
 on("#saveCard",()=>{
  const c=card(),name=$("#f_name").value.trim(),username=$("#f_username").value.trim().toLowerCase().replace(/[^a-z0-9-]/g,"");
  if(!name||!username){toast("Name and username are required");return}
  if(S.cards.some(x=>x.id!==c.id&&x.username===username)){toast("That username is used by another of your cards");return}
  ["name","title","company","location","phone","email","whatsapp","website","bio"].forEach(k=>c[k]=$("#f_"+k).value.trim());
  c.username=username;c.accent=$("#f_accent").value;
  ["github","linkedin","facebook","instagram","youtube"].forEach(k=>c.socials[k]=$("#f_"+k).value.trim());
  save();render();toast("Card saved — your link is "+cardUrl(c).replace(/^https?:\/\//,""));autoSync();
 });
 /* team */
 on("#inviteBtn",()=>{
  if(!S.team.inviteCode){S.team.inviteCode="TV-"+uid().toUpperCase().slice(0,6);save()}
  const link=location.origin+"/?invite="+S.team.inviteCode;
  openModal(`${sheetHead("Invite a teammate","Share this link — they join the "+esc(S.team.name)+" workspace.")}
  <div class="field"><label>Invite link</label><input id="inv_link" readonly value="${esc(link)}"></div>
  <div class="field"><label>Invite code</label><input readonly value="${esc(S.team.inviteCode)}"></div>
  <button class="btn block" id="inv_copy">${icon("copy")} Copy invite link</button>`);
  $("#inv_copy").onclick=()=>copyText(link,"Invite link copied ✓");
 });
 on("#leadsBtn",()=>{view="contacts";contactFilter="exchanged";render();scrollTo(0,0)});
 const ls=$("#leadSharing");if(ls)ls.onchange=()=>{S.team.leadSharing=ls.checked;save();render();toast(ls.checked?"Lead sharing on":"Lead sharing off")};
 on("#saveSettings",()=>{S.team.settings.company=$("#setCompany").value.trim()||S.team.settings.company;S.team.name=S.team.settings.company;S.team.settings.website=$("#setWebsite").value.trim();S.team.settings.brandColor=$("#setColor").value;save();render();toast("Company settings saved ✓")});
 on("#addMember",()=>simpleAdd("Add member","Member name","e.g. Sara Khan",v=>S.team.members.push({id:uid(),name:v,role:"Member"})));
 on("#addOffice",()=>simpleAdd("Add office","Office name & city","e.g. Dhaka Office — Dhaka",v=>{const[a,b]=v.split("—");S.team.offices.push({id:uid(),name:(a||v).trim(),city:(b||"").trim()})}));
 on("#addEvent",()=>simpleAdd("Add event","Event name & when","e.g. Expo 2026 — March",v=>{const[a,b]=v.split("—");S.team.events.push({id:uid(),name:(a||v).trim(),when:(b||"").trim()})}));
 on("#addDevice",()=>simpleAdd("Add device","Device name","e.g. TapVibe NFC Card 02",v=>S.team.devices.push({id:uid(),name:v,status:"Ready"})));
}
$("#scanFile").addEventListener("change",e=>{const f=e.target.files[0];e.target.value="";if(f)scanImage(f)});
addEventListener("hashchange",render);
render();
if(!isPublic())pullLeads(true);
setTimeout(()=>$("#splash").classList.add("hide"),650);
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("/sw.js").catch(()=>{});
