// Each printed word has a stable index, independent of screen size.
export const auditFiles=[
 {
  ref:'EX–0194',title:'Travel expense claim',
  lesson:'The expense can be verified without disclosing where the employee lives.',
  fields:[
   ['Employee','Sarah Mitchell'],['Home address','16 Alder Lane, Bristol'],
   ['Travel date','12 November 2026',true],['Business purpose','Recruitment fair',true],['Amount claimed','£184.50',true]
  ],
  body:`<p>Finance Division　 /　 Staff reimbursements　　　　　　　　　　 Form TR–06</p>
   <h3>01　 Claimant details</h3>
   <table><tr><th>Employee</th><td>@0</td></tr><tr><th>Home address</th><td>@1</td></tr></table>
   <h3>02　 Journey details</h3>
   <table><tr><th>Travel date</th><td>@2</td></tr><tr><th>Business purpose</th><td>@3</td></tr>
   <tr><th>Route</th><td>Bristol Temple Meads – London Paddington</td></tr></table>
   <h3>03　 Itemised expenditure</h3>
   <table><tr><th>Item</th><th>Receipt</th><th>Cost (GBP)</th></tr>
   <tr><td>Standard return rail fare</td><td>TR–441</td><td>£162.00</td></tr>
   <tr><td>Local transport</td><td>TR–442</td><td>£22.50</td></tr>
   <tr><th colspan="2">Amount claimed</th><th>@4</th></tr></table>
   <h3>04　 Declaration</h3>
   <p>I certify that these expenses were incurred on company business and that no part of this claim has previously been reimbursed.</p>
   <p>Submitted electronically　 ·　 13 November 2026</p>`
 },
 {
  ref:'PR–1130',title:'Payroll register',
  lesson:'Checking both rows kept personal banking details out of the audit file.',
  fields:[
   ['Department','Finance',true],['Employee','Leo Ward'],['Bank account','0014 2719'],['Gross pay','£3,420',true],
   ['Department','Design',true],['Employee','Nina Cole'],['Bank account','0026 8471'],['Gross pay','£3,680',true]
  ],
  body:`<p>UK payroll　 /　 Monthly cycle　　　　　　　　　　　　　　　 November 2026</p>
   <h3>Pay run　 2026 / 11</h3>
   <table><tr><th>Legal entity</th><td>Aster & Co. Ltd</td></tr>
   <tr><th>Payment method</th><td>Direct credit</td></tr><tr><th>Processing date</th><td>25 November 2026</td></tr>
   <tr><th>Currency</th><td>GBP · Pounds sterling</td></tr></table>
   <h3>Selected payments</h3>
   <table class="rd-ledger"><tr><th>No.</th><th>Department</th><th>Employee</th><th>Bank account</th><th>Gross pay</th></tr>
   <tr><td>01</td><td>@0</td><td>@1</td><td>@2</td><td>@3</td></tr>
   <tr><td>02</td><td>@4</td><td>@5</td><td>@6</td><td>@7</td></tr>
   <tr><th colspan="4">Sample total</th><th>£7,100</th></tr></table>
   <h3>Reconciliation notes</h3>
   <p>This extract covers the two entries selected for the November review. The figures shown are gross earnings before tax and pension deductions.</p>
   <p>Reconciled against the monthly payroll journal on 18 November 2026.</p>
   <p>Prepared by　 Payroll Operations　　　　Status　 Approved</p>`
 },
 {
  ref:'AC–482',title:'Service agreement',
  lesson:'The agreed fee stayed visible. The private negotiating limit and repeated contact details stayed inside Aster.',
  fields:[
   ['Supplier','Vale Studio Ltd',true],['Start date','1 November 2026',true],['Monthly fee','£8,500',true],
   ['Negotiation ceiling','£11,000'],['Contact name','Riley James'],['Personal mobile','07700 900452'],['Personal email','riley.james@example.com']
  ],
  body:`<p>This agreement is made between Aster & Co. Ltd (“Aster”) and @0 (“Supplier”), for the provision of design and production services.</p>
   <h3>1.　 Appointment and services</h3>
   <p>1.1　Aster appoints the Supplier to provide creative services for its UK operations. The Supplier shall deliver the materials set out in Schedule A.</p>
   <h3>2.　 Term</h3>
   <p>2.1　This agreement takes effect on @1 and continues for twelve months unless terminated earlier under clause 5.</p>
   <h3>3.　 Fees and payment</h3>
   <table><tr><th>Description</th><th>Frequency</th><th>Agreed fee</th></tr>
   <tr><td>Design and production</td><td>Monthly</td><td>@2</td></tr></table>
   <p>Internal annotation　 /　 Negotiation ceiling: @3 per month.</p>
   <h3>4.　 Supplier contact</h3>
   <p>4.1　The account director, @4, will coordinate delivery. For urgent matters the personal contact details on file are @6 and @5.</p>
   <h3>5.　 Termination</h3>
   <p>5.1　Either party may terminate by giving thirty days’ written notice.</p>
   <p>Signed for the Supplier　　@4　　　　　28 October 2026</p>`
 }
];

