import {newMorning,readRewind,openFile,advanceNotes,noteText,deskTime,leakTiming,holdDuration} from './engine.js';

const proposalName='Commercial Proposal.docx',notesName='Internal Negotiation Notes.docx';
const shapes={
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 share:'M13 3l8 7-8 7v-4Q5 13 3 21 2 7 13 7Z',
 people:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20v-2q0-4 7-4t7 4v2M16 5q6 2 0 6M18 14q4 0 4 5',
 link:'M10 14l4-4M7 12l-2 2a4 4 0 0 0 6 6l3-3M10 7l3-3a4 4 0 0 1 6 6l-2 2',
 mail:'M2 5h20v14H2zM2 6l10 7 10-7',
 calendar:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2',
 trash:'M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7M14 10v7',
 flag:'M5 21V4q4-3 8 0t7 0v10q-4 3-7 0t-8 0',
 send:'M3 3l19 9-19 9 2-9ZM5 12h17',
 file:'M5 2h10l4 4v16H5zM14 2v5h5M9 12h6M9 16h6',
 copy:'M9 8h11v13H9zM5 16H4V3h11v2',
 edit:'M3 21l1-5L18 2l4 4L8 20ZM15 5l4 4',
 comment:'M3 4h18v13H9l-5 4v-4H3zM7 9h10M7 12h7',
 cloud:'M6 18a4.5 4.5 0 0 1-1-9 7 7 0 0 1 13 1 4 4 0 1 1 0 8Z',
 save:'M4 3h13l4 4v14H4ZM8 3v6h8V3M8 21v-8h9v8',
 home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
 view:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 paste:'M8 5H4v16h16V5h-4M8 3h8v4H8ZM8 11h8M8 15h8',
 back:'M10 5l-7 7 7 7M3 12h18',
 rewind:'M2 12l9-7v14ZM12 12l9-7v14Z'
};
const glyph=name=>`<svg class="rw-glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[name]}"/></svg>`;
const face=name=>`<span aria-hidden="true" class="rw-face rw-${name}">${name==='sarah'?'SM':name[0].toUpperCase()}</span>`;
const control=(id,label,cls='')=>`<button data-rw="${id}" class="${cls}">${label}</button>`;
const docIcon='<span class="rw-fileicon"><b>W</b></span>';
const greeting="Morning Sarah! I'm finishing up our negotiation notes.";
const finance="Finance just got back to me. I'll add the approved limit to our notes.";
const blocked="I can’t edit our notes anymore. Can you give me editing access again?";

function briefing(icon){
 const partners=`<div class="rw-partners"><b><i class="star"></i> Aster &amp; Co.</b><div class="rw-thread"></div><b><i>✧</i> Northstar</b></div>`;
 return `<div class="rw-narrative">
  <p>Aster &amp; Co. is negotiating a contract <br>with Northstar.</p>
  <p>Both companies have been exchanging <br>commercial documents.</p>
  <p>Yesterday, you shared a folder with <br>Elena Rossi from Northstar.</p>
  <p>At the time, it contained only <br>the commercial proposal.</p>
  <p>This morning, your colleague Priya <br>added a new document.</p>
 </div>
 <div class="rw-exchange">${partners}${[1,2,3].map(()=>icon('document')).join('')}</div>
 <div class="rw-share-art">
  <div class="rw-folder"><i>${glyph('people')}</i><b>Northstar</b></div>
  <div class="rw-recipient"><div class="rw-thread"></div>${face('elena')}<b>Elena Rossi</b></div>
  <div class="rw-contents"><div>${docIcon}${proposalName}</div><div>${docIcon}${notesName}</div></div>
 </div>
 <div class="rw-title"><h1>The Information Leak</h1><p>Sarah Mitchell <span>·</span> Commercial Lead <span>·</span> Aster &amp; Co.</p>
 ${control('begin','Click to begin　→')}</div>`;
}

