import {keyTakeaway} from './takeaway.js';
import {newMorning,openFile,advanceNotes,noteText,deskTime,leakTiming,holdDuration} from './engine.js';

const proposalName='Commercial Proposal.docx',notesName='Internal Negotiation Notes.docx';
const shapes={
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 share:'M13 3l8 7-8 7v-4Q5 13 3 21 2 7 13 7Z',
 people:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20v-2q0-4 7-4t7 4v2M16 5q6 2 0 6M18 14q4 0 4 5',
 link:'M10 14l4-4M7 12l-2 2a4 4 0 0 0 6 6l3-3M10 7l3-3a4 4 0 0 1 6 6l-2 2',
 trash:'M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7M14 10v7',
 file:'M5 2h10l4 4v16H5zM14 2v5h5M9 12h6M9 16h6',
 copy:'M9 8h11v13H9zM5 16H4V3h11v2',
 edit:'M3 21l1-5L18 2l4 4L8 20ZM15 5l4 4',
 comment:'M3 4h18v13H9l-5 4v-4H3zM7 9h10M7 12h7',
 cloud:'M6 18a4.5 4.5 0 0 1-1-9 7 7 0 0 1 13 1 4 4 0 1 1 0 8Z',
 save:'M4 3h13l4 4v14H4ZM8 3v6h8V3M8 21v-8h9v8',
 home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
 view:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 paste:'M8 5H4v16h16V5h-4M8 3h8v4H8ZM8 11h8M8 15h8',
 restore:'M7 6V3h14v14h-3M3 7h14v14H3z',
 undo:'M3 4v7h7M3 11l5-5a8 8 0 1 1 1 13',
 redo:'M21 4v7h-7M21 11l-5-5a8 8 0 1 0-1 13',
 check:'M3 12l6 6L21 5',
 brush:'M3 3h18v9H3zM3 9h18M10 12v8a2 2 0 0 0 4 0v-8M7 3v3M10 3v2',
 grow:'M2 19 8 5l6 14M4 14h8M14 8l4-4 4 4',
 shrink:'M2 19 8 5l6 14M4 14h8M14 4l4 4 4-4',
 highlight:'M7 14 17 4l4 4-10 10zM7 14l-4 5h7l1-1M14 7l4 4',
 bullets:'M3 5h1M3 12h1M3 19h1M9 5h12M9 12h12M9 19h12',
 numbering:'M2 4l2-1v6M2 15c0-3 5-3 4 0l-4 5h4M10 5h12M10 12h12M10 19h12',
 align:'M3 4h18M3 9h12M3 14h18M3 19h12',
 spacing:'M5 3v18M2 6l3-3 3 3M2 18l3 3 3-3M11 4h11M11 9h11M11 14h11M11 19h11',
 paragraph:'M19 3H9a5 5 0 0 0 0 10h2M11 3v18M16 3v18',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6',
 editor:'M3 16l1-5L14 1l4 4L8 15ZM11 4l4 4M3 21h18M12 16h9M17 11h4',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 webPage:'M10 19H2V4h20v7M2 8h20M12 17a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 17h10M17 12q-4 5 0 10 4-5 0-10',
 forward:'M14 5l7 7-7 7M21 12H3',
 up:'M5 10l7-7 7 7M12 3v18',
 refresh:'M20 10a8.5 8.5 0 1 0 0 5M20 4v6h-6',
 right:'M8 4l8 8-8 8',
 down:'M4 8l8 8 8-8',
 minimize:'M2 12h20',
 maximize:'M3 3h18v18H3z',
 close:'M3 3l18 18M21 3 3 21',
 plus:'M3 12h18M12 3v18',
 add:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12h10M12 7v10',
 cut:'M8 15 20 2M16 15 4 2M10 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M21 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 sort:'M7 21V3L3 7M7 3l4 4M17 3v18l-4-4M17 21l4-4',
 thumbnail:'M2 4h20v16H2zM2 17l6-6 4 4 4-5 6 6M8 8h1',
 list:'M3 6h18M3 12h18M3 18h18',
 details:'M2 4h20v16H2zM15 4v16M5 8h7M5 12h7M5 16h7',
 more:'M3 12h1m7.5 0h1m7.5 0h1',
 back:'M10 5l-7 7 7 7M3 12h18',
 rewind:'M2 12l9-7v14ZM12 12l9-7v14Z'
};
const glyph=name=>`<svg class="rw-glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[name]}"/></svg>`;
const contacts={
 sarah:{title:'Sarah Mitchell',org:'Aster &amp; Co.',initials:'SM'},
 priya:{title:'Supervisor',org:'Aster &amp; Co.',initials:'S'},
 elena:{title:'External Client',org:'Northstar',initials:'EC'}
};
const face=name=>`<span aria-hidden="true" class="rw-face rw-${name}">${contacts[name].initials}</span>`;
const contactName=name=>`<strong class="rw-name-${name}">${contacts[name].title}</strong>`;
const contactLine=name=>`${contactName(name)}, ${contacts[name].org}`;
const control=(id,label,cls='')=>`<button data-rw="${id}" class="${cls}">${label}</button>`;
const docIcon='<span class="rw-fileicon"><b>W</b></span>';
const joinMessage='Joined this document';
const teamsDuration=12000;
const greetingDelay=650;
const greeting="Morning Sarah! I'm finishing up our negotiation notes.";
const finance="Finance just got back to me. I'll add the approved limit to our notes.";
const blocked="I can’t edit our notes anymore. Can you give me editing access again?";

