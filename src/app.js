import {createPickup} from './pickup.js';
import {createRedactor} from './redactor.js';
import {beats,setbacks,momentOf,checkpoint,resolveAction} from './engine.js';
import {createAfterHours} from './night.js';
const $=selector=>document.querySelector(selector);
const art={
 folder:'<path fill="#f3a322" d="M2 8Q2 5 5 5H13L16 8H28Q30 8 30 10V25H2Z"/><path fill="#ffdb6b" d="M2 9H14L17 7H28Q30 7 30 10V25Q30 27 28 27H4Q2 27 2 25Z"/><path fill="#ffc442" d="M2 14H30V25Q30 27 28 27H4Q2 27 2 25Z"/>',
 drive:'<path fill="#ec9319" d="M1 7Q1 4 4 4H13L16 7H29Q31 7 31 10V23H1Z"/><path fill="#ffda54" d="M1 10H13L16 7H29Q31 7 31 10V24Q31 26 28 26H4Q1 26 1 24Z"/><path fill="#2387ca" d="M5 18H27V27Q27 29 25 29H7Q5 29 5 27Z"/><path fill="#ffd44b" d="M1 13H31V22H20L18 24H14L12 22H1Z"/><path stroke="#124986" stroke-width="1.6" d="M11 25Q16 29 21 25"/>',
 case:'<rect x="5" y="4" width="24" height="25" rx="2" fill="#e1a92d"/><path fill="#ffe877" d="M3 3H28V21L20 29H3Z"/><path fill="#f5bb21" d="M20 29V21H28Z"/><path stroke="#995e17" stroke-width="1.6" d="M8 10H23M8 14H23M8 18H17"/>',
 calendar:'<rect x="3" y="4" width="26" height="25" rx="3" fill="#137dd7"/><path fill="#e6f5ff" d="M5 11H27V27H5Z"/><path stroke="#125492" stroke-width="2" d="M10 2V7M22 2V7"/><text x="16" y="24" text-anchor="middle" fill="#115597" font-weight="bold" font-size="14">19</text>'
};
const appNames={chat:'Microsoft Teams',document:'Word',mail:'Outlook',authenticator:'Microsoft Authenticator',messages:'Messages',contacts:'Contacts',phone:'Phone'};
const icon=id=>appNames[id]?`<span aria-hidden="true" title="${appNames[id]}" class="app-icon brand i-${id}"></span>`:`<span aria-hidden="true" class="app-icon i-${id}"><svg viewBox="0 0 32 32">${art[id]}</svg></span>`;
if(window.matchMedia?.('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
 const glass=$('.glass');
 document.addEventListener('pointermove',e=>{
   glass.style.setProperty('--glint', (0.5-e.clientX/innerWidth)*42+'px');
 });
}

$('#dock').insertAdjacentHTML('beforeend',['drive','mail','chat','document','calendar'].map(app=>'<button>'+icon(app)+'</button>').join(''));
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||resetDialog.open)return;
 if(stage==='night'&&night.phoneOpen()){e.preventDefault();return;}
 if(['night','rewind','redactor'].includes(stage))showBadges();
 else playIntro();
});
let stage='intro';
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const pending=new Set();
function later(ms,fn){
 const id=setTimeout(()=>{pending.delete(id);fn();},reduceMotion?0:ms);
 pending.add(id);
}
function setStage(next){
 for(const id of pending)clearTimeout(id);
 pending.clear();
 stage=next;
 document.body.setAttribute('data-stage',stage);
 $('#redactor').hidden=stage!=='redactor';
 $('#night').hidden=stage!=='night';
 $('#lid').hidden=['night','redactor'].includes(stage);
 $('#rewind').hidden=stage!=='rewind';
 $('#arrival').hidden=['boot','rewind','night','redactor'].includes(stage);
 $('#boot').hidden=['rewind','redactor'].includes(stage);
 $('#title-screen').hidden=stage!=='intro';
 $('#lobby').hidden=!['lobby','scan'].includes(stage);
 $('#chapter').hidden=stage!=='chapter';
 $('#back').hidden=stage!=='lobby';
 $('#arrival').inert=!['intro','lobby'].includes(stage);
}
function playIntro(){
 $('#reset-status').textContent='';
 $('#reset-open').hidden=!timeline&&!night.saved()&&!red.saved();
 $('#red-continue').hidden=!red.saved();
 $('#night-continue').hidden=!night.saved();
 $('#continue').hidden=!timeline;
 setStage('intro');
}
function showBadges(){
 setStage('lobby');
 preview(0);
}
const stories=[
 {name:'Alex Morgan',role:'Commercial lead',id:'00482',title:'The Information Leak',text:'Northstar knows your secret discount. Turn back time and get the offer signed without exposing your limit.'},
 {name:'Sarah Mitchell',role:'HR specialist',id:'00715',title:'After Hours',text:'Three ID badges to print before the weekend. Your phone lights up. Someone wants to sign in.'},
 {name:'Daniel Brooks',role:'Financial analyst',id:'00396',title:'The Redactor',text:'An external auditor needs three documents. Black out private details while keeping the evidence intact.'}
];
function preview(i){
 if(stage!=='lobby')return;
 stories.forEach((_,n)=>$('#pass'+n).setAttribute('aria-pressed',String(n===i)));
 $('#case-status').textContent='Chapter 0'+(i+1)+'   /   '+(i===2?red.saved()?'Resume The Redactor':'Scan badge to begin':i===1?night.saved()?'Resume After Hours':'Scan badge to begin':timeline?timeline.scene==='won'?'Review ending':'Resume Rewind':'Scan badge to begin');
 $('#story-title').textContent=stories[i].title;
 $('#premise').textContent=stories[i].text;
}
function scanBadge(i=0){
 if(stage!=='lobby')return;
 $('#chapter div').innerHTML=`<small>Chapter 0${i+1}</small><h2>${stories[i].title}</h2><span>${stories[i].name}　·　${i===2?red.time():i?night.time():momentOf(timeline?.scene)}</span>`;
 document.body.dataset.story=String(i);
 setStage('scan');
 later(1850,()=>{
  setStage('chapter');
  later(2350,()=>{
   if(i===2)return red.start();
   if(i===1)return night.start();
   setStage('boot');
   later(1400,resumeRewind);
  });
 });
}
stories.forEach(({name,role,id,title},i)=>{
 const pass=document.createElement('button');
 pass.id='pass'+i;
 pass.className='employee';
 pass.setAttribute('aria-label',name+' · '+title+' · Scan badge');
 pass.innerHTML=`<span class="plastic">
  <strong><span class="star"></span> Aster &amp; Co.</strong>
  <span class="photo"></span>
  <b>${name}</b><span>${role}</span>
  <span class="bars"></span><small>EMP &nbsp; ${id}</small>
 </span><span class="availability">Scan badge →</span>`;
 pass.onfocus=()=>preview(i);
 pass.onpointerenter=e=>{if(e.pointerType==='mouse')preview(i);};
 pass.onclick=()=>{preview(i);scanBadge(i);};
 $('#passes').append(pass);
});
$('#play').onclick=showBadges;