function toast(icon,text,word=false){
 return `<aside class="rw-notice" role="status"><header>${icon(word?'document':'chat')} Microsoft ${word?'Word':'Teams'}<span>···</span>${control('dismiss','×')}</header>
 <div>${face(word?'elena':'priya')}<div><strong>${word?'Elena Rossi':'Priya Shah'}</strong><p>${text}</p></div></div></aside>`;
}
const systemButtons='<span class="rw-controls">─　　 □　　 ×</span>';
function explorer(icon){
 const files=[['proposal',proposalName,'08:41','84'],['notes',notesName,'08:53','32']];
 return `<article class="rw-explorer rw-window">
 <header><span>${icon('folder')}Northstar <i>×</i></span> ＋ ${systemButtons}</header>
 <div class="rw-path">${glyph('back')} →　 ↑　 ⟳
  <div>${glyph('cloud')} OneDrive – Aster &amp; Co.　 › Commercial　 › Northstar</div>
  <label><input type="search" aria-label="Search Northstar" placeholder="Search Northstar">${glyph('search')}</label></div>
 <div class="rw-command">⊕  New ﹀ <i></i> ✂ ${['copy','paste','edit','share','trash'].map(glyph).join('')} <i></i> ⇅ Sort ﹀　 ☰ View ﹀ <i></i> ••• <span>▤　Details</span></div>
 <div class="rw-browser">
 <aside>${glyph('home')} Home<br> <span>▧</span> Gallery<br>
 <b>⌄ ${glyph('cloud')} Sarah – Aster &amp; Co.</b>
 <div>⌄ ${icon('folder')} Commercial<div class="rw-here">${icon('folder')} Northstar</div></div>
 <hr>▣　 Desktop<br> ↓　 Downloads<br> ${glyph('file')} Documents<br> ▧　 Pictures<br> ♫　 Music<br> ▷　 Videos<hr> ›　This PC<br> ›　Network</aside>
 <section><div class="rw-row"><span>Name</span><span>Status</span><span>Date modified</span><span>Type</span><span>Size</span></div>
 ${files.map(([id,name,date,size])=>control(id,`<span>${docIcon}${name}</span><span>${glyph('cloud')}</span><span>Today, ${date} AM</span><span>Microsoft Word D…</span><span>${size} KB</span>`,'rw-row')).join('')}
 <p hidden>No items match your search.</p></section></div>
 <div class="rw-filebar"><span>2 items</span> <b>☰　▧</b></div>
 </article>`;
}
function opening(icon){
 return `<div class="rw-opening">
 <article class="rw-letter">
 <header>${icon('mail')} Outlook　 /　 Northstar ${systemButtons}</header>
 <section>
 <div class="rw-stamp">10:07 AM　 /　 Inbox</div>
 <h2>Re: Commercial proposal</h2>
 <div class="rw-sender"><span class="rw-face" aria-hidden="true">ER</span><div><strong>Elena Rossi</strong><br>Procurement · Northstar</div></div>
 <p>Hi Sarah,</p>
 <p>I noticed your team has approved a maximum discount of 12%.</p>
 <p>If you can apply that discount, we're ready to sign today.</p>
 <p>Best,<br>Elena</p>
 </section></article>
 <aside class="rw-notifications" role="status" hidden>${icon('chat')}<div><strong>Priya Shah · Teams</strong>
 <p>Sarah, how does she know about that? That was strictly confidential.</p></div></aside>
 <div class="rw-prompt" hidden>${control('hold','<span>'+glyph('rewind')+'</span>Hold to rewind','rw-hold')}</div>
 </div>`;
}