function briefing(icon){
 const partners=`<div class="rw-partners"><b><i class="star"></i> Aster &amp; Co.</b><div class="rw-thread"></div><b><i>✧</i> Northstar</b></div>`;
 return `<div class="rw-narrative">
  <p>Aster &amp; Co. is negotiating a contract <br>with Northstar</p>
  <p>Both companies have been exchanging <br>commercial documents</p>
  <p>Yesterday, you shared a folder <br>with an ${contactName('elena')} from Northstar</p>
  <p>At the time, it contained only <br>the commercial proposal</p>
  <p>This morning, your ${contactName('priya')} <br>added a new document</p>
 </div>
 <div class="rw-exchange">${partners}${[1,2,3].map(()=>icon('document')).join('')}</div>
 <div class="rw-share-art">
  <div class="rw-folder"><i>${glyph('people')}</i><b>Northstar</b></div>
  <div class="rw-recipient"><div class="rw-thread"></div>${face('elena')}<b>${contactName('elena')}<small>Northstar</small></b></div>
  <div class="rw-contents"><div>${docIcon}${proposalName}</div><div>${docIcon}${notesName}</div></div>
 </div>
 <div class="rw-title"><h1>Rewind</h1>
 ${control('begin','Click to begin<span class="begin-hit-area"></span>')}</div>`;
}