export function printAudit(doc){
 const groups=doc.fields.map(()=>[]);
 let count=0;
 function words(text,group){
  return text.replace(/\S+/g,word=>{
   const id=count++;
   if(group!==undefined)groups[group].push(id);
   return '<span data-word="'+id+'">'+word+'</span>';
  });
 }
 const template=`<div class="rd-letterhead"><b>✳ Aster & Co.</b><small>Ref. ${doc.ref}</small></div>
  <h2>${doc.title}</h2>${doc.body}
  <div class="rd-foot">Aster & Co.　 /　 Finance　　 •　　 Internal working copy <b>1 / 1</b></div>`;
 const html=template.replace(/<[^>]+>|@(\d+)|[^<@]+/g,(part,group)=>{
  if(part.startsWith('<'))return part;
  if(group===undefined)return words(part);
  return '<em data-field="'+group+'">'+words(doc.fields[group][1],group)+'</em>';
 });
 return {html,groups,count};
}
export function auditReview(index,ink){
 const doc=auditFiles[index],{groups}=printAudit(doc);
 const exposed=[],missing=[];
 doc.fields.forEach(([label,,keep],i)=>{
  if(groups[i].some(id=>keep?ink.includes(id):!ink.includes(id))){
   (keep?missing:exposed).push(label+(index===1?' (row '+(i<4?1:2)+')':''));
  }
 });
 return {exposed,missing,ok:!exposed.length&&!missing.length};
}

