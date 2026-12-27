import {gameTimers,watchWindow} from './window.js';
import {createRedactor} from './redactor.js';
import {createRewind} from './rewind.js';
import {createOneMoreRequest} from './night.js';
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
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const timers=gameTimers();
const pending=new Set();
let stage='intro';
function later(ms,fn,{readingTime=false}={}){
 const run=()=>{pending.delete(run);fn();};
 run.cancel=timers.after(reduceMotion&&!readingTime?0:ms,run);
 pending.add(run);
}
const completed=new Set();
const stampKey=id=>'aster.completed.'+id;
function completeStory(id){
 if(completed.has(id))return;
 completed.add(id);
 try{
  window.localStorage.setItem(stampKey(id),'1');
 }catch{
  // Keep the award in memory when the browser blocks storage.
 }
}
const rewind=createRewind({$,icon,setStage,showBadges,reduceMotion,onComplete:()=>completeStory('sarah')});
const night=createOneMoreRequest({timers,$,icon,setStage,showBadges,later,reduceMotion,onComplete:()=>completeStory('alex')});
const red=createRedactor({timers,$,setStage,showBadges,onComplete:()=>completeStory('daniel')});
const alexBadge=$('#alex-badge');
const sarahBadge=$('#sarah-badge');
const danielBadge=$('#daniel-badge');
let activeScan;
const stories=[
 {id:'alex',name:'Alex Morgan',title:'One More Request',start:showNightIntro,video:alexBadge},
 {id:'sarah',name:'Sarah Mitchell',title:'Rewind',start:rewind.start,video:sarahBadge},
 {id:'daniel',name:'Daniel Brooks',title:'The Redactor',start:red.start,video:danielBadge}
];
const reception=$('#reception');
const nightIntro=$('#night-intro');
const nightClock=$('.ah-lines time');
const beginNight=$('.ah-title button');
const badgeHeading=$('#lobby h2');
let hoveredBadge,focusedBadge;
function previewBadge(badge){
 if(stage!=='lobby')return;
 $('.employee.preview')?.classList.remove('preview');
 badge?.classList.add('preview');
 const heading=badge?.dataset.title??(completed.size===stories.length?'All stories completed':'Choose your badge');
 if(badgeHeading.textContent===heading)return;
 badgeHeading.textContent=heading;
 // The opening reveal also covers any preview changes during its fade.
 if(reduceMotion||badgeHeading.getAnimations().some(a=>a.animationName==='reveal'&&a.playState!=='finished'))return;
 badgeHeading.animate([{opacity:0},{opacity:1}],180);
}
function setStage(next){
 if(stage==='briefing'&&next!==stage)rewind.cancelOffice();
 if(stage==='rewind'&&next!==stage)rewind.stop();
 if(stage==='night'&&next!==stage)night.stop();
 if(stage==='redactor'&&next!==stage)red.stop();
 if(stage==='scanning')badgeHeading.getAnimations().forEach(animation=>animation.cancel());
 if(activeScan&&next!=='night-intro'){
  activeScan.pause();
  activeScan.hidden=true;
  activeScan=null;
 }
 if(stage==='arriving')reception.pause();
 for(const run of pending)run.cancel();
 pending.clear();
 // Leave the title behind the laptop while the room fades in.
 if(stage==='night-intro'&&next==='night'){
  nightIntro.inert=true;
  later(1050,()=>nightIntro.hidden=true);
 }else{
  nightIntro.hidden=next!=='night-intro';
  nightIntro.inert=false;
 }
 stage=next;
 document.body.dataset.stage=stage;
 $('#redactor').hidden=stage!=='redactor';
 $('#night').hidden=stage!=='night';
 $('#sarah-stories').hidden=stage!=='rewind';
 $('#lid').hidden=stage!=='rewind';
 $('#briefing').hidden=stage!=='briefing';
 $('#rewind').hidden=stage!=='rewind';
 $('#arrival').hidden=['briefing','rewind','night','redactor'].includes(stage);
 // Keep the final frame behind the menu until the selected clip starts.
 const holdReception=(stage==='lobby'||stage==='scanning')&&reception.ended&&!reception.error;
 $('#play').hidden=!['intro','arriving'].includes(stage);
 $('#entrance').hidden=$('#play').hidden&&!holdReception;
 $('#lobby').hidden=!['lobby','scanning'].includes(stage);
 $('#passes').hidden=stage!=='lobby';
 $('#arrival').inert=!['intro','lobby'].includes(stage);
}
function playIntro(){
 setStage('intro');
 if(reception.currentTime)reception.currentTime=0;
}
function showBadges(){
 setStage('lobby');
 stories.forEach(({id,name,title},i)=>{
  const pass=$('#pass'+i);
  const stamp=$('#stamp'+i);
  const earned=completed.has(id);
  stamp.hidden=!earned;
  pass.setAttribute('aria-label',name+' · '+title+(earned?' · Completed':''));
  if(earned&&!reduceMotion)stamp.animate([
   {scale:1.55,opacity:0},{scale:.95,opacity:1,offset:.75},{scale:1,opacity:1}
  ],{duration:320,delay:250,fill:'backwards'});
 });
 hoveredBadge=focusedBadge=null;
 previewBadge(null);
}
$('#sarah-stories').onclick=showBadges;
function finishArrival(){
 if(stage==='arriving')showBadges();
}
reception.onended=reception.onerror=finishArrival;
$('#play').onclick=()=>{
 if(stage!=='intro')return;
 if(reduceMotion||reception.error)return showBadges();
 setStage('arriving');
 later(9000,finishArrival);
 reception.play().catch(error=>{if(error.name!=='AbortError')finishArrival();});
};
function showNightIntro(){
 setStage('night-intro');
 beginNight.disabled=!reduceMotion;
 if(reduceMotion)return;
 const [hour,minute]=night.time().split(':').map(Number);
 const elapsed=(hour-17)*60+minute;
 nightClock.textContent='17:00';
 later(800,()=>{
  const start=timers.now();
  function tick(){
   const t=Math.min(1,(timers.now()-start)/5500);
   const minutes=17*60+Math.round(elapsed*t*t*(3-2*t));
   nightClock.textContent=Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0');
   if(t<1)later(32,tick);
  }
  tick();
 });
 later(20800,()=>beginNight.disabled=false);
}
beginNight.onclick=()=>{
 if(stage==='night-intro'&&!beginNight.disabled)night.start();
};
function scanBadge(video,proceed){
 if(!video||reduceMotion||video.error)return proceed();
 // A quick selection can interrupt either the opening reveal or a preview.
 const opacity=getComputedStyle(badgeHeading).opacity;
 setStage('scanning');
 badgeHeading.animate([{opacity},{opacity:0}],{duration:450,easing:'ease-in-out',fill:'forwards'});
 activeScan=video;
 function finishScan(){
  if(stage==='scanning'&&activeScan===video)proceed();
 }
 // Keep the moving hand behind the title as it fades in.
 if(video===alexBadge)video.ontimeupdate=()=>{
  if(!video.hidden&&video.duration-video.currentTime<=0.6)finishScan();
 };
 video.onended=video.onerror=finishScan;
 video.onplaying=()=>{
  if(stage!=='scanning'||activeScan!==video)return;
  $('#entrance').hidden=true;
  video.hidden=false;
 };
 video.currentTime=0;
 later(9000,finishScan);
 video.play().catch(error=>{
  if(error.name!=='AbortError')finishScan();
 });
}
stories.forEach(({id,name,title,start,video},i)=>{
 const pass=document.createElement('button');
 pass.id='pass'+i;
 pass.className='employee';
 pass.dataset.title=title;
 const stamp=document.createElement('span');
 stamp.id='stamp'+i;
 stamp.className='completion-stamp';
 try{
  if(window.localStorage.getItem(stampKey(id))==='1')completed.add(id);
 }catch{
  // Storage may be unavailable for an offline file.
 }
 stamp.hidden=true;
 pass.append(stamp);
 pass.onfocus=()=>{focusedBadge=pass;previewBadge(pass);};
 pass.onpointerenter=()=>{hoveredBadge=pass;previewBadge(pass);};
 pass.onblur=()=>{focusedBadge=null;previewBadge(hoveredBadge);};
 pass.onpointerleave=()=>{hoveredBadge=null;previewBadge(focusedBadge);};
 pass.onclick=()=>{
  if(stage==='lobby')scanBadge(video,start);
 };
 $('#passes').append(pass);
});
document.addEventListener('keydown',e=>{
 if($('#window-size').open||e.key!=='Escape'||e.repeat)return;
 if(stage==='night'&&night.phoneOpen()){e.preventDefault();return;}
 if(['intro','arriving','lobby'].includes(stage))playIntro();
 else showBadges();
});
// A page kept in the browser's back/forward cache returns to reception with its stamps.
window.addEventListener('pagehide',e=>{if(e.persisted)playIntro();});
playIntro();
watchWindow($('#window-size'),timers,rewind,reduceMotion);