function toast(icon,text,word=false){
 const sender=word?'elena':'priya';
 return `<aside class="rw-notice ${word?'rw-join':'rw-teams'}" role="status"><header>${icon(word?'document':'chat')} Microsoft ${word?'Word':'Teams'}<span>···</span>${control('dismiss','×')}</header>
 <div>${face(sender)}<div>${contactLine(sender)}<p>${text}</p></div></div></aside>`;
}
const places={
 Home:'<path fill="#85caf7" d="M4 10h16v12H4z"/><path fill="#e75542" d="M1 11 12 1l11 10-2 2-9-8-9 8z"/><path fill="#236da9" d="M10 15h5v7h-5z"/>',
 Gallery:'<rect x="1" y="6" width="17" height="16" rx="2" fill="#9460da"/><rect x="5" y="2" width="18" height="16" rx="2" fill="#48b7f5"/><circle cx="10" cy="7" r="2" fill="white"/><path fill="#146bc8" d="m5 15 6-5 3 3 4-5 5 5v4H5z"/>',
 Desktop:'<rect x="1" y="3" width="22" height="18" rx="2" fill="#1478cf"/><path fill="#63d3fa" d="M3 5h18v13H3z"/><path fill="#1e9ae9" d="M3 18 21 7v11z"/>',
 Downloads:'<path fill="#149269" d="M10 1h4v11l4-4 2.5 2.5L12 19l-8.5-8.5L6 8l4 4zM4 20h16v3H4z"/>',
 Documents:'<path fill="white" stroke="#69849e" stroke-width="1.5" d="M5 2h10l5 5v15H5z"/><path fill="none" stroke="#508cc6" stroke-width="1.6" d="M15 2v6h5M8 11h9M8 15h9M8 19h6"/>',
 Pictures:'<rect x="1" y="3" width="22" height="18" rx="3" fill="#59c6f5"/><circle cx="7" cy="8" r="2" fill="white"/><path fill="#176bd0" d="m2 18 6-6 4 3 5-6 6 6v3q0 3-3 3H4z"/>',
 Music:'<circle cx="12" cy="12" r="11" fill="#ed5266"/><path fill="white" d="M11 6l7-2v4l-5 1v7a3.5 3 0 1 1-2-2.8z"/>',
 Videos:'<rect x="2" y="2" width="20" height="20" rx="4" fill="#8643cc"/><path fill="#bd75ee" d="M2 6q0-4 4-4h12q4 0 4 4v2H2z"/><path fill="white" d="M10 9v10l8-5z"/>',
 'This PC':'<path fill="#65798c" d="M10 16h4v4h5v2H5v-2h5z"/><rect x="1" y="3" width="22" height="15" rx="2" fill="#405565"/><path fill="#4ab7f4" d="M3 5h18v11H3z"/>',
 Network:'<circle cx="15" cy="9" r="9" fill="#23a6d9"/><path fill="none" stroke="#baf4ff" d="M6 9h18M15 1q-7 8 0 16 7-8 0-16"/><path fill="#52667c" d="M1 9h15v11H1zM5 21h7v2H5z"/><path fill="#82d8fa" d="M3 11h11v7H3z"/>'
};
function explorerTree(icon){
 const place=(name,arrow='',depth=0)=>{
  const image=places[name]?`<svg aria-hidden="true" viewBox="0 0 24 24">${places[name]}</svg>`:
   depth?icon('folder'):glyph('cloud');
  return `<div class="rw-place${name==='Northstar'?' rw-here':''}" style="--depth:${depth}">
   <span>${arrow?glyph(arrow):''}</span>${image}${name}</div>`;
 };
 return place('Home')+place('Gallery')+place('Sarah – Aster &amp; Co.','down')+
  place('Commercial','down',1)+place('Northstar','',2)+'<hr>'+
  ['Desktop','Downloads','Documents','Pictures','Music','Videos'].map(name=>place(name)).join('')+
  '<hr>'+place('This PC','right')+place('Network','right');
}
function explorer(icon){
 const files=[['proposal',proposalName,'08:41','84'],['notes',notesName,'08:53','32']];
 return `<article class="rw-explorer rw-window">
 <header><span>${icon('folder')}Northstar ${glyph('close')}</span>${glyph('plus')}
  <span class="rw-controls">${['minimize','maximize','close'].map(glyph).join('')}</span></header>
 <div class="rw-path">${['back','forward','up','refresh'].map(glyph).join('')}
  <div>${glyph('cloud')} OneDrive – Aster &amp; Co. ${glyph('right')} Commercial ${glyph('right')} Northstar</div>
  <label><input type="search" aria-label="Search Northstar" placeholder="Search Northstar">${glyph('search')}</label></div>
 <div class="rw-command"><span>${glyph('add')} New ${glyph('down')}</span><i></i>
  ${['cut','copy','paste','edit','share','trash'].map(glyph).join('')}<i></i>
  <span>${glyph('sort')} Sort ${glyph('down')}</span><span>${glyph('list')} View ${glyph('down')}</span>
  <i></i>${glyph('more')}<span>${glyph('details')} Details</span></div>
 <div class="rw-browser">
 <aside>${explorerTree(icon)}</aside>
 <section><div class="rw-row"><span>Name</span><span>Status</span><span>Date modified</span><span>Type</span><span>Size</span></div>
 ${files.map(([id,name,date,size])=>control(id,`<span>${docIcon}${name}</span><span>${glyph('cloud')}</span><span>Today, ${date}</span><span>Microsoft Word D…</span><span>${size} KB</span>`,'rw-row')).join('')}
 <p hidden>No items match your search.</p></section></div>
 <div class="rw-filebar"><span>2 items</span> <b>${glyph('list')}${glyph('thumbnail')}</b></div>
 </article>`;
}
function opening(icon){
 return `<div class="rw-opening">
 <article class="rw-letter">
 <header>${icon('mail')} Outlook</header>
 <section>
 <h2>Re: Request for a 12% discount</h2>
 <div class="rw-sender">${face('elena')}<div>${contactName('elena')}<br>Northstar</div></div>
 <p>Hi Sarah,</p>
 <p>We saw that you can offer us a discount of up to 12%.</p>
 <p>We'd like to receive the full 12% discount before signing the contract.</p>
 <p>Best,<br>Northstar</p>
 </section></article>
 <aside class="rw-notifications rw-teams" role="status" hidden>
 <header>${icon('chat')} Microsoft Teams</header>
 <div>${contactLine('priya')}
 <p>Sarah, how did the client get access to our internal notes? They were supposed to be confidential!</p></div></aside>
 <div class="rw-prompt" hidden>${control('hold','<span>'+glyph('rewind')+'</span>Hold to rewind','rw-hold')}</div>
 </div>`;
}