export function createRedactor({$,setStage,showBadges}){
 const key='aster-6-paper-v1', root=$('#redactor');
 const fresh=index=>({index,ink:[],submitted:false});
 let idle,state=null,stroke=null,hand,page,words;
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data&&Number.isInteger(data.index)&&auditFiles[data.index]&&Array.isArray(data.ink)&&typeof data.submitted==='boolean')state={...fresh(data.index),ink:data.ink,submitted:data.submitted};
 }catch{}
 const time=()=>['15:40','15:46','15:53'][state?.index||0];
 function save(){
  try{localStorage.setItem(key,JSON.stringify(state));}catch{}
 }
 function reset(){
  state=null;
  try{localStorage.removeItem(key);localStorage.removeItem('aster-6-redactor-v1');return true;}catch{return false;}
 }
 function start(){
  stroke=null;
  setStage('redactor');
  if(!state){
   root.innerHTML=`<section class="rd-intro" aria-label="External audit">
    <p>An external auditor has arrived at Aster &amp; Co.</p>
    <p>Three documents are waiting on your desk.</p>
    <p>Some information must remain <span>confidential.</span></p>
    <p class="rd-demo">Once you're done, stamp each copy.
     <strong>SUBMITTED</strong>
    </p>
    <div class="rd-task">
     <small>External audit　 /　 Three documents</small>
     <h1>Black out sensitive information.<br>Keep the evidence readable.</h1>
     ${action('begin','Click to begin　→')}
    </div>
   </section>`;
   return;
  }
  save();draw();
 }
 const action=(id,label)=>`<button data-red="${id}">${label}</button>`;
 function result(doc,{ok,exposed,missing}){
  const done=ok&&state.index===2;
  const stories=action('stories','Other stories');
  const primary=done?stories:ok?action('next','Next document　→'):action('retry','Retry document');
  const title=done?'Audit complete':ok?'Copy accepted':exposed.length?'Private data disclosed':'Evidence missing';
  return `<div class="rd-shade"><div class="rd-result${ok?'':' rejected'}" role="status">
   <small>EXTERNAL AUDIT　 /　 ${doc.ref}　 ·　 DELIVERED</small>
   <h1>${title}</h1>
   ${exposed.length?'<p>Maya received private information: '+exposed.join(', ')+'.</p>':''}
   ${missing.length?'<p>The auditor could not verify the following: '+missing.join(', ')+'.</p>':''}
   <p>${ok?doc.lesson:'The copy has already left your desk. Try again with a fresh copy of this document.'}</p>
   ${done?'<p>All three copies were accepted. You shared only the evidence needed for the review.</p>':''}
   ${primary}
   ${done?action('again','Play again'):stories}</div></div>`;
 }
 function draw(stamp=false){
  clearTimeout(idle);
  const doc=auditFiles[state.index];
  const review=state.submitted&&auditReview(state.index,state.ink);
  root.innerHTML=`<div class="rd-scene${stamp?' rd-delivered':''}">
   <aside class="rd-letter"><b>Aster &amp; Co.</b><br>Internal Memorandum<hr>
   <p>Daniel,</p><p>Our external auditor is here today. Before handing over each copy, remove personal details and confidential internal information. Leave enough to verify the figures.</p>
   <p>Once you're done, stamp each copy and hand it over to the auditor.</p></aside>
   <div class="rd-scroll"><article class="rd-page">${printAudit(doc).html}
   </article>
    ${stamp?`<strong class="rd-stamp ${review.ok?'accepted':'rejected'}">SUBMITTED</strong>`:''}
    <button class="rd-tool" data-red="submit" aria-label="Stamp and submit this document" title="Stamp and submit"></button>
   </div>
   <div class="rd-nav">${action('stories','←　Stories')}</div>
   <div class="rd-hand" hidden></div></div>
   ${review?result(doc,review):''}`;
  page=root.querySelector('.rd-page');
  hand=root.querySelector('.rd-hand');
  words=[...page.querySelectorAll('[data-word]')];
  for(const id of state.ink)words[id]?.classList.add('ink');
  root.querySelector('.rd-scene').inert=state.submitted;
  if(!state.submitted)bindMarker();
 }
 function bindMarker(){
  // Aim toward the elbow beyond the desk. The wrist absorbs part of the
  // turn while the sleeve follows around the cuff, independently of the nib.
  function pose(x,y){
   const reach=Math.atan2(innerHeight*1.35-y,innerWidth*.94-x)*180/Math.PI;
   const turn=Math.max(-26,Math.min(42,reach-36));
   hand.style.translate='calc('+x+'px - 1.356%) calc('+y+'px - 19.219%)';
   hand.style.rotate=(turn*.74)+'deg';
   hand.style.setProperty('--bend',(turn*.26)+'deg');
  }
  const move=e=>{
   hand.hidden=false;
   clearTimeout(idle);
   hand.classList.remove('idle');
   idle=setTimeout(()=>{if(!stroke)hand.classList.add('idle');},1100);
   pose(e.clientX,e.clientY);
   if(!stroke||stroke.id!==e.pointerId)return;
   const dx=e.clientX-stroke.x,dy=e.clientY-stroke.y;
   const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));
   const previousCount=state.ink.length;
   for(let j=1;j<=steps;j++){
    const el=document.elementFromPoint(stroke.x+dx*j/steps,stroke.y+dy*j/steps)?.closest('[data-word]');
    if(!el||!page.contains(el)||el.classList.contains('ink'))continue;
    el.classList.add('ink');
    state.ink.push(Number(el.dataset.word));
   }
   stroke.x=e.clientX;stroke.y=e.clientY;
   if(state.ink.length!==previousCount)save();
  };
  page.onpointermove=move;
  page.onpointerleave=()=>{hand.hidden=true;};
  page.onpointerdown=e=>{
   if(e.button!==0||stroke)return;
   page.setPointerCapture(e.pointerId);
   stroke={id:e.pointerId,x:e.clientX,y:e.clientY};
   move(e);
  };
  page.onlostpointercapture=()=>{
   stroke=null;
   clearTimeout(idle);
   idle=setTimeout(()=>hand.classList.add('idle'),1100);
  };
 }
 let changing=false;
 root.onclick=e=>{
  const button=e.target.closest('[data-red]');
  if(!button||stroke||changing)return;
  const cmd=button.dataset.red;
  if(cmd==='submit'||!document.startViewTransition||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   return activate(cmd);
  }
  changing=true;
  const transition=document.startViewTransition(()=>{
   if(!root.hidden)activate(cmd);
  });
  const unlock=()=>{changing=false;};
  transition.finished.then(unlock,unlock);
 };
 function activate(cmd){
  if(cmd==='stories')return showBadges();
  if(!state){
   if(cmd==='begin'){state=fresh(0);start();}
   return;
  }
  if(cmd==='again'){
   reset();return start();
  }
  if(state.submitted){
   if(cmd==='retry'){state=fresh(state.index);return start();}
   if(cmd==='next'&&state.index<2&&auditReview(state.index,state.ink).ok){
    state=fresh(state.index+1);start();
   }
   return;
  }
  if(cmd==='submit'){state.submitted=true;save();draw(true);}
 }
 return {start,time,saved:()=>!!state,reset};
}