function outlook(icon){
 const mail=[
 ['Elena Rossi','Re: Commercial proposal','We’ve reviewed your proposal…','10:07 AM'],
 ['Priya Shah','Re: November forecast','Thanks, I’ll have a look after the call.','9:28 AM'],
 ['Aster & Co.','Weekly news','Welcome to the latest edition of…','9:12 AM'],
 ['Ben Watson','Team lunch','Shall we book the same place?','8:33 AM'],
 ['Commercial Team','Quarterly review','The meeting room has changed.','Yesterday'],
 ['IT Service Desk','Office maintenance','On Friday evening we’ll be…','Yesterday']
 ];
 return `<article class="rw-outlook rw-window">
 <header>${icon('mail')} Outlook <div>${glyph('search')} Search</div>${face('sarah')}${systemButtons}</header>
 <div class="rw-tabs">☰　 <b>Home</b>　 View　 Help</div>
 <div class="rw-command"><b>${glyph('mail')} New mail　⌄</b>${glyph('trash')} Delete　 ▣ Archive <i></i> ↶ Reply　 ↶ Reply all　 ➜ Forward <i></i> ${glyph('flag')} Flag　 ◷ Snooze　 •••</div>
 <div class="rw-inbox">
 <aside>${icon('mail')}${icon('calendar')}${glyph('people')}${icon('document')}${icon('chat')}</aside>
 <section><strong>⌄　Favorites</strong><b>${glyph('mail')} Inbox</b>${glyph('file')} Drafts<br>${glyph('send')} Sent Items<br>${glyph('trash')} Deleted Items<hr>
 <strong>⌄　Sarah Mitchell</strong>${glyph('mail')} Inbox<br>▣　 Archive<br>${glyph('flag')} Flagged<br>⏱　 Snoozed</section>
 <div class="rw-mail-list"><strong>Inbox　　 <small>☰　 ⇅</small></strong><div>⌄　 Today</div>
 ${mail.map(([name,subject,line,time],i)=>`<section class="${i===0?'rw-new':''}">${i===0?face('elena'):'<span class="rw-face">'+name[0]+'</span>'}<div><b>${name}</b><time>${time}</time><div>${subject}</div><small>${line}</small></div></section>`).join('')}</div>
 <div class="rw-reader">
 <div class="rw-new"><h2>Re: Commercial proposal</h2>
 <article><header>${face('elena')}<div><strong>Elena Rossi &lt;elena.rossi@northstar.example&gt;</strong><div>To:　Sarah Mitchell</div></div><span>↶　 ↶　 ➜　 ···<br>10:07 AM</span></header>
 <div class="rw-pdf">Signed Agreement.pdf　⌄</div>
 <p>Hi Sarah,</p>
 <p>We've reviewed your proposal and we're happy to proceed at the agreed price.</p><p>You'll find the signed agreement attached.</p>
 <p>Best,<br>Elena</p><div class="rw-signature">✧　NORTHSTAR <small>Elena Rossi　 /　 Procurement</small></div></article></div></div>
 </div></article>`;
}

function wordWindow(icon,notes){
 const rows=notes?[['Proposed contract value','€184,000'],['Delivery period','6 weeks'],['Payment terms','30 days']]:
 [['Implementation & configuration','€128,000'],['Training & onboarding','€36,000'],['Support & maintenance','€20,000'],['Total contract value','€184,000']];
 return `<article class="rw-word rw-window">
 <header>${icon('document')} AutoSave <i></i> ${glyph('save')} ↶　↷　 ${notes?notesName:proposalName}　 ·　Saved ${glyph('cloud')}
 <div>${glyph('search')} Search</div>${face('sarah')}
 <div class="rw-caption"><button data-rw="files" aria-label="Minimize">─</button><button data-rw="resize" aria-label="Restore or maximize">□</button><button data-rw="files" aria-label="Close document">×</button></div></header>
 <div class="rw-tabs">File <b>Home</b> Insert Draw Design Layout References Mailings Review View Help
 <div class="rw-presence"></div>${control('comments',glyph('comment')+' Comments')}<span>${glyph(notes?'edit':'view')} ${notes?'Editing':'Viewing'} ﹀</span>
 ${notes?control('share',glyph('share')+' Share ﹀','rw-blue') :''}</div>
 <div class="rw-ribbon">
 <div>${glyph('paste')} Paste ﹀</div><div>✂　${glyph('copy')}　 ♧</div>
 <div><span>Aptos　　　　　　　　　 ﹀</span> <span>12　﹀</span> A⁺ A⁻</div>
 <div><b>B</b>　<em>I</em>　<u>U</u>　<s>ab</s>　 <mark>ab</mark>　 <strong>A</strong> ﹀</div>
 <div>☷ ﹀　☰ ﹀　 ≡　 ¶　 ⇅ ﹀</div>
 <div><span>Normal　　 ﹀</span></div><div>${glyph('search')} Find ﹀</div><div>♩ Dictate</div><div>${glyph('edit')} Editor</div> ···
 </div>
 <div class="rw-canvas">
 <div class="rw-paper">
 <div class="rw-letterhead"><b><i class="star"></i> Aster &amp; Co.</b><span>${notes?'Confidential · Internal use only':'Prepared for Northstar'}</span></div>
 <h1>${notes?'Internal Negotiation Notes':'Commercial Proposal'}</h1>
 <div class="rw-subtitle">Northstar — Commercial Agreement</div>
 <table><thead><tr><th>${notes?'Contract details':'Services'}</th><th>${notes?'Terms':'Price'}</th></tr></thead><tbody>
 ${rows.map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</tbody></table>
 ${notes?`<h2>Negotiation strategy</h2>
 <p>Northstar is expected to request a reduction in the proposed price.</p>
 <p id="rw-sentence"></p><h2 id="rw-heading"></h2><p id="rw-limit"></p>`:
 `<h2>Delivery schedule</h2>
 <p>Implementation begins on 23 November 2026. We will deliver the completed system by 4 January 2027, six weeks after the start date.</p>
 <h2>Payment terms</h2><p>Payment is due within 30 days of the invoice date. This offer is valid until 30 November 2026.</p>`}
 </div></div>
 <div class="rw-status">Page 1 of 1　　 English (United Kingdom)　　 Accessibility: Good to go<span>▣　　 ▤　　 − ━━━●━━━━ ＋　　 100%</span></div>
 <div class="rw-over"></div></article>`;
}

