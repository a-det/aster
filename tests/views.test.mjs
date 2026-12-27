// Template/state smoke checks. These do not replace a real-browser playthrough.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function session(reduced=false,localStorage){
 const elements=new Map();
 const element=()=>({animate(){},getAnimations(){return []},style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false;}},setAttribute(){},addEventListener(){},insertAdjacentHTML(){},append(child){elements.set('#'+child.id,child);},pause(){},focus(){},remove(){},querySelector(){return element();},querySelectorAll(){return []},innerHTML:'',textContent:'',hidden:false});
 const document={hidden:false,activeElement:null,querySelector(s){if(!elements.has(s))elements.set(s,element());return elements.get(s);},querySelectorAll(){return []},createElement:element,addEventListener(){},body:element()};
 const context=vm.createContext({document,performance,getComputedStyle:()=>({opacity:'0.4'}),window:{localStorage,matchMedia:query=>({matches:reduced&&query.includes(": reduce")}),addEventListener(key,fn){this[key]=fn;}},innerWidth:1920,innerHeight:1080,setTimeout(fn){return fn;},clearTimeout(){},setInterval(){},Date,console,location:{reload(){}}});
 const code=['window','takeaway','engine','rewind','night','redactor'].map(n=>readFileSync('src/'+n+'.js','utf8')).join('\n').replace(/^import .*?;\n/gm,'').replace(/^export /gm,'')+'\n'+readFileSync('src/app.js','utf8').replace(/^import .*?;\n/gm,'');
 vm.runInContext(code,context);
 for(const id of ["#alex-badge","#sarah-badge","#daniel-badge"])elements.get(id).play=()=>Promise.resolve();
 return expression=>vm.runInContext(expression,context);
}
test('standalone artifact includes all code and no remote dependencies',()=>{
 const html=readFileSync('dist/index.html','utf8');
 assert.ok(!html.includes('src="src/app.js"'));
 assert.equal(html.match(/data:video\/mp4;base64,/g)?.length,8);
 for(const name of ['badges.jpg','completed.svg','reception.mp4','alex-badge.mp4','sarah-badge.mp4','sarah-office.mp4','daniel-badge.mp4']){
  assert.ok(html.includes(readFileSync('src/'+name).toString('base64')));
 }
 assert.doesNotMatch(html,/sessionStorage|Reset progress|Continue Rewind/);
 assert.ok(!html.includes('href="src/style.css"'));
 assert.ok(!/<(?:script|link)[^>]+(?:src|href)="https?:/.test(html));
 const script=html.match(/<script>([\s\S]*)<\/script>/)[1];
 assert.doesNotThrow(()=>new vm.Script(script));
});
test('All three stories use defined animations for their introductory lines',()=>{
 const css=readFileSync('src/style.css','utf8');
 const keyframes=new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(match=>match[1]));
 for(const selector of ['.rw-narrative p','.rd-intro p','.ah-lines p']){
  const rules=css.split('}').filter(rule=>rule.trim().startsWith(selector));
  const names=rules.flatMap(rule=>[...rule.matchAll(/animation:\s*([\w-]+)/g)].map(match=>match[1]));
  assert.ok(names.length,selector);
  for(const name of names)assert.ok(keyframes.has(name),selector+' needs @keyframes '+name);
 }
});
test('the offline build includes the three-sided monitor',()=>{
 const html=readFileSync('dist/index.html','utf8');
 assert.ok(html.includes(readFileSync('src/office.png').toString('base64')));
});
test('arrival plays once, waits for the clip and returns to a fresh opening on history navigation',()=>{
 const run=session();
 assert.equal(run("stage"),'intro');
 assert.equal(run("!$('#entrance').hidden&&!reception.hidden"),true);
 run("let plays=0;reception.play=()=>{plays++;return Promise.resolve()};$('#play').onclick();$('#play').onclick()");
 assert.equal(run("plays"),1);
 assert.equal(run("stage"),'arriving');
 run("reception.currentTime=5;reception.ended=true;reception.onended()");
 assert.equal(run("stage"),'lobby');
 assert.equal(run("!$('#entrance').hidden&&!reception.hidden"),true);
 run("$('#pass0').onclick()");
 assert.equal(run("!$('#entrance').hidden&&!reception.hidden"),true);
 assert.equal(run("stage"),'scanning');
 run("alexBadge.onplaying()");
 assert.equal(run("$('#entrance').hidden&&!alexBadge.hidden"),true);
 run("showBadges()");
 assert.equal(run("!$('#entrance').hidden&&!reception.hidden&&alexBadge.hidden"),true);
 run("window.pagehide({persisted:true})");
 assert.equal(run("pending.size"),0);
 assert.equal(run("stage"),'intro');
 assert.equal(run("!$('#entrance').hidden&&!reception.hidden"),true);
 assert.equal(run("reception.currentTime"),0);
 run("reception.error=true;$('#play').onclick()");
 assert.equal(run("$('#entrance').hidden"),true);
 assert.equal(run("stage"),'lobby');
});
test('wins survive replay and browser history',()=>{
 const run=session(true);
 run("showBadges();showBadges()");
 assert.ok(run("[0,1,2].every(i=>$('#stamp'+i).hidden)"));
 run("completeStory('sarah');completeStory('sarah');showBadges()");
 assert.ok(run("$('#stamp0').hidden&&!$('#stamp1').hidden&&$('#stamp2').hidden"));
 assert.equal(run("badgeHeading.textContent"),'Choose your badge');
 run("completeStory('alex');completeStory('daniel');showBadges()");
 assert.equal(run("badgeHeading.textContent"),'All stories completed');
 run("$('#pass0').onfocus();$('#pass0').onblur()");
 assert.equal(run("badgeHeading.textContent"),'All stories completed');
 run("window.pagehide({persisted:true});showBadges()");
 assert.equal(run("badgeHeading.textContent"),'All stories completed');
 assert.ok(run("[0,1,2].every(i=>!$('#stamp'+i).hidden)"));
});
test('reload restores only earned stamps even when leaving before reception',()=>{
 const data=new Map([['legacy','untouched'],['aster.completed.alex','invalid']]);
 const storage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
 session(true,storage)("completeStory('sarah')");
 assert.equal(data.get('aster.completed.sarah'),'1');
 const run=session(true,storage);
 assert.equal(run('stage'),'intro');
 run("$('#stamp1').animate=()=>{throw Error('Reduced motion')};showBadges()");
 assert.ok(run("$('#stamp0').hidden&&!$('#stamp1').hidden&&$('#stamp2').hidden"));
 assert.equal(run("badgeHeading.textContent"),'Choose your badge');
 run("completeStory('alex');completeStory('daniel')");
 const reload=session(false,storage);
 reload("const stamped=[];for(let i=0;i<3;i++)$('#stamp'+i).animate=()=>stamped.push(i);showBadges()");
 assert.equal(reload("stamped.join()"),'0,1,2');
 reload("$('#pass1').onclick();$('#sarah-stories').onclick()");
 assert.equal(reload("stamped.join()"),'0,1,2,0,1,2');
 assert.equal(reload('badgeHeading.textContent'),'All stories completed');
 assert.ok(reload("[0,1,2].every(i=>!$('#stamp'+i).hidden)"));
 assert.equal(data.get('legacy'),'untouched');
});
test('returning to the menu animates previous and new stamps together',()=>{
 const run=session();
 run("const stamped=[];for(let i=0;i<3;i++)$('#stamp'+i).animate=()=>stamped.push(i)");
 run("completeStory('alex');showBadges();stamped.length=0");
 run("completeStory('sarah');$('#sarah-stories').onclick()");
 assert.equal(run("stamped.join()"),'0,1');
 assert.ok(run("$('#stamp2').hidden"));
});
test('blocked storage keeps earned stamps in memory',()=>{
 const blocked=()=>{throw Error('Storage disabled')};
 const run=session(true,{getItem:blocked,setItem:blocked});
 run("completeStory('alex');showBadges()");
 assert.equal(run("$('#stamp0').hidden"),false);
});
test('badge previews only start short fades after the opening reveal',()=>{
 const run=session();
 run(`let fades=0;
 const reveal={animationName:'reveal',playState:'running'};
 badgeHeading.getAnimations=()=>[reveal];
 badgeHeading.animate=()=>fades++;
 showBadges()`);
 assert.equal(run('fades'),0);
 run("$('#pass0').onpointerenter()");
 assert.equal(run('fades'),0);
 run("reveal.playState='finished';$('#pass0').onpointerleave()");
 assert.equal(run('fades'),1);
});
test('badge previews follow pointer and keyboard focus until a story is selected',()=>{
 const run=session();
 run('showBadges()');
 run("$('#pass0').onpointerenter()");
 assert.equal(run("$('#lobby h2').textContent"),'One More Request');
 run("$('#pass0').onpointerleave()");
 assert.equal(run("$('#lobby h2').textContent"),'Choose your badge');
 run("$('#pass1').onfocus()");
 assert.equal(run("$('#lobby h2').textContent"),'Rewind');
 run("$('#pass0').onpointerenter();$('#pass0').onpointerleave()");
 assert.equal(run("$('#lobby h2').textContent"),'Rewind');
 run("$('#pass1').onblur()");
 assert.equal(run("$('#lobby h2').textContent"),'Choose your badge');
 run("$('#pass2').onclick();$('#pass2').onblur();$('#pass0').onpointerenter()");
 assert.equal(run("$('#lobby').hidden"),false);
 assert.equal(run("$('#passes').hidden"),true);
 assert.equal(run("activeScan===danielBadge"),true);
});
test('Alex starts after the scan, ignores extra clicks and can leave and retry',()=>{
 const run=session();
 run("showBadges();$('#pass0').onclick();alexBadge.onplaying();$('#pass1').onclick()");
 assert.equal(run("stage"),'scanning');
 assert.equal(run("alexBadge.hidden"),false);
 run("showBadges();alexBadge.onended()");
 assert.equal(run("stage"),'lobby');
 run("alexBadge.currentTime=2;$('#pass0').onclick()");
 assert.equal(run("alexBadge.currentTime"),0);
 run("alexBadge.onplaying();alexBadge.duration=4;alexBadge.currentTime=3.6;alexBadge.ontimeupdate()");
 assert.equal(run("stage"),'night-intro');
 assert.equal(run("alexBadge.hidden"),false);
 run("alexBadge.onended();beginNight.onclick()");
 assert.equal(run("stage"),'night-intro');
 run("[...pending].at(-1)();beginNight.onclick()");
 assert.equal(run("stage"),'night');
 assert.equal(run("nightIntro.inert"),true);
 assert.equal(run("alexBadge.hidden"),true);
});
test('a failed scan still starts One More Request',()=>{
 const run=session();
 run("showBadges();$('#pass0').onclick();alexBadge.onerror()");
 assert.equal(run("stage"),'night-intro');
 run("showBadges();beginNight.onclick()");
 assert.equal(run("stage"),'lobby');
 assert.equal(run("pending.size"),0);
});
test('reduced motion goes straight to the static Alex title',()=>{
 const run=session(true);
 run("showBadges();$('#pass0').onclick()");
 assert.equal(run("stage"),'night-intro');
 assert.equal(run("pending.size"),0);
 run("beginNight.onclick()");
 assert.equal(run("stage"),'night');
});
test('leaving Sarah’s scan cancels it and a failed replay still opens her briefing',()=>{
 const run=session();
 run("showBadges();$('#pass1').onclick();sarahBadge.onplaying();showBadges()");
 assert.equal(run("sarahBadge.hidden"),true);
 run("$('#pass0').onclick();sarahBadge.onended()");
 assert.equal(run("stage"),'scanning');
 run("showBadges();$('#pass1').onclick();sarahBadge.onerror()");
 assert.equal(run("stage"),'briefing');
 assert.equal(session(true)("showBadges();$('#pass1').onclick();stage"),'briefing');
});
test('Sarah’s full scan leads straight to her briefing',()=>{
 const run=session();
 run("showBadges();$('#pass1').onfocus();$('#pass1').onclick();sarahBadge.onplaying()");
 run("sarahBadge.duration=4;sarahBadge.currentTime=3.6;sarahBadge.ontimeupdate?.()");
 assert.equal(run("stage"),'scanning');
 run("sarahBadge.onended()");
 assert.equal(run("stage"),'briefing');
 assert.equal(run("sarahBadge.hidden"),true);
 assert.equal(run("pending.size"),0);
});
test('Daniel scans the right badge in full before the audit and can retry',()=>{
 const run=session();
 run("showBadges();$('#pass2').onfocus()");
 assert.equal(run("$('#lobby h2').textContent"),'The Redactor');
 run("$('#pass2').onclick();danielBadge.onplaying();danielBadge.currentTime=2;showBadges()");
 assert.equal(run("danielBadge.hidden"),true);
 run("danielBadge.onended()");
 assert.equal(run("stage"),'lobby');
 run("$('#pass2').onclick();danielBadge.onplaying();$('#pass1').onclick()");
 assert.equal(run("danielBadge.currentTime"),0);
 assert.equal(run("danielBadge.hidden"),false);
 run("danielBadge.duration=4;danielBadge.currentTime=3.6;danielBadge.ontimeupdate?.()");
 assert.equal(run("stage"),'scanning');
 run("danielBadge.onended()");
 assert.equal(run("stage"),'redactor');
 assert.equal(run("danielBadge.hidden"),true);
 assert.match(run("$('#redactor').innerHTML"),/An external auditor has arrived/);
});
test('Daniel can start the audit with reduced motion or a failed scan',()=>{
 assert.equal(session(true)("showBadges();$('#pass2').onclick();stage"),'redactor');
 assert.equal(session()("showBadges();$('#pass2').onclick();danielBadge.onerror();stage"),'redactor');
});
test('Sarah’s briefing shows the folder, both documents and no permission lesson',()=>{
 const run=session();
 run('rewind.start()');
 assert.equal(run('stage'),'briefing');
 const html=run("$('.rw-copy').innerHTML");
 assert.doesNotMatch(html,/\.<\/p>/);
 assert.match(html,/Yesterday, you shared a folder.*External Client/s);
 assert.match(html,/Commercial Proposal.docx.*Internal Negotiation Notes.docx.*Click to begin/s);
 assert.doesNotMatch(html,/12%|Manage Access|internal use only|STEP/i);
});
test('Sarah starts one rotation and ignores a late completion after leaving',()=>{
 const run=session();
 run(`
  const office=$('#sarah-office');
  let plays=0;
  office.play=()=>{plays++;return Promise.resolve();};
  const begin=()=>$('#briefing').onclick({target:{closest:()=>true}});
  rewind.start();
  begin();
  begin();
  const finish=office.onended;
 `);
 assert.equal(run('plays'),1);
 assert.equal(run('stage'),'briefing');
 assert.equal(run("$('#rewind').innerHTML"),'');
 run('office.currentTime=2;showBadges();rewind.start();begin();finish()');
 assert.equal(run('office.currentTime'),0);
 assert.equal(run('plays'),2);
 assert.equal(run('stage'),'briefing');
 run('showBadges()');
 assert.equal(run('office.onended'),null);
});
test('Sarah can read Outlook with reduced motion or failed video playback',async()=>{
 for(const reduced of [true,false]){
  const run=session(reduced);
  run(`
   const performance={now:()=>0},requestAnimationFrame=()=>1,cancelAnimationFrame=()=>{};
   let plays=0;
   $('#sarah-office').play=()=>{plays++;return Promise.reject(Error('Playback unavailable'));};
   rewind.start();
   $('#briefing').onclick({target:{closest:()=>true}});
  `);
  await Promise.resolve();
  assert.equal(run('plays'),reduced?0:1);
  assert.equal(run('stage'),'rewind');
  assert.match(run("$('#rewind').innerHTML"),/Re: Request for a 12% discount/);
 }
});
test('Outlook introduces the leak before the first rewind',()=>{
 const run=session();
 const first=run('opening(icon)');
 const [mail,notification]=first.split("</article>");
 assert.match(mail,/External Client.*We saw that you can offer us a discount of up to 12%.*full 12% discount before signing the contract/s);
 assert.doesNotMatch(mail,/internal notes/i);
 assert.match(notification,/Microsoft Teams.*Supervisor.*Aster &amp; Co.*get access to our internal notes.*confidential!.*Hold to rewind/s);
 assert.doesNotMatch(first,/Outlook\s*\/|10:07 AM|Inbox/);
 assert.doesNotMatch(first,/rw-inbox|rw-explorer|rw-command|rw-controls| · /);
});
test('Word and Teams identify each sender by role and company',()=>{
 const run=session();
 assert.match(run("toast(icon,'Joined',true)"),/rw-join.*rw-elena">EC.*External Client<\/strong>, Northstar.*Joined/s);
 assert.match(run("opening(icon)"),/rw-notifications rw-teams/);
 assert.doesNotMatch(run("toast(icon,'Joined',true)"),/rw-teams/);
 for(const text of ['greeting','finance','blocked']){
  assert.match(run('toast(icon,'+text+')'),/rw-notice rw-teams.*Microsoft Teams.*dismiss.*Supervisor/s);
 }
 assert.match(run("toast(icon,greeting)"),/rw-priya">S<.*Supervisor<\/strong>, Aster &amp; Co./s);
 for(const view of ["briefing(icon)","opening(icon)","accessPanel(newMorning(),'links')"])
  assert.doesNotMatch(run(view).replace(/<[^>]*>/g,''),/Elena|Priya/i);
});
test('the internal file has document-level sharing, separate from the client proposal',()=>{
 const run=session();
 const notes=run('wordWindow(icon,true)');
 assert.match(notes,/INTERNAL ONLY.*Negotiation Notes.*Client: Northstar.*The client is expected to ask for a discount/s);
 assert.doesNotMatch(notes,/<table>|€184,000/);
 assert.match(notes,/data-rw="people"[^>]*>[^]*? Share<\/button>/);
 const panel=run("accessPanel(newMorning(),'people')");
 assert.match(panel,/Manage Access.*Supervisor.*External Client/s);
 assert.doesNotMatch(panel,/Copy Link|Share…/);
 assert.doesNotMatch(run('wordWindow(icon,false)'),/INTERNAL ONLY|12%| Share<\/button>/);
 assert.match(run("accessPanel(newMorning(),'elena')"),/Supervisor.*Can edit.*External Client.*Access through Northstar folder.*Can view.*Remove access/s);
});
function startSarahMorning(reduced=false){
 const run=session(reduced);
 run(`
  let ms=0,frame;
  const performance={now:()=>ms};
  const requestAnimationFrame=callback=>{frame=callback;};
  const cancelAnimationFrame=()=>{};
  const advance=duration=>frame(ms+=duration);
  const hold=$('.rw-hold');
  hold.setPointerCapture=hold.style.setProperty=()=>{};
  $('.rw-presence').lastElementChild={style:{}};
  const tap=(rw,selector='#rewind')=>$(selector).onclick({target:{closest:()=>({dataset:{rw}})}});
  rewind.start();
  $('#sarah-office').error=true;
  $('#briefing').onclick({target:{closest:()=>true}});
  advance(7000);
  $('#rewind').onpointerdown({target:{closest:()=>hold},button:0,pointerId:1});
  advance(2500);
  tap('notes');
 `);
 return run;
}
test('the supervisor keeps writing and sends updates while Sarah is away from the notes',()=>{
 const run=startSarahMorning();
 assert.equal(run("$('#rw-sentence').textContent"),'We should start by review');
 run("advance(500);tap('files');advance(9500)");
 assert.match(run("$('.rw-notifications').innerHTML"),/External Client/);
 run("tap('proposal');advance(25000)");
 assert.match(run("$('.rw-notifications').innerHTML"),/Finance just got back/);
 run("tap('files');tap('notes')");
 assert.match(run("$('#rw-sentence').textContent"),/discussing the final price\.$/);
 assert.equal(run("$('#rw-heading').textContent"),'');
 run("advance(8000)");
 assert.equal(run("$('#rw-heading').textContent"),'Maximum discount');
});
test('Manage Access stays open when switching or reselecting tabs',()=>{
 const run=startSarahMorning();
 run("tap('people')");
 for(const tab of ['people','groups','groups','links','links','people']){
  run(`tap('tab-${tab}')`);
  assert.match(run("$('.rw-over').innerHTML"),new RegExp(`data-rw="tab-${tab}" class="rw-tab"`));
 }
 run("tap('elena');tap('tab-people')");
 assert.match(run("$('.rw-over').innerHTML"),/External Client/);
 assert.doesNotMatch(run("$('.rw-over').innerHTML"),/rw-options/);
 run("tap('people')");
 assert.equal(run("$('.rw-over').innerHTML"),'');
});
test('Sarah sees the limit for 1.5 seconds before winning, including after restoring editing',()=>{
 for(const paused of [false,true]){
  const run=startSarahMorning();
  if(paused)run("tap('priya-view')");
  run("tap('elena-none')");
  if(paused){
   run('advance(60000)');
   assert.match(run("$('.rw-over').innerHTML"),/Manage Access/);
   assert.equal(run("$('#rw-limit').textContent"),'');
   run("tap('priya-edit')");
  }
  assert.equal(run("$('.rw-over').innerHTML"),'');
  assert.ok(run("$('#rewind').inert && $('footer').inert"));
  run('advance(3500)');
  assert.equal(run("$('#rw-limit').textContent"),'Maximum approved discount: 12%');
  run('advance(1499)');
  assert.ok(run("$('#sarah-end').hidden && !completed.has('sarah')"));
  run('advance(1)');
  assert.match(run("$('#sarah-end').innerHTML"),/Information protected.*Agreement signed at full price.*Other stories.*Play again/s);
  assert.match(run("$('#sarah-end').innerHTML"),/Key takeaway.*Give people access/);
  assert.doesNotMatch(run("$('#sarah-end').innerHTML"),/In Word/);
  assert.ok(run("completed.has('sarah')"));
  run("tap('again','#sarah-end')");
  assert.ok(run("$('#sarah-end').hidden && !$('#rewind').inert"));
  assert.match(run("$('#rewind').innerHTML"),/Hold to rewind/);
 }
});
test('a leak returns to the notes and Rewind skips the email and clears permissions',()=>{
 const run=startSarahMorning();
 run("tap('elena-edit');tap('proposal');advance(55000);advance(1499)");
 assert.ok(run("$('#sarah-end').hidden && $('#rw-limit').textContent.endsWith('12%')"));
 run('advance(1)');
 assert.match(run("$('#sarah-end').innerHTML"),/rejected.*Information leaked.*Confidential data exposed to the client.*12%.*In Word, look for a way to remove the client’s access to the internal notes.*Rewind.*Other stories/s);
 assert.match(run("$('#sarah-end').innerHTML"),/Key takeaway.*Anyone with viewing access/);
 assert.doesNotMatch(run("$('#sarah-end').innerHTML"),/Share|Manage Access/);
 assert.ok(run("!completed.has('sarah')"));
 run("tap('retry','#sarah-end');advance(400);advance(400)");
 assert.ok(run("$('#sarah-end').hidden && !$('#rewind').inert && !document.hidden"));
 assert.equal(run("$('#clock').textContent"),'08:53\n19/11/2026');
 assert.doesNotMatch(run("$('#rewind').innerHTML"),/Hold to rewind/);
 run("tap('notes');tap('people')");
 assert.match(run("$('.rw-over').innerHTML"),/External Client.*Can view/s);
 run("advance(55000);advance(1500);tap('stories','#sarah-end')");
 assert.ok(run("stage==='lobby' && $('#sarah-end').hidden && !completed.has('sarah')"));
});
test('reduced motion skips the retry animation but preserves the reading pause',()=>{
 const run=startSarahMorning(true);
 run("advance(55000);advance(1499)");
 assert.ok(run("$('#sarah-end').hidden"));
 run("advance(1);tap('retry','#sarah-end')");
 assert.ok(run("$('#sarah-end').hidden && !$('#rewind').inert"));
 assert.match(run("$('#rewind').innerHTML"),/rw-explorer/);
 assert.equal(run("$('.rw-document').innerHTML"),'');
});
test('releasing early restores Outlook, a full hold starts a fresh morning and leaving discards it',()=>{
 const run=session();
 run(`
  let ms=0,frame;
  const performance={now:()=>ms};
  const requestAnimationFrame=callback=>{frame=callback;};
  const cancelAnimationFrame=()=>{};
  const advance=duration=>frame(ms+=duration);
  const hold=$('.rw-hold');
  hold.toggleAttribute=hold.setPointerCapture=hold.style.setProperty=()=>{};
  const press=()=>$('#rewind').onpointerdown({target:{closest:()=>hold},button:0,pointerId:1});
  rewind.start();
  $('#sarah-office').play=()=>Promise.resolve();
  $('#briefing').onclick({target:{closest:()=>true}});
  $('#sarah-office').ended=true;
  $('#sarah-office').onended();
 `);
 assert.match(run("$('#rewind').innerHTML"),/rw-fade/);
 assert.equal(run("$('#sarah-stories').hidden"),true);
 assert.ok(run("!$('#briefing').hidden && $('.glass').style.opacity===0"));
 assert.equal(run("advance(200);$('#briefing').style.opacity"),.5);
 assert.equal(run("advance(200);$('#briefing').hidden"),true);
 assert.equal(run("advance(200);$('.rw-fade').style.opacity"),.5);
 assert.equal(run("$('.glass').style.opacity"),.5);
 run("advance(600)");
 assert.match(run("$('#rewind').innerHTML"),/Re: Request for a 12% discount/);
 assert.equal(run("$('#sarah-stories').hidden"),false);
 run(`
  advance(7000);
  press();
  advance(1250);
 `);
 assert.equal(run("$('#clock').textContent"),'09:30\n19/11/2026');
 assert.equal(run("hold.dataset.time"),'09:30');
 run("$('#rewind').onpointerup({pointerId:1});advance(600)");
 assert.equal(run("$('#clock').textContent"),'10:07\n19/11/2026');
 run("press();advance(2500);advance(65000)");
 assert.equal(run("$('#clock').textContent"),'08:53\n19/11/2026');
 assert.match(run("$('#rewind').innerHTML"),/Today, 08:41<.*Today, 08:53</s);
 run("showBadges();rewind.start()");
 assert.equal(run("stage"),'briefing');
 assert.equal(run("$('#rewind').innerHTML"),'');
 assert.equal(run("rewind.time()"),'10:07');
});
test('incoming phone events lift once and manual pickup cancels a pending lift',()=>{
 const run=session();
 run(`let queue=[];
 const demo=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,callback)=>queue.push(callback)});
 const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 demo.start();tap('portal');tap('signin');`);
 for(const actions of [[],['approve','day23','event0']]){
  for(const a of actions)run(`tap('${a}')`);
  assert.equal(run("$('#phone-layer').hidden"),true);
  assert.equal(run('queue.length'),1);
  run("tap('phone');queue.shift()()");
  assert.equal(run("$('#phone-layer').hidden"),false);
 }
 run("tap('deny');queue.shift()()");
 assert.equal(run("$('#phone-layer').hidden"),false);
 assert.match(run("$('#phone-alert').innerHTML"),/Sarah Mitchell/);
 run(`const openings=[];
 $('#phone-app').animate=(...args)=>openings.push(args);
 tap('read')`);
 assert.equal(run('queue.length'),0);
 run("tap('leaving');queue.shift()()");
 const chat=()=>run("$('#phone-app').innerHTML");
 assert.match(chat(),/restaurant.*twenty minutes/s);
 assert.doesNotMatch(chat(),/sms-reply|Draft|Sarah is typing/);
 run('queue.shift()()');
 assert.match(chat(),/You said that twenty minutes ago!.*Sarah is typing/s);
 assert.equal(run("$('#phone-alert').hidden"),true);
 run('queue.shift()()');
 assert.equal(run("$('#phone-alert').hidden"),false);
 assert.match(chat(),/Sarah is typing/);
 assert.equal(chat().match(/sms mine/g).length,1);
 assert.match(run("$('#phone-alert').innerHTML"),/Michael from IT/);
 run("tap('read')");
 assert.match(chat(),/Michael from IT/);
 assert.equal(run('openings.length'),2);
 run("tap('spring');tap('recent');tap('contacts');tap('spring');tap('request')");
 assert.equal(run('openings.length'),6);
 for(const animation of run('openings')) assert.deepEqual(animation,run('openings[0]'));
});
test('the offline chapter embeds every app icon and uses the simulated number match',()=>{
 const html=readFileSync('dist/index.html','utf8');
 for(const name of ['teams','word','outlook','messages','authenticator','contacts','phone']){
  assert.ok(html.includes(readFileSync('src/icons/'+name+'.jpg').toString('base64')));
 }
 const run=session();
 run("let showPhone; const sim=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,fn)=>showPhone=fn});sim.start()");
 assert.match(run("$('#night-screen').innerHTML"),/Microsoft Teams.*Everyone else has gone home. I’m still here if you need anything.*so late, Alex.*HR calendar.*Open company portal/s);
 run("const press=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});press('portal');press('signin');showPhone()");
 assert.match(run("$('#night-screen').innerHTML"),/match-code">42/);
 assert.match(run("$('#phone-app').innerHTML"),/Microsoft Authenticator.*Alex Morgan<em>21:43<\/em>/s);
 run("press('mismatch')");
 assert.match(run("$('#phone-app').innerHTML"),/doesn’t match/);
 run("press('mismatch');press('mismatch')");
 assert.match(run("$('#night-end').innerHTML"),/Game over.*Account locked.*<strong>IT alerted<\/strong>.*three times.*42/);
 assert.match(run("$('#night-end').innerHTML"),/Key takeaway.*When signing in/);
 assert.ok(run("!$('#phone-layer').hidden && $('#phone-layer').inert && $('#night-end').innerHTML.includes('rejected')"));
});
test('HR sign-in keeps the Windows taskbar and hides the portal header',()=>{
 const run=session();
 run(`const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 night.start();tap('portal');`);
 assert.equal(run("$('#night-tray').hidden"),false);
 assert.doesNotMatch(run("$('#night-screen').innerHTML"),/ah-brand/);
 assert.match(run("$('#night-screen').innerHTML"),/login-brand.*HR Portal.*Sign in as Alex Morgan/);
 run("tap('signin');tap('phone');tap('approve')");
 assert.equal(run("$('#night-tray').hidden"),false);
 assert.match(run("$('#night-screen').innerHTML"),/ah-brand.*hr-calendar/);
});
test('raising and using the phone keeps the laptop login panel mounted',()=>{
 const run=session();
 run(`let lift, writes=0;
 const sim=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,fn)=>lift=fn});
 const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 sim.start();tap('portal');tap('signin');
 const laptop=$('#night-screen');
 let html=laptop.innerHTML;
 Object.defineProperty(laptop,'innerHTML',{get:()=>html,set:value=>{writes++;html=value}});
 lift();tap('mismatch');tap('spring');tap('request');`);
 assert.equal(run('writes'),0);
 assert.match(run('html'),/match-code">42/);
 run("tap('approve')");
 assert.equal(run('writes'),1);
 assert.match(run('html'),/HR calendar/);
});
test('all three sign-in requests show number selection, only Alex’s own request has a PC number',()=>{
 const run=session();
 run("let show; const sim=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,fn)=>show=fn});sim.start();const press=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});press('portal');press('signin')");
 for(const [index,actions] of [[],['approve','day23','event0'],['deny']].entries()){
  for(const a of actions)run(`press('${a}')`);
  run(index===2 ? "show();press('read');press('leaving');show();show();press('read');press('ask');show();press('request')" : 'show()');
  assert.equal(run("$('#night-screen').innerHTML.includes('match-code')"),index===0);
  const phone=run("$('#phone-app').innerHTML");
  assert.match(phone,/AM<.*Alex Morgan.*(?:HR Portal|Outlook)/s);
  assert.equal(phone.match(/>\d\d<\/button>/g).length,3);
  assert.match(phone,/No, it’s not me/);
  assert.doesNotMatch(phone,/Let it expire|data-ah=.ignore/);
  assert.doesNotMatch(phone,/>Approve<\/button>/);
 }
 run("press('spring');press('recent');press('contacts')");
 assert.match(run("$('#phone-app').innerHTML"),/Contacts.*IT Service Desk.*Work · Ext\. 101/s);
});
test('any number on the first unexpected request explains the unauthorized sign-in',()=>{
 for(const action of ['approve','miss']){
  const run=session();
  run(`let lift;
   const sim=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,fn)=>lift=fn});
   const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
   sim.start();tap('portal');tap('signin');lift();tap('approve');tap('day23');tap('event0');lift();tap('${action}')`);
  const end=run("$('#night-end').innerHTML");
  assert.match(end,/Game over.*Account compromised.*<strong>Unauthorized sign-in approved<\/strong>.*You approved a sign-in you didn’t start/);
  assert.match(end,/Key takeaway.*Only approve/);
  assert.doesNotMatch(end,/fake IT text/);
 }
});
test('Michael gives the number before the Outlook sign-in appears',()=>{
 for(const choice of ['ask','channel']){
  const run=session();
  run("let show; const sim=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,fn)=>show=fn,onComplete:()=>completeStory('alex')});sim.start();const press=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});press('portal');press('signin');show();press('approve');press('day23');press('event0');show();press('deny');show();press('read');press('leaving');show();show();press('read')");
  assert.doesNotMatch(run("$('#phone-app').innerHTML"),/End conversation|Who can confirm|data-ah="request"/);
  run("press('spring');press('request')");
  assert.match(run("$('#phone-app').innerHTML"),/Alex Morgan<em>21:49<\/em>.*No pending requests/s);
  run(`press('spring');press('messages');press('${choice}')`);
  const chat=run("$('#phone-app').innerHTML");
  assert.match(chat,/Outlook.*Choose 67/);
  assert.doesNotMatch(chat,/New sign-in request/);
  assert.equal(chat.includes('main line'),choice==='channel');
  run("show()");
  assert.doesNotMatch(run("$('#phone-app').innerHTML"),/New sign-in request/);
  assert.match(run("$('#phone-alert').innerHTML"),/now.*Authenticator<\/b>New sign-in request<\/span>$/);
  assert.equal(run("$('#phone-alert').dataset.ah"),'request');
  run("press('request')");
  assert.match(run("$('#phone-app').innerHTML"),/data-ah="approve"[^>]*>67<\/button>/);
  assert.doesNotMatch(run("$('#phone-app').innerHTML"),/Let it expire|data-ah=.ignore/);
  if(choice==='ask'){
   run("press('approve')");
   assert.equal(run("!$('#phone-layer').hidden && $('#phone-layer').inert && !$('#night-monitor').hidden && !$('#night-end').hidden"),true);
   assert.match(run("$('#night-end').innerHTML"),/Game over.*Account compromised.*<strong>Unauthorized sign-in approved<\/strong>.*chose 67.*Try again/);
   assert.match(run("$('#night-end').innerHTML"),/Key takeaway.*Selecting a matching number/);
   assert.doesNotMatch(run("$('#night-end').innerHTML"),/One More Request|Friday|21:/);
   assert.equal(run("completed.size"),0);
   continue;
  }
  run("press('spring');press('messages');press('spring');press('request');press('deny')");
  assert.equal(run("!$('#phone-layer').hidden && $('#phone-layer').inert && !$('#night-monitor').hidden && !$('#night-end').hidden"),true);
  assert.ok(run("completed.has('alex')"));
  assert.match(run("$('#night-end').innerHTML"),/Minigame complete.*Account protected.*<strong>IT alerted automatically<\/strong>.*You denied another.*Other stories.*Play again/);
  assert.match(run("$('#night-end').innerHTML"),/Key takeaway.*Repeated requests/);
 }
});
test('the iPhone home indicator keeps the phone raised on repeat taps',()=>{
 const run=session();
 run("night.start();const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});tap('portal');tap('signin');tap('phone');tap('spring');tap('spring')");
 assert.equal(run("$('#phone-layer').hidden"),false);
 assert.doesNotMatch(run("$('#phone-app').innerHTML"),/Return to PC/);
 run("tap('recent');tap('contacts');tap('spring');tap('messages')");
 assert.equal(run("$('#phone-layer').hidden"),false);
 assert.match(run("$('#phone-app').innerHTML"),/Messages/);
 run("$('#night').onclick({target:Object.assign($('#phone-layer'),{closest:()=>null})})");
 assert.equal(run('night.phoneOpen()'),true);
 run("tap('spring');tap('request');tap('approve')");
 assert.equal(run('night.phoneOpen()'),false);
});
test('the follow-up texts and simulated requests agree and the third miss closes the phone',()=>{
 const run=session();
 run("let show; const sim=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,fn)=>show=fn});sim.start();const press=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});press('portal');press('signin');show();press('approve');press('day23');press('event0');show();press('deny');show();press('read');press('leaving');show();show();press('read');press('channel');show()");
 for(const n of [67,24,58]){
  assert.equal(run("$('#phone-layer').hidden"),false);
  assert.doesNotMatch(run("$('#phone-app').innerHTML"),/Today|21:[0-9]{2}/);
  assert.match(run("$('#phone-app').innerHTML"),new RegExp(n+'[^<]*</div></div>$'));
  if(n!==67){
   assert.equal(run("$('#phone-alert').hidden"),true);
   run("show()");
  }
  assert.equal(run("$('#phone-alert').hidden"),false);
  assert.match(run("$('#phone-alert').innerHTML"),/New sign-in request/);
  run("press('spring');press('request')");
  assert.match(run("$('#phone-app').innerHTML"),new RegExp('data-ah="approve"[^>]*>'+n+'</button>'));
  run("press('miss')");
 }
 assert.ok(run("!$('#phone-layer').hidden && $('#phone-layer').inert && $('#night-end').innerHTML.includes('rejected')"));
 assert.match(run("$('#night-end').innerHTML"),/Account locked.*<strong>IT alerted<\/strong>.*guessed three times/);
 assert.match(run("$('#night-end').innerHTML"),/Key takeaway.*Never guess/);
});

test('leaving the calendar discards the shift and cancels the pending phone pickup',()=>{
 const run=session();
 run(`const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 night.start();tap('portal');tap('signin');tap('phone');tap('approve')`);
 const screen=()=>run("$('#night-screen').innerHTML");
 assert.match(screen(),/Friday, 20 November/);
 run("tap('day23');tap('event1');tap('day23');tap('event0')");
 assert.match(screen(),/Monday, 23 November.*New employee orientation.*08:45/s);
 assert.equal(run('night.time()'),'21:47');
 run("tap('stories')");
 assert.equal(run('stage'),'lobby');
 assert.equal(run('pending.size'),0);
 run("night.start()");
 assert.match(screen(),/Microsoft Teams.*Open company portal/s);
 assert.equal(run("night.time()"),'21:42');
 assert.equal(run("night.phoneOpen()"),false);
});
test('Menu exits during phone movement, authentication, messages and calls',()=>{
 for(const steps of ['', 'ended()', "ended();tap('approve')", "ended();tap('approve');down.onended();tap('day23');tap('event0');tap('phone');tap('deny')",
   "ended();tap('approve');down.onended();tap('day23');tap('event0');tap('phone');tap('directory')"]){
  const run=session();
  run(`const up=$('#login-pickup'), down=$('#login-putdown');
   up.play=down.play=()=>Promise.resolve();
   const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
   night.start();tap('portal');tap('signin');tap('phone');
   const ended=up.onended;
   ${steps}`);
  assert.ok(run("!$('#night').inert && !$('#night-stories').hidden && !$('#night-stories').inert"));
  run("tap('stories');ended()");
  assert.ok(run("stage==='lobby' && !pending.size && !night.phoneOpen() && up.hidden && down.hidden"));
  run('night.start()');
  assert.ok(run("!$('#night-screen').inert && $('#phone-layer').hidden"));
 }
});
test('a cached page discards a phone video in progress',()=>{
 const run=session();
 run(`const clip=$('#login-pickup');
 clip.play=()=>Promise.resolve();
 const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 night.start();tap('portal');tap('signin');tap('phone');
 const ended=clip.onended;
 window.pagehide({persisted:true});ended();`);
 assert.equal(run("stage"),'intro');
 assert.equal(run("night.phoneOpen()"),false);
 assert.ok(run("clip.hidden && !$('#night').inert"));
});
test('IT can be called from Phone or Contacts throughout the incident, including SMS retries',()=>{
 const chat="tap('deny');next();tap('read');";
 const again=chat+"tap('leaving');next();next();tap('read');";
 const warning=again+"tap('ask');";
 for(const actions of ['',chat,again,warning,warning+"next();tap('miss');tap('miss');"]){
  for(const tab of ['recent','contacts','keypad']){
   const run=session();
   run(`let next;
    const sim=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,fn)=>next=fn});
    const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
    sim.start();tap('portal');tap('signin');next();tap('approve');tap('day23');tap('event0');next();
    ${actions}tap('spring')`);
   assert.match(run("$('#phone-app').innerHTML"),/data-ah="contacts"/);
   run(`tap('${tab}')`);
   if(tab==='keypad') run("tap('digit1');tap('digit0');tap('digit1');tap('dial')");
   else {
    const pane=run("$('#phone-app').innerHTML").split('<nav')[0];
    assert.match(pane,/data-ah="directory" class="contact-row".*IT Service Desk/s);
    assert.doesNotMatch(pane,/<svg/);
    if(tab==='contacts'){
     assert.doesNotMatch(pane,/contact-group|Rachel Foster/);
     assert.equal(pane.match(/class="contact-row"/g).length,1);
    }else assert.match(pane,/Recents.*Rachel Foster/s);
    run("tap('directory')");
   }
   assert.match(run("$('#phone-app').innerHTML"),/Calling….*IT Service Desk/s);
   run("const cancelled=next;tap('hangup');tap('directory');cancelled()");
   assert.equal(run("$('#night-end').hidden"),true);
   run('next()');
   const end=run("$('#night-end').innerHTML");
   assert.match(end,/Account protected.*<strong>You called the IT Service Desk<\/strong>.*IT blocked the sign-in/);
   assert.match(end,actions.startsWith(again)?/text from “Michael” was fake/:/confirmed your account is safe/);
   assert.match(end,actions.startsWith(again)?/Key takeaway.*Anyone can claim/:/Key takeaway.*Unexpected sign-in requests/);
  }
 }
});

// Use the marker's pointer handlers to prepare each document for submission.
function startAudit(run){
 run(`
  const root=$('#redactor'), sheet=root.querySelector('.rd-page');
  const query=root.querySelector;
  root.querySelector=selector=>selector==='.rd-page'?sheet:query(selector);
  sheet.contains=()=>true;
  sheet.setPointerCapture=()=>{};
  const clickRed=red=>root.onclick({target:{closest:()=>({dataset:{red}})}});
  const mark=id=>{
   document.elementFromPoint=()=>({closest:()=>({dataset:{word:id},classList:{contains:()=>false,add(){}}})});
   sheet.onpointerdown({button:0,pointerId:1,clientX:0,clientY:0});
   sheet.onlostpointercapture();
  };
  red.start();clickRed('begin');
 `);
}
test('leaving an audit always brings back the introduction on reentry',()=>{
 const run=session();
 run(`
  const clickRed=red=>$('#redactor').onclick({target:{closest:()=>({dataset:{red}})}});
  red.start();
  clickRed('submit');
 `);
 const view=()=>run("$('#redactor').innerHTML");
 assert.match(view(),/<p class="rd-secret">Some information must remain confidential<\/p>[\s\S]+stamp each copy[\s\S]+SUBMITTED[\s\S]+data-red="begin"/);
 assert.doesNotMatch(view(),/data-word=|data-red="submit"/);
 run("clickRed('begin')");
 assert.match(view(),/data-word=/);
 assert.match(view(),/class="rd-tool" data-red="submit" aria-label="Stamp and submit this document" title="Stamp and submit"/);
 assert.match(view(),/<p>Once you're done, use the wooden stamp on your right to submit each copy to the auditor.<\/p>/);
 assert.doesNotMatch(view(),/Hand in|Delivery is final|Click a word/);
 run("clickRed('stories');red.start()");
 assert.match(view(),/data-red="begin"/);
});

test('a second click during the ink transition cannot hand in the new copy',()=>{
 const run=session();
 run(`
  let finish;
  window.matchMedia=()=>({matches:false});
  document.startViewTransition=update=>{
   update();
   return {finished:{then:resolve=>{finish=resolve;}}};
  };
  const clickRed=red=>$('#redactor').onclick({target:{closest:()=>({dataset:{red}})}});
  red.start();
  clickRed('begin');
  clickRed('submit');
 `);
 assert.doesNotMatch(run("$('#redactor').innerHTML"),/rd-result/);
 run("finish();document.startViewTransition=()=>{throw Error('Unexpected wipe')};clickRed('submit')");
 assert.match(run("$('#redactor').innerHTML"),/rd-stamp rejected">SUBMITTED/);
 run("showBadges();red.start()");
 assert.match(run("$('#redactor').innerHTML"),/rd-intro/);
});

test('retry clears the rejected sheet and a correct submission advances to the next document',()=>{
 const run=session();
 startAudit(run);
 for(const index of [0,1,2]){
  const view=()=>run("$('#redactor').innerHTML");
  const ref=run(`auditFiles[${index}].ref`);
  run(`mark(printAudit(auditFiles[${index}]).groups[0][0]);clickRed('submit')`);
  assert.match(view(),/Copy rejected[\s\S]*fully hid/);
  assert.doesNotMatch(view(),/Key takeaway/);
  if(index>0)assert.match(view(),/covered/);
  assert.match(view(),/data-red="retry">Retry document/);
  run("clickRed('retry')");
  assert.ok(view().includes(ref));
  run(`{
   const doc=auditFiles[${index}];
   printAudit(doc).groups.flatMap((group,i)=>doc.fields[i][2]?[]:group).forEach(mark);
   clickRed('submit');
  }`);
  assert.match(view(),/rd-stamp accepted.*SUBMITTED[\s\S]+rd-result"[\s\S]+(Copy accepted|Audit complete)/);
  const result=view().split('role="status"').at(-1);
  assert.doesNotMatch(result,/EXTERNAL AUDIT|DELIVERED/);
  assert.equal(result.includes('MINIGAME COMPLETE'),index===2);
  assert.equal(result.match(/<p>/g).length,index===2?2:1);
  assert.equal(result.includes('Key takeaway'),index===2);
  if(index===2)assert.match(result,/Key takeaway.*Share only the information needed/);
  const buttons=Array.from(result.matchAll(/data-red="(.*?)"/g),match=>match[1]);
  assert.deepEqual(buttons,index===2?['stories','again']:['next','stories']);
  assert.equal(run("completed.has('daniel')"),index===2);
  if(index<2)run("clickRed('next')");
 }
 run("clickRed('again')");
 assert.match(run("$('#redactor').innerHTML"),/rd-intro/);
 run("showBadges()");
 assert.equal(run("$('#stamp2').hidden"),false);
});

test('locking the account leaves the login video and Authenticator in place',()=>{
 const run=session();
 run(`let lift;
 const sim=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,fn)=>lift=fn});
 const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 const up=$('#login-pickup');
 up.play=()=>Promise.resolve();
 $('#login-putdown').play=()=>{throw Error('Unexpected putdown')};
 sim.start();tap('portal');tap('signin');lift();up.onended();
 tap('mismatch');tap('mismatch');
 const lastScreen=$('#phone-app').innerHTML;
 tap('mismatch');`);
 assert.ok(run("!up.hidden && $('#night').dataset.held==='login' && !$('#night-end').hidden"));
 assert.ok(run("$('#phone-app').innerHTML===lastScreen && $('#phone-layer').inert"));
});
test('Monday pickup keeps the phone in hand through denial and messages',()=>{
 const run=session();
 run(`let lift, plays=[];
 const sim=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,fn)=>lift=fn});
 const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 const up=$('#login-pickup'), down=$('#login-putdown');
 const second=$('#calendar-pickup');
 for(const clip of [up,down,second]) clip.play=()=>{plays.push(clip);return Promise.resolve()};
 up.hidden=true;up.currentTime=0;
 sim.start();tap('portal');tap('signin');`);
 assert.ok(run("!up.hidden && up.currentTime===0 && plays.length===0"));
 run("tap('phone');lift();tap('approve')");
 assert.ok(run("plays.length===1 && plays[0]===up && $('#phone-layer').hidden"));
 run("up.onended();tap('mismatch')");
 assert.ok(run("!$('#phone-layer').hidden && !up.hidden && plays.length===1"));
 run("tap('approve')");
 assert.ok(run("plays[1]===down && $('#phone-layer').hidden && sim.phoneOpen()"));
 assert.match(run("$('#night-screen').innerHTML"),/match-code/);
 run("down.onended()");
 assert.ok(run("up.hidden && down.hidden && !sim.phoneOpen()"));
 assert.match(run("$('#night-screen').innerHTML"),/hr-calendar/);
 run(`let frame, opacity={}, callbacks=0;
 $('#night-monitor').style.setProperty=(key,value)=>opacity[key]=value;
 second.requestVideoFrameCallback=fn=>{frame=fn;return ++callbacks};
 second.cancelVideoFrameCallback=()=>frame=null;
 second.readyState=2;
 tap('day23');tap('event0')`);
 assert.ok(run("!second.hidden && second.dataset.preview && !frame && plays.length===2"));
 run("lift()");
 assert.ok(run("!second.dataset.preview"));
 assert.equal(run("opacity['--taskbar-opacity']"),'1');
 assert.equal(run("frame(0,{mediaTime:5/24});opacity['--taskbar-opacity']"),'1');
 assert.equal(run("frame(0,{mediaTime:7/24});opacity['--taskbar-opacity']"),'0.5');
 assert.equal(run("frame(0,{mediaTime:9/24});opacity['--taskbar-opacity']"),'0');
 assert.equal(run("callbacks"),3);
 assert.ok(run("plays.length===3 && plays[2]===second && $('#phone-layer').hidden"));
 run("second.onended();tap('deny');lift();tap('read')");
 assert.ok(run("!frame && second.hidden && !$('#phone-layer').hidden && plays.length===3 && $('#night').dataset.held==='calendar'"));
 run("tap('directory');lift()");
 assert.ok(run("!$('#phone-layer').hidden && $('#phone-layer').inert && $('#night').dataset.held==='calendar' && plays.length===3"));
 assert.doesNotMatch(run("$('#night-end').innerHTML"),/rejected/);
 run("tap('again-play')");
 assert.ok(run("$('#night-end').hidden && $('#phone-layer').hidden && !$('#phone-layer').inert && $('#night').dataset.held==='false'"));
 assert.match(run("$('#night-screen').innerHTML"),/Microsoft Teams/);
});

test('sign-in blends the ready video over the login card and back to the calendar',()=>{
 const run=session();
 run(`let lift;
 const sim=createOneMoreRequest({timers,$,icon,setStage,showBadges,later:(_,fn)=>lift=fn});
 const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 const up=$('#login-pickup'), down=$('#login-putdown');
 for(const clip of [up,down]){
   clip.readyState=2;
   clip.play=()=>Promise.resolve();
   clip.animate=(frames,options)=>clip.blend={frames,options,cancel(){}};
 }
 sim.start();tap('portal');tap('signin');`);
 assert.match(run("$('#night-screen').innerHTML"),/login-brand/);
 assert.equal(run("up.blend.options.direction"),'normal');
 run("up.blend.onfinish();lift();up.onended();tap('approve');down.onended()");
 assert.ok(run("!down.hidden && down.blend.options.direction==='reverse'"));
 assert.match(run("$('#night-screen').innerHTML"),/hr-calendar/);
 assert.ok(run("down.blend.onfinish();down.hidden && !$('#night').inert"));
});

test('a failed login video still allows the player to finish signing in',()=>{
 const run=session();
 run(`const up=$('#login-pickup');
 up.play=()=>Promise.resolve();up.pause=()=>{};
 const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 night.start();tap('portal');tap('signin');tap('phone');up.onerror();`);
 assert.ok(run("!$('#night').inert && up.hidden && !$('#phone-layer').hidden"));
 assert.match(run("tap('approve');$('#night-screen').innerHTML"),/hr-calendar/);
});

test('reduced motion shows the held phone through incoming messages without playback',()=>{
 const run=session();
 run(`let lift;
 const clip=$('#calendar-pickup');
 clip.play=()=>{throw Error('Unexpected playback')};
 const options={timers,$,icon,setStage,showBadges,later:(_,fn)=>lift=fn};
 const sim=createOneMoreRequest({...options,reduceMotion:true});
 const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 sim.start();tap('portal');tap('signin');lift();tap('approve');tap('day23');tap('event0');lift();`);
 assert.ok(run("clip.hidden && $('#night').dataset.held==='calendar' && !$('#phone-layer').hidden"));
 run("tap('deny');lift();tap('read')");
 assert.ok(run("clip.hidden && $('#night').dataset.held==='calendar' && !$('#phone-layer').hidden"));
 assert.match(run("$('#phone-app').innerHTML"),/Sarah Mitchell/);
});

test('window size check allows browser bars and full screen',()=>{
 const run=session();
 run('const desktop={availWidth:1920,availHeight:1040}');
 assert.ok(run('windowFits(1920,925,desktop,false)'));
 assert.ok(run('windowFits(1536,740,desktop,false,1920,1040)'));
 assert.ok(run('windowFits(1920,1080,desktop,true)'));
 assert.ok(!run('windowFits(960,925,desktop,false)'));
 assert.ok(!run('windowFits(1920,510,desktop,false)'));
});
test('resizing twice preserves the remaining game time and cancelled callbacks',()=>{
 const run=session();
 run(`let ms=0,delay,fire;
 const performance={now:()=>ms};
 setTimeout=(fn,duration)=>{delay=duration;fire=fn;};
 const cancel=timers.after(100,()=>{throw Error('Cancelled timer ran');});
 let calls=0;
 timers.after(700,()=>calls++);
 ms=200;timers.pause();cancel();ms=3200;timers.resume();`);
 assert.equal(run('delay'),500);
 assert.equal(run('ms=3300;timers.pause();ms=8300;timers.resume();delay'),400);
 assert.equal(run('ms=8700;fire();calls'),1);
 assert.equal(run('timers.now()'),700);
});

test('the window prompt pauses the deadline in Sarah’s notes',()=>{
 const run=startSarahMorning();
 run("advance(5000);$('#window-size').open=true;rewind.suspend()");
 const text=run("$('#rw-sentence').textContent");
 run("advance(60000);$('#window-size').open=false;rewind.suspend();advance(0)");
 assert.equal(run("$('#rw-sentence').textContent"),text);
 run("advance(5000)");
 assert.notEqual(run("$('#rw-sentence').textContent"),text);
});

test('phone detection survives rotation and ignores narrow windows on computers',()=>{
 const run=session();
 run(`const device=(width,height,coarse,userAgent='',mobile=false)=>({
  screen:{width,height},navigator:{userAgent,userAgentData:{mobile}},
  matchMedia:()=>({matches:coarse})
 })`);
 for(const args of ["390,844,true","844,390,true","800,800,true,'iPhone'","800,800,true,'Android Mobile'","800,800,false,'',true"]){
  assert.ok(run('isPhone(device('+args+'))'));
 }
 run('innerWidth=360');
 assert.ok(!run('isPhone(device(1920,1080,true))'));
 assert.ok(!run('isPhone(device(820,1180,true,"Android"))'));
 assert.ok(!run('isPhone(device(480,850,false))'));
});