$('#continue').onclick=resumeRewind;
$('#back').onclick=playIntro;

// Rewind has its own clock and checkpoints. The original case stays independent.
const rewindKey='aster-6-rewind-v1';
let timeline=null;
try{
 const progress=JSON.parse(localStorage.getItem(rewindKey));
 if(progress&&['opening','won',...Object.keys(beats),...Object.keys(setbacks)].includes(progress.scene))timeline=progress;
}catch{}
const deck=$('#rewind');
function resumeRewind(){playBeat(timeline?.scene||'opening');}
function rwButton(action,label,cls='primary'){
 return `<button class="${cls}" data-rw="${action}">${label}</button>`;
}
function pane(app,title,content){
 return `<article class="rw-pane"><div class="rw-bar">${icon(app)}${title}<span aria-hidden="true">─　 □　 ×</span></div>${content}</article>`;
}
function message(name,body){
 return `<div class="rw-from"><b>${name.split(' ').map(w=>w[0]).join('')}</b><div><strong>${name}</strong><small>${name==='Priya Shah'?'Sales Director · Aster & Co.':'Procurement · Northstar'}</small></div></div><p>${body}</p>`;
}
function resultScene(scene){
 const won=scene==='won', opening=scene==='opening';
 const [,name,body,lesson]=setbacks[scene]||[];
 const email=won?'Signed. €184,000 for the agreed scope and schedule. Looking forward to working together!':opening?'I reopened the proposal this morning. Your note says you can go down 12%. We’ll sign at €161,920.':body;
 const response=won?'You kept the limit in a team file, closed the old link and sent only the two client pages.':opening?'Alex, that was our private limit. We just lost €22,080 of negotiating room.':lesson;
 return `<div class="rw-stack">
 ${pane('mail','Outlook　 /　 Northstar',`<div class="rw-letter"><small>${momentOf(scene)} AM　 /　 INBOX</small><h2>${won?'Agreement signed':opening?'About that 12%…':'Re: Northstar proposal'}</h2>${message(name||'Elena Rossi',email)}</div>`)}
 <div class="rw-toast">${icon('chat')}<div><strong>${opening?'Priya Shah · Teams':won?'What changed':'What happened'}</strong><p>${response}</p></div></div>
 </div>
 <div class="rw-actions">${won?rwButton('restart','↶　Play again')+rwButton('stories','Other stories','secondary'):rwButton('back','◀◀　Rewind to '+momentOf(checkpoint(scene)))}</div>`;
}
function choice(action,title,sub,app='document'){
 return rwButton(action,`${icon(app)}<span><strong>${title}</strong><small>${sub}</small></span>›`,'rw-choice');
}
const pages=['Commercial offer　 €184,000','Delivery schedule　 Jan – Jun','Internal costs　 €104,000'];
function taskScene(scene){
 const [,,prompt]=beats[scene];
 let work;
 if(scene==='note')work=pane('document','Word　 /　 Save note',`
 <blockquote>“Maximum discount for Northstar: 12%.”</blockquote>
 <h3>Where should this note go?</h3>
 ${choice('shared','Northstar proposal.docx','Commercial team + Elena Rossi · Live link')}
 ${choice('private','Negotiation notes.docx','Commercial team · Alex and Priya')}`);
 if(scene==='access')work=pane('drive','Northstar proposal.docx　 /　 Manage access',`
 <h3>Who should have access?</h3>
 ${choice('lock','Only me','Remove everyone except Alex','folder')}
 ${choice('view','Team + Elena','Team can edit · Elena can view','folder')}
 ${choice('team','Commercial team only','Keep team editors · Remove Elena','folder')}`);
 if(scene==='send')work=pane('mail','Outlook　 /　 New message',`
 <h3>To　 Elena Rossi · Northstar</h3>
 <div class="rw-pages">Export selected pages as PDF
 ${pages.map((p,i)=>`<label><input type="checkbox" checked value="${i}">${p}</label>`).join('')}</div>
 <details><summary>Preview attachment</summary><div id="rw-preview"></div></details>
 ${rwButton('deliver','Send proposal.pdf　➤')}`);
 return `<div class="rw-work">${pane('chat','Microsoft Teams',message('Priya Shah',prompt))}${work}</div>`;
}
function playBeat(scene){
 setStage('rewind');
 timeline={scene};
 try{localStorage.setItem(rewindKey,JSON.stringify(timeline));}catch{}
 const step=Object.keys(beats).indexOf(scene);
 const title=beats[scene]?.[1]||(scene==='won'?'Deal closed.':scene==='opening'?'The Northstar call':'A different outcome');
 $('#clock').textContent=momentOf(scene)+'\n19/11/2026';
 $('#remaining').textContent=momentOf(scene)==='10:07'?'Meeting in progress':'Call at 10:07';
 deck.innerHTML=`<div class="rw-board">
 <div class="rw-top">${rwButton('stories','←　Stories','secondary')}<span>ASTER　 /　 NORTHSTAR</span><time>${momentOf(scene)} AM</time></div>
 <div class="rw-scene">
 <header><small>${step>=0?'STEP 0'+(step+1)+'　 /　 03':scene==='won'?'TIMELINE RESTORED':'THE INFORMATION LEAK'}</small>
 <h1 tabindex="-1">${title}</h1></header>
 ${step<0?resultScene(scene):taskScene(scene)}</div></div>`;
 if(scene==='send')previewPdf();
 deck.querySelector('h1').focus({preventScroll:true});
}
function selectedPages(){
 return [...deck.querySelectorAll('input:checked')].map(el=>Number(el.value));
}
function previewPdf(){
 const selected=selectedPages();
 $('#rw-preview').innerHTML=selected.map(i=>pages[i]).join('<br>')||'No pages selected';
 deck.querySelector('[data-rw=deliver]').disabled=!selected.length;
}
function spinBack(){
 const target=checkpoint(timeline.scene);
 const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
 const from=minutes(momentOf(timeline.scene)),to=minutes(momentOf(target));
 if(reduceMotion)return playBeat(target);
 deck.querySelector('.rw-board').inert=true;
 deck.insertAdjacentHTML('beforeend',`<div class="rw-spin"><div><small>◀◀　 R E W I N D</small><time></time></div><em>You have another chance.</em>${rwButton('skip','Skip　→','secondary')}</div>`);
 const clock=deck.querySelector('.rw-spin time');
 const start=performance.now();
 function frame(now){
  if(!clock.isConnected||stage!=='rewind')return;
  const t=Math.min(1,(now-start)/2050);
  const m=Math.round(from+(to-from)*(.5-.5*Math.cos(t*Math.PI)));
  clock.textContent=[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':');
  $("#clock").textContent=clock.textContent+"\n19/11/2026";
  $("#remaining").textContent="Rewinding…";
  if(t<1)requestAnimationFrame(frame);
 }
 frame(start);
 later(3550,()=>playBeat(target));
}
deck.onchange=previewPdf;
deck.onclick=e=>{
 const action=e.target.closest('[data-rw]')?.dataset.rw;
 if(!action)return;
 if(action==='stories')return showBadges();
 if(action==='back')return spinBack();
 if(action==='skip')return playBeat(checkpoint(timeline.scene));
 playBeat(resolveAction(action,selectedPages()));
};
const night=createAfterHours({$,icon,setStage,showBadges,later,createPickup,reduceMotion});
$('#night-continue').onclick=night.start;
const red=createRedactor({$,icon,setStage,showBadges});
$('#red-continue').onclick=red.start;
const danielBox=$('#reset-daniel');
const resetDialog=$('#reset-dialog');
const alexBox=$('#reset-alex'), sarahBox=$('#reset-sarah');
$('#reset-open').onclick=()=>{
 alexBox.checked=!!timeline;
 sarahBox.checked=night.saved();
 danielBox.checked=red.saved();
 for(const box of [alexBox,sarahBox,danielBox])box.parentElement.hidden=!box.checked;
 $('#reset-confirm').disabled=false;
 resetDialog.showModal();
};
resetDialog.onchange=()=>$('#reset-confirm').disabled=!alexBox.checked&&!sarahBox.checked&&!danielBox.checked;
$('#reset-cancel').onclick=()=>resetDialog.close();
$('#reset-confirm').onclick=()=>{
 if(!alexBox.checked&&!sarahBox.checked&&!danielBox.checked)return;
 let failed=false;
 if(alexBox.checked){
  timeline=null;
  try{localStorage.removeItem(rewindKey);}catch{failed=true;}
 }
 if(danielBox.checked&&!red.reset())failed=true;
 if(sarahBox.checked&&!night.reset())failed=true;
 resetDialog.close();
 playIntro();
 $('#reset-status').textContent=failed?'Reset for this session only. Browser storage unavailable.':'Progress reset. Choose Play to start again.';
 $('#play').focus();
};
playIntro();