const roleLabels={view:'Can view',edit:'Can edit',none:'Access removed'};
function accessPanel(state,menu){
 const close=control('close','×','rw-close');
 if(menu==='share')return `<div class="rw-pop rw-menu">${control('invite',glyph('share')+' Share…')}${control('copy',glyph('link')+' Copy Link')}${control('people',glyph('people')+' Manage Access')}</div>`;
 if(menu==='comments')return `<div class="rw-pop"><h3>Comments ${close}</h3>No comments yet.</div>`;
 if(menu==='copy')return `<div class="rw-pop"><h3>Link copied ${close}</h3>Only people who already have access can use this link.</div>`;
 const person=(name,title,org)=>{
  const role=state[name];
  const options=menu===name?`<div class="rw-options">${['edit','view','none'].map(r=>control(name+'-'+r,
   glyph({edit:'edit',view:'view',none:'trash'}[r])+(r==='none'?'Remove access':roleLabels[r])+(r===role?'　✓':''))).join('')}</div>`:'';
  return `<div class="rw-person">${face(name)}<div><strong>${title}</strong><small>${org}</small>
   ${name==='elena'&&role!=='none'?'<small>Access through Northstar folder</small>':''}</div>
   ${role?control(name,roleLabels[role]+' ﹀'):'Owner'}${options}</div>`;
 };
 if(menu==='invite')return `<div class="rw-pop"><h3>Share “${notesName}” ${close}</h3><p>People with access</p>
  ${face('sarah')}${state.priya!=='none'?face('priya'):''}${state.elena!=='none'?face('elena'):''}
  ${control('people','Manage access')}${control('copy',glyph('link')+' Copy Link','rw-blue')}</div>`;
 const tab=['groups','links'].includes(menu)?menu:'people';
 const tabs=['people','groups','links'].map(t=>control(t,t[0].toUpperCase()+t.slice(1),tab===t?'rw-tab':'')).join('');
 return `<section class="rw-pop rw-panel" role="dialog" aria-label="Manage Access">
 <h3>Manage Access ${close}</h3><div>${docIcon}${notesName}</div>
 <div class="rw-sections">${tabs}</div>
 ${tab==='people'?person('sarah','Sarah Mitchell','Aster &amp; Co.')+person('priya','Priya Shah','Aster &amp; Co.')+person('elena','Elena Rossi','Northstar · External'):
 tab==='groups'?'<p>No groups have access to this document.</p>':
 `<p>${glyph('link')} No links created for this document.</p>${state.elena!=='none'?'<p>Elena Rossi has access through the Northstar folder.</p>'+control('elena','Manage Elena’s access','rw-blue'):''}`}
 </section>`;
}