function sarahResult(won){
 const heading=won?'Information protected':'Information leaked';
 const subtitle=won?'Agreement signed at full price':'Confidential data exposed to the client';
 const reason=won?'You removed the client’s access before the supervisor added the discount limit. Northstar signed at the original price.':
  'The client still had access to the internal notes and discovered your maximum discount of 12%.';
 const stories=control('stories','Other stories');
 return `<div class="rd-result${won?'':' rejected'}">
 <small>${won?'MINIGAME COMPLETE':'GAME OVER'}</small>
 <h1 id="sarah-outcome">${heading}</h1>
 <strong>${subtitle}</strong><p>${reason}</p>
 ${won?'':'<p>In Word, look for a way to remove the client’s access to the internal notes.</p>'}
 ${keyTakeaway(won?
  'Give people access only to the files they need and only the permissions they need to do their work.':
  'Anyone with viewing access can read future updates. Check who has access before adding confidential information to a shared document.')}
 ${won?stories+control('again','Play again'):control('retry','Rewind')+stories}</div>`;
}

function wordWindow(icon,notes){
 const rows=[['Implementation & configuration','€128,000'],['Training & onboarding','€36,000'],['Support & maintenance','€20,000'],['Total contract value','€184,000']];
 return `<article class="rw-word rw-window">
 <header>${icon('document')} AutoSave <i></i> ${glyph('save')}${glyph('undo')}${glyph('redo')}
 <span class="rw-filename">${notes?notesName:proposalName} ${glyph('down')}</span> Saved ${glyph('cloud')}
 <div class="rw-search">${glyph('search')} Search</div>${face('sarah')}
 <div class="rw-caption">
  <button data-rw="files" aria-label="Minimize">${glyph('minimize')}</button>
  <button data-rw="resize" aria-label="Restore or maximize">${glyph('restore')}${glyph('maximize')}</button>
  <button data-rw="files" aria-label="Close document">${glyph('close')}</button>
 </div></header>
 <div class="rw-tabs">File <b>Home</b> Insert Draw Design Layout References Mailings Review View Help
 <div class="rw-presence"></div>${control('comments',glyph('comment')+' Comments')}<span>${glyph(notes?'edit':'view')} ${notes?'Editing':'Viewing'} ${glyph('down')}</span>
 ${notes?control('people',glyph('share')+' Share','rw-blue') :''}</div>
 <div class="rw-ribbon" aria-hidden="true">
  <div><i>${glyph('paste')} Paste ${glyph('down')}</i>${glyph('cut')}${glyph('copy')}${glyph('brush')}</div>
  <div><span class="rw-font">Aptos ${glyph('down')}</span><span>12 ${glyph('down')}</span>${glyph('grow')}${glyph('shrink')}</div>
  <div><b>B</b><em>I</em><u>U</u><s>ab</s><i><mark>${glyph('highlight')}</mark>${glyph('down')}</i><i><strong>A</strong>${glyph('down')}</i></div>
  <div>${['bullets','numbering','align','spacing'].map(name=>`<i>${glyph(name)}${glyph('down')}</i>`).join('')}${glyph('paragraph')}</div>
  <div><span class="rw-style">Normal ${glyph('down')}</span></div>
  <div><i>${glyph('search')} Find ${glyph('down')}</i></div>
  <div><i>${glyph('mic')} Dictate</i></div>
  <div><i>${glyph('editor')} Editor</i></div>${glyph('more')}
 </div>
 <div class="rw-canvas">
 <div class="rw-paper">
 <div class="rw-letterhead"><b><i class="star"></i> Aster &amp; Co.</b>
 ${notes?'<strong class="rw-internal">INTERNAL ONLY</strong>':'<span>Prepared for Northstar</span>'}</div>
 ${notes?`<h1>Negotiation Notes</h1>
 <div class="rw-subtitle">Client: Northstar</div>
 <h2>Negotiation strategy</h2>
 <p>The client is expected to ask for a discount.</p>
 <p id="rw-sentence"></p><h2 id="rw-heading"></h2><p id="rw-limit"></p>`:
 `<h1>Commercial Proposal</h1>
 <div class="rw-subtitle">Northstar — Commercial Agreement</div>
 <table><thead><tr><th>Services</th><th>Price</th></tr></thead><tbody>
 ${rows.map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</tbody></table>
 <h2>Delivery schedule</h2>
 <p>Implementation begins on 23 November 2026. We will deliver the completed system by 4 January 2027, six weeks after the start date.</p>
 <h2>Payment terms</h2><p>Payment is due within 30 days of the invoice date. This offer is valid until 30 November 2026.</p>`}
 </div></div>
 <div class="rw-status">Page 1 of 1<span>English (United Kingdom)</span>Accessibility: Good to go
  <div>${glyph('book')}${glyph('file')}${glyph('webPage')}</div>
  <div class="rw-zoom">${glyph('minimize')}<i></i>${glyph('plus')} 100%</div>
 </div>
 <div class="rw-over"></div></article>`;
}

const roleLabels={view:'Can view',edit:'Can edit',none:'Access removed'};
function accessPanel(state,menu){
 const close='<button data-rw="close" class="rw-close" aria-label="Close">'+glyph('close')+'</button>';
 if(menu==='comments')return `<div class="rw-pop"><h3>Comments ${close}</h3>No comments yet.</div>`;
 const person=name=>{
  const role=state[name];
  const options=menu===name?`<div class="rw-options">${['edit','view','none'].map(r=>control(name+'-'+r,
   glyph({edit:'edit',view:'view',none:'trash'}[r])+(r==='none'?'Remove access':roleLabels[r])+(r===role?glyph('check'):''))).join('')}</div>`:'';
  return `<div class="rw-person">${face(name)}<div>${contactName(name)}<small>${contacts[name].org}</small>
   ${name==='elena'&&role!=='none'?'<small>Access through Northstar folder</small>':''}</div>
   ${role?control(name,roleLabels[role]+glyph('down')):'Owner'}${options}</div>`;
 };
 const tab=['groups','links'].includes(menu)?menu:'people';
 const tabs=['people','groups','links'].map(t=>control('tab-'+t,t[0].toUpperCase()+t.slice(1),tab===t?'rw-tab':'')).join('');
 return `<section class="rw-pop rw-panel" role="dialog" aria-label="Manage Access">
 <h3>Manage Access ${close}</h3><div>${docIcon}${notesName}</div>
 <div class="rw-sections">${tabs}</div>
 ${tab==='people'?person('sarah')+person('priya')+person('elena'):
 tab==='groups'?'<p>No groups have access to this document.</p>':
 `<p>${glyph('link')} No links created for this document.</p>${state.elena!=='none'?`<p>${contactName('elena')} has access through the Northstar folder.</p>`+control('elena','Manage client access','rw-blue'):''}`}
 </section>`;
}

export function createRewind({$,icon,setStage,showBadges,reduceMotion,onComplete}){
 const deck=$('#rewind'),intro=$('#briefing'),end=$('#sarah-end');
 let state=null,active=false,frame,previous,age;
 let menu='',notice='',dismissed='',cursor,lines,lastText,hold=0,press=null,outcome=null,after=0;
 const office=$('#sarah-office'),copy=$('.rw-copy');
 function cancelOffice(){
  office.onended=office.onerror=null;
  office.pause();
  intro.classList.remove('rotating');
  copy.inert=false;
 }
 function start(){
  setStage('briefing');
  if(office.currentTime)office.currentTime=0;
  copy.innerHTML=briefing(icon);
 }
 function playOffice(){
  const finish=()=>{
   // Ignore events and rejected play promises from a previous visit.
   if(office.onended!==finish)return;
   enter({scene:office.ended?'fade':'opening'});
  };
  office.onended=office.onerror=finish;
  office.play().catch(error=>{if(error.name!=='AbortError')finish();});
 }
 intro.onclick=e=>{
  if(copy.inert||!e.target.closest('[data-rw="begin"]'))return;
  if(reduceMotion||office.error)return enter({scene:'opening'});
  copy.inert=true;
  intro.classList.add('rotating');
  playOffice();
 };
 function clearResult(){
  end.hidden=true;
  end.innerHTML='';
  deck.inert=$('#sarah-stories').inert=false;
 }
 const glass=$('.glass');
 function fadeOffice(){
  // Blend the paused final frame over the desktop as the monitor lights up.
  const blend=Math.min(1,age/400);
  const power=Math.min(1,age/1200);
  intro.hidden=blend===1;
  intro.style.opacity=blend===1?'':1-blend*blend*(3-2*blend);
  const brightness=power*power*(3-2*power);
  glass.style.opacity=brightness;
  $('.rw-fade').style.opacity=1-brightness;
 }
 function enter(next){
  clearResult();
  state=next;
  active=true;
  previous=performance.now();
  age=after=hold=0;
  press=outcome=null;
  menu=notice=dismissed='';
  setStage('rewind');
  const morning=state.scene==='morning';
  if(state.scene==='fade'){
   $('#sarah-stories').hidden=true;
   $('footer').inert=true;
   deck.innerHTML='<div class="rw-fade"></div>';
   fadeOffice();
  }else if(state.scene==='opening'){
   deck.innerHTML=opening(icon);
   $('footer').inert=true;
  }else{
   deck.innerHTML=explorer(icon)+'<div class="rw-document"></div><div class="rw-notifications"></div>';
   displayFile(state.window);
  }
  clock(morning?0:1);
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(tick);
 }
 function stop(){
  clearResult();
  active=false;
  intro.style.opacity=glass.style.opacity='';
  cancelAnimationFrame(frame);
  state=press=cursor=lines=lastText=null;
  deck.innerHTML='';
 }
 function suspend(){
  if(office.onended){
   if(document.hidden||$('#window-size').open)office.pause();
   else playOffice();
  }
  if(!active)return;
  previous=performance.now();
  press=null;
 }
 document.addEventListener('visibilitychange',suspend);
 window.addEventListener?.('pagehide',suspend);
 window.addEventListener?.('blur',()=>{press=null;});
 function updateDock(app){
  $('footer').inert=false;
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
  $('#clock').textContent=time+'\n19/11/2026';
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
   cursor.innerHTML=`<span>${contacts.priya.title}</span>`;
   lines=['#rw-sentence','#rw-heading','#rw-limit'].map($);
   lastText=[];
   paintNotes();
  }
  notifications();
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
   const collaborator=name=>control('people',face(name)+
    `<span>${contactName(name)}<small>${contacts[name].org}</small><small>${state[name]==='edit'?'Editing':'Viewing'} this document</small></span>`,'rw-member');
   presence.innerHTML=(state.priya!=='none'?collaborator('priya'):'')+
    (joined?collaborator('elena'):'');
  }
  if(joined)presence.lastElementChild.style.visibility=dismissed!==joinMessage&&elapsed<leakTiming.dock?'hidden':'';
 }
 function notifications(){
  const elapsed=state.elapsed;
  const join=state.priya==='edit'&&elapsed>=leakTiming.join&&elapsed<leakTiming.dock&&state.elena!=='none';
  const text=state.priya!=='edit'?blocked:join?joinMessage:
    elapsed>=leakTiming.finance&&elapsed<leakTiming.finance+teamsDuration?finance:
    elapsed===null&&age>=greetingDelay&&age<greetingDelay+teamsDuration?greeting:'';
  const area=$('.rw-notifications');
  if(text!==notice||(join&&state.window!=='notes'&&area.querySelector('.rw-flight'))){
   notice=text;
   area.innerHTML=text&&text!==dismissed?toast(icon,text,join):'';
  }
  if(join&&state.window==='notes'&&!reduceMotion&&area.querySelector('.rw-elena')){
   const t=Math.max(0,(elapsed-leakTiming.flight)/(leakTiming.dock-leakTiming.flight));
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
 function revealNotes(){
  if(state.window!=='notes')displayFile('notes');
  showMenu('');
  $('.rw-notifications').innerHTML='';
  $('.rw-word').classList.remove('rw-restored');
  $('.rw-canvas').scrollTop=0;
  deck.inert=$('footer').inert=true;
  paintNotes();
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
  if(action.startsWith('tab-')){
   const tab=action.slice(4);
   if(tab!==menu)showMenu(tab);
   return;
  }
  if(action==='close'||action===menu)return showMenu('');
  if(action==='comments'||state.window==='notes'&&['people','priya','elena'].includes(action))
   return showMenu(action);
  const [name,role]=action.split('-');
  if(state.window==='notes'&&['priya','elena'].includes(name)&&Object.hasOwn(roleLabels,role)){
   state[name]=role;
   if(state.elena==='none'&&state.priya==='edit')return revealNotes();
   dismissed='';
   paintNotes();
   notifications();
   showMenu('people');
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
 end.onclick=e=>{
  const action=e.target.closest('[data-rw]')?.dataset.rw;
  if(end.hidden)return;
  if(action==='stories')return showBadges();
  if(action==='again')return enter({scene:'opening'});
  if(action!=='retry')return;
  if(reduceMotion)return enter(newMorning());
  end.hidden=true;
  state.scene='retry';
  age=0;
  previous=performance.now();
  frame=requestAnimationFrame(tick);
 };
 deck.onclick=e=>{
  const action=e.target.closest('[data-rw]')?.dataset.rw;
  if(state.scene!=='morning'||deck.inert)return;
  sync(performance.now());
  if(outcome)return;
  if(action)morningClick(action);
  else if(menu&&!e.target.closest('.rw-pop'))showMenu('');
 };
 $('#dock').onclick=e=>{
  if(!active||deck.inert||state.scene!=='morning')return;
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
  if(age>=4200&&$('.rw-notifications').hidden)$('.rw-notifications').hidden=false;
  if(age<6800)return;
  if($('.rw-prompt').hidden)$('.rw-prompt').hidden=false;
  if(!hold&&press===null)return;
  hold=Math.max(0,Math.min(1,hold+(press===null?-ms/550:ms/holdDuration)));
  if(hold===1)return enter(newMorning());
  $('.rw-hold').style.setProperty('--arc',hold*360+'deg');
  const fraction=1-hold*hold*(3-2*hold);
  clock(fraction);
  $('.rw-hold').dataset.time=hold?deskTime(fraction):'';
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
  if(document.hidden||$('#window-size').open)return;
  age+=ms;
  if(state.scene==='fade'){
   fadeOffice();
   if(age>=1200)return enter({scene:'opening'});
   return;
  }
  if(state.scene==='opening')return rewindMail(ms);
  if(state.scene==='retry'){
   const progress=Math.min(1,age/800);
   if(progress===1)return enter(newMorning());
   state.elapsed=leakTiming.limit*(1-progress);
   paintNotes();
   const word=$('.rw-word');
   word.style.animation='none';
   word.style.scale=1-.12*progress;
   word.style.opacity=1-progress*progress;
   return;
  }
  if(outcome){
   after+=ms;
   if(after<1500)return;
   const won=outcome==='won';
   if(won)onComplete();
   $('#sarah-stories').inert=true;
   end.innerHTML=sarahResult(won);
   end.hidden=false;
   end.querySelector('button').focus({preventScroll:true});
   return;
  }
  outcome=advanceNotes(state,ms);
  if(outcome)return revealNotes();
  if(state.window==='notes')paintNotes();
  if(!deck.inert)notifications();
 }
 function tick(now){
  if(!active)return;
  const scene=state.scene;
  sync(now);
  if(scene!==state.scene||!end.hidden)return;
  frame=requestAnimationFrame(tick);
 }
 return {start,stop,suspend,cancelOffice,time:()=>deskTime(1)};
}
