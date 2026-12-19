import {createRedactor} from './redactor.js';
import {createRewind} from './rewind.js';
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

$('#dock').insertAdjacentHTML('beforeend',['drive','mail','chat','document','calendar'].map(app=>`<button data-app="${app}" aria-label="${appNames[app]||app}" disabled>${icon(app)}</button>`).join(''));
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||resetDialog.open)return;
 if(stage==='night'&&night.phoneOpen()){e.preventDefault();return;}
 if(['night','rewind','briefing','redactor'].includes(stage))showBadges();
 else playIntro();
});
let stage='intro';
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const pending=new Set();
function later(ms,fn,{readingTime=false}={}){
 const id=setTimeout(()=>{pending.delete(id);fn();},reduceMotion&&!readingTime?0:ms);
 pending.add(id);
}
function setStage(next){
 if(stage==='rewind'&&next!==stage)rewind.stop();
 for(const id of pending)clearTimeout(id);
 pending.clear();
 stage=next;
 document.body.setAttribute('data-stage',stage);
 $('#redactor').hidden=stage!=='redactor';
 $('#night').hidden=stage!=='night';
 $('#lid').hidden=stage!=='rewind';
 $('#briefing').hidden=stage!=='briefing';
 $('#rewind').hidden=stage!=='rewind';
 $('#arrival').hidden=['briefing','rewind','night','redactor'].includes(stage);
 $('#title-screen').hidden=stage!=='intro';
 $('#lobby').hidden=!['lobby','scan'].includes(stage);
 $('#chapter').hidden=stage!=='chapter';
 $('#back').hidden=stage!=='lobby';
 $('#arrival').inert=!['intro','lobby'].includes(stage);
}
function playIntro(){
 $('#reset-status').textContent='';
 $('#reset-open').hidden=!rewind.saved()&&!night.saved()&&!red.saved();
 $('#red-continue').hidden=!red.saved();
 $('#night-continue').hidden=!night.saved();
 $('#continue').hidden=!rewind.saved();
 setStage('intro');
}
function showBadges(){
 setStage('lobby');
 preview(0);
}
const stories=[
 {name:'Sarah Mitchell',role:'Commercial lead',id:'00715',title:'The Information Leak',text:'Northstar knows your secret discount. Turn back time and get the offer signed without exposing your limit.'},
 {name:'Alex Morgan',role:'HR specialist',id:'00482',title:'After Hours',text:'One last calendar check before dinner. Your phone lights up. Someone wants to sign in.'},
 {name:'Daniel Brooks',role:'Financial analyst',id:'00396',title:'The Redactor',text:'An external auditor needs three documents. Black out private details while keeping the evidence intact.'}
];
function preview(i){
 if(stage!=='lobby')return;
 stories.forEach((_,n)=>$('#pass'+n).setAttribute('aria-pressed',String(n===i)));
 $('#case-status').textContent=(i===2?red.saved()?'Resume The Redactor':'Scan badge to begin':i===1?night.saved()?'Resume After Hours':'Scan badge to begin':rewind.saved()?rewind.won()?'Review ending':'Resume The Information Leak':'Scan badge to begin');
 $('#story-title').textContent=stories[i].title;
 $('#premise').textContent=stories[i].text;
}
function scanBadge(i=0){
 if(stage!=='lobby')return;
 $('#chapter div').innerHTML=`<h2>${stories[i].title}</h2><span>${stories[i].name}　·　${i===2?red.time():i?night.time():rewind.time()}</span>`;
 document.body.dataset.story=String(i);
 setStage('scan');
 later(1850,()=>{
  setStage('chapter');
  later(2350,()=>{
   if(i===2)return red.start();
   if(i===1)return night.start();
   rewind.start();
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

const rewind=createRewind({$,icon,setStage,showBadges,reduceMotion});
$('#continue').onclick=rewind.start;
$('#back').onclick=playIntro;

const night=createAfterHours({$,icon,setStage,showBadges,later,reduceMotion});
$('#night-continue').onclick=night.start;
const red=createRedactor({$,icon,setStage,showBadges});
$('#red-continue').onclick=red.start;
const danielBox=$('#reset-daniel');
const resetDialog=$('#reset-dialog');
const rewindBox=$('#reset-rewind'), nightBox=$('#reset-night');
$('#reset-open').onclick=()=>{
 rewindBox.checked=rewind.saved();
 nightBox.checked=night.saved();
 danielBox.checked=red.saved();
 for(const box of [rewindBox,nightBox,danielBox])box.parentElement.hidden=!box.checked;
 $('#reset-confirm').disabled=false;
 resetDialog.showModal();
};
resetDialog.onchange=()=>$('#reset-confirm').disabled=!rewindBox.checked&&!nightBox.checked&&!danielBox.checked;
$('#reset-cancel').onclick=()=>resetDialog.close();
$('#reset-confirm').onclick=()=>{
 if(!rewindBox.checked&&!nightBox.checked&&!danielBox.checked)return;
 let failed=false;
 if(rewindBox.checked&&!rewind.reset())failed=true;
 if(danielBox.checked&&!red.reset())failed=true;
 if(nightBox.checked&&!night.reset())failed=true;
 resetDialog.close();
 playIntro();
 $('#reset-status').textContent=failed?'Reset for this session only. Browser storage unavailable.':'Progress reset. Choose Play to start again.';
 $('#play').focus();
};
playIntro();