export function createRewind({$,icon,setStage,showBadges,reduceMotion}){
 const key='aster-6-rewind-v2';
 const deck=$('#rewind'),intro=$('#briefing');
 let state=null,active=false,frame,previous,age,checkpointAt;
 let menu='',notice='',dismissed='',cursor,lines,lastText,hold=0,press=null,outcome=null,after=0;
 try{state=readRewind(JSON.parse(localStorage.getItem(key)));}catch{}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(outcome?{scene:outcome}:state));}catch{}
 }
 function reset(){
  state=null;
  try{localStorage.removeItem(key);return true;}catch{return false;}
 }
 function start(){
  if(!state){
   setStage('briefing');
   intro.innerHTML=briefing(icon);
   return;
  }
  enter(state);
 }
 intro.onclick=e=>{
  if(e.target.closest('[data-rw="begin"]'))enter({scene:'opening'});
 };
 function enter(next){
  state=next;
  active=true;
  previous=performance.now();
  age=checkpointAt=after=hold=0;
  press=outcome=null;
  menu=notice=dismissed='';
  setStage('rewind');
  save();
  const morning=state.scene==='morning';
  deck.style.opacity='';
  if(state.scene==='opening'){
   deck.innerHTML=opening(icon);
   $('footer').inert=true;
  }else{
   deck.innerHTML=explorer(icon)+'<div class="rw-document"></div><div class="rw-notifications"></div>';
   if(morning){
    displayFile(state.window);
   }else{
    deck.insertAdjacentHTML('beforeend',outlook(icon)+
     `<div class="rw-finish" hidden>${control('again','Play again')}${control('stories','Other stories')}</div>`);
    $('.rw-explorer').inert=true;
    $('.rw-notifications').hidden=true;
    $('.rw-notifications').innerHTML=toast(icon,'They signed at full price! Great work, Sarah.');
    $('.rw-notifications button').hidden=true;
    $('.rw-outlook').classList.add('rw-arrival');
    updateDock('mail');
   }
  }
  clock(morning?0:1);
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(tick);
 }
 function stop(){
  active=false;
  cancelAnimationFrame(frame);
  if(state&&outcome)state={scene:outcome};
  if(state)save();
  press=null;
  deck.innerHTML='';
 }
 function suspend(){
  if(!active)return;
  previous=performance.now();
  press=null;
  save();
 }
 document.addEventListener('visibilitychange',suspend);
 window.addEventListener?.('pagehide',suspend);
 window.addEventListener?.('blur',()=>{press=null;});
 function updateDock(app){
  $('footer').inert=app==='mail';
  for(const name of ['drive','document','mail','chat']){
   const button=$('#dock [data-app="'+name+'"]');
   button.disabled=name==='mail'||(name==='document'&&state.elapsed==null&&state.window!=='proposal');
   button.classList.toggle('selected',name===app);
   button.classList.toggle('active',name===app||name==='drive'||(name==='document'&&!button.disabled));
  }
 }
 function clock(fraction){
  const time=deskTime(fraction);
  if($('#clock').textContent.startsWith(time))return;
  $('#clock').textContent=time+' AM\n19/11/2026';
  $('#remaining').textContent=time==='10:07'?'Meeting in progress':'Call at 10:07';
 }
 function displayFile(name){
  openFile(state,name);
  menu='';
  const doc=$('.rw-document');
  doc.innerHTML=name==='files'?'':wordWindow(icon,name==='notes');
  $('.rw-explorer').inert=name!=='files';
  updateDock(name==='files'?'drive':'document');
  if(name==='notes'){
   cursor=document.createElement('span');
   cursor.className='rw-caret';
   cursor.innerHTML='<span>Priya Shah</span>';
   lines=['#rw-sentence','#rw-heading','#rw-limit'].map($);
   lastText=[];
   paintNotes();
  }
  notifications();
  save();
 }
 function paintNotes(){
  const elapsed=state.elapsed;
  const text=noteText(elapsed);
  const line=elapsed>=leakTiming.typing?2:elapsed>=leakTiming.heading?1:0;
  for(let i=0;i<lines.length;i++){
   if(lastText[i]!==text[i]){
    lines[i].textContent=text[i];
    lastText[i]=text[i];
   }
  }
  if(cursor.parentElement!==lines[line])lines[line].append(cursor);
  const inactive=state.priya!=='edit'||elapsed>=leakTiming.limit;
  if(cursor.hidden!==inactive)cursor.hidden=inactive;
  const presence=$('.rw-presence');
  const joined=state.elena!=='none'&&elapsed>=leakTiming.join;
  const id=[state.priya,state.elena,joined].join('-');
  if(presence.dataset.members!==id){
   presence.dataset.members=id;
   const collaborator=(name,full,org)=>control('people',face(name)+
    `<span>${full}<small>${org}</small><small>${state[name]==='edit'?'Editing':'Viewing'} this document</small></span>`,'rw-member');
   presence.innerHTML=(state.priya!=='none'?collaborator('priya','Priya Shah','Aster &amp; Co.'):'')+
    (joined?collaborator('elena','Elena Rossi','Northstar · External'):'');
  }
  if(joined)presence.lastElementChild.style.visibility=elapsed<leakTiming.dock?'hidden':'';
 }
 function notifications(){
  const elapsed=state.elapsed;
  const join=elapsed>=leakTiming.join&&elapsed<leakTiming.dock&&state.elena!=='none';
  const text=state.priya!=='edit'?blocked:join?'Joined this document':
    elapsed>=leakTiming.finance&&elapsed<leakTiming.finance+9000?finance:
    elapsed===null&&age>=650&&age<9500?greeting:'';
  const area=$('.rw-notifications');
  if(text!==notice||(join&&state.window!=='notes'&&area.querySelector('.rw-flight'))){
   notice=text;
   area.innerHTML=text&&text!==dismissed?toast(icon,text,join):'';
  }
  if(join&&state.window==='notes'&&!reduceMotion&&area.querySelector('.rw-elena')){
   const t=Math.max(0,(elapsed-leakTiming.dock+1050)/1050);
   if(t>0){
    const box=area.firstElementChild;
    const source=box.querySelector('.rw-face'),target=$('.rw-presence .rw-elena');
    const end=target.getBoundingClientRect();
    source.style.transform='none';
    const start=source.getBoundingClientRect();
    const p=t*t*(3-2*t);
    const x=(end.left-start.left)*p+70*Math.sin(p*Math.PI);
    box.classList.add('rw-flight');
    source.style.transform=`translate(${x}px,${(end.top-start.top)*p}px) scale(${1-p*(1-end.width/start.width)})`;
   }
  }
 }
 function showMenu(id){
  menu=id;
  $('.rw-over').innerHTML=menu?accessPanel(state,menu):'';
 }
 function morningClick(action){
  if(action==='dismiss'){
   dismissed=notice;
   $('.rw-notifications').innerHTML='';
   return;
  }
  if(['files','notes','proposal'].includes(action))return displayFile(action);
  if(state.window==='files')return;
  if(action==='resize')return $('.rw-word').classList.toggle('rw-restored');
  if(action==='close'||action===menu)return showMenu('');
  if(action==='comments'||state.window==='notes'&&['share','invite','copy','people','groups','links','priya','elena'].includes(action))
   return showMenu(action);
  const [name,role]=action.split('-');
  if(state.window==='notes'&&['priya','elena'].includes(name)&&Object.hasOwn(roleLabels,role)){
   state[name]=role;
   dismissed='';
   paintNotes();
   notifications();
   showMenu('people');
   save();
  }
 }
 deck.oninput=e=>{
  if(e.target.type!=='search')return;
  let count=0;
  for(const row of deck.querySelectorAll('button.rw-row')){
   row.hidden=!row.firstElementChild.textContent.toLowerCase().includes(e.target.value.toLowerCase().trim());
   if(!row.hidden)count++;
  }
  $('.rw-filebar span').textContent=count+(count===1?' item':' items');
  $('.rw-browser section p').hidden=!!count;
 };
 deck.onclick=e=>{
  const action=e.target.closest('[data-rw]')?.dataset.rw;
  if(state.scene==='won'&&action==='stories')return showBadges();
  if(state.scene==='won'&&action==='again')return enter({scene:'opening'});
  if(state.scene!=='morning'||outcome)return;
  sync(performance.now());
  if(outcome)return;
  if(action)morningClick(action);
  else if(menu&&!e.target.closest('.rw-pop'))showMenu('');
 };
 $('#dock').onclick=e=>{
  if(!active||outcome||state.scene!=='morning')return;
  const app=e.target.closest('button')?.dataset.app;
  if(app==='drive')displayFile('files');
  if(app==='document')displayFile(state.elapsed===null?'proposal':'notes');
  if(app==='chat'){
   const area=$('.rw-notifications');
   if(area.firstElementChild)morningClick('dismiss');
   else area.innerHTML=toast(icon,state.priya!=='edit'?blocked:state.elapsed>=leakTiming.finance?finance:greeting);
  }
 };

 // Keep the hold reversible, including the mail, notification and clock.
 deck.onpointerdown=e=>{
  const button=e.target.closest('[data-rw="hold"]');
  if(!button||e.button!==0||press!==null)return;
  button.setPointerCapture(e.pointerId);
  press=e.pointerId;
 };
 deck.onlostpointercapture=deck.onpointercancel=deck.onpointerup=e=>{
  if(press===e.pointerId)press=null;
 };
 deck.onkeydown=e=>{
  if(e.target.dataset.rw==='hold'&&[' ','Enter'].includes(e.key)){
   e.preventDefault();
   if(!e.repeat)press=e.key;
  }
 };
 document.addEventListener('keyup',e=>{if(press===e.key)press=null;});
 deck.onfocusout=()=>{if(typeof press==='string')press=null;};
 deck.oncontextmenu=e=>{if(e.target.closest('.rw-hold'))e.preventDefault();};
 function rewindMail(ms){
  const won=state.scene==='won';
  if(age>=4200&&$('.rw-notifications').hidden)$('.rw-notifications').hidden=false;
  if(won){
   if(age>=6500)$('.rw-finish').hidden=false;
   return;
  }
  if(age<6800)return;
  if($('.rw-prompt').hidden)$('.rw-prompt').hidden=false;
  if(!hold&&press===null)return;
  hold=Math.max(0,Math.min(1,hold+(press===null?-ms/550:ms/holdDuration)));
  if(hold===1)return enter(newMorning());
  $('.rw-hold').style.setProperty('--arc',hold*360+'deg');
  const fraction=1-hold*hold*(3-2*hold);
  clock(fraction);
  $('.rw-hold').dataset.time=hold?deskTime(fraction)+' AM':'';
  const progress=(start,span)=>Math.min(1,Math.max(0,(hold-start)/span));
  const slide=progress(.05,.25),shrink=progress(.42,.52);
  const mail=$('.rw-letter');
  const area=$('.rw-notifications');
  area.style.opacity=1-slide;
  if(!reduceMotion){
   area.style.transform=`translateX(${slide*110}%)`;
   mail.style.transform=`translateY(${shrink*58}%) scale(${1-shrink*.94})`;
  }
  mail.style.opacity=1-progress(.65,.28);
 }
 function sync(now){
  const ms=Math.max(0,now-previous);
  previous=now;
  if(document.hidden)return;
  age+=ms;
  if(state.scene!=='morning')return rewindMail(ms);
  if(outcome){
   after+=ms;
   const p=Math.min(1,Math.max(0,(after-2450)/1800));
   clock(p*p*(3-2*p));
   deck.style.opacity=1-p;
   if(p===1){
    deck.style.opacity='';
    enter({scene:outcome});
   }
   return;
  }
  outcome=advanceNotes(state,ms);
  if(outcome){
   if(state.window!=='notes')displayFile('notes');
   $('.rw-notifications').innerHTML='';
   showMenu('');
   $('footer').inert=true;
   $('.rw-word').classList.remove('rw-restored');
   $('.rw-canvas').scrollTop=0;
   save();
  }
  if(state.window==='notes')paintNotes();
  notifications();
  if(!outcome&&state.elapsed!==null&&state.priya==='edit'&&age-checkpointAt>1000){
   checkpointAt=age;
   save();
  }
 }
 function tick(now){
  if(!active)return;
  const scene=state.scene;
  sync(now);
  if(scene!==state.scene||scene==='won'&&age>=6500)return;
  frame=requestAnimationFrame(tick);
 }
 return {start,stop,reset,saved:()=>!!state,won:()=>state?.scene==='won',time:()=>deskTime(state?.scene==='morning'?0:1)};
}
