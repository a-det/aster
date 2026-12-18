// Template/state smoke checks. These do not replace a real-browser playthrough.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function session(){
 const elements=new Map();
 const element=()=>({style:{},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false;}},setAttribute(){},addEventListener(){},insertAdjacentHTML(){},append(){},focus(){},remove(){},querySelector(){return element();},querySelectorAll(){return []},innerHTML:'',textContent:'',hidden:false});
 const document={hidden:false,activeElement:null,querySelector(s){if(!elements.has(s))elements.set(s,element());return elements.get(s);},querySelectorAll(){return []},createElement:element,addEventListener(){},body:element()};
 const context=vm.createContext({document,window:{},innerWidth:1440,innerHeight:1000,localStorage:{getItem(){return null},setItem(){}},setTimeout(){},clearTimeout(){},setInterval(){},Date,console,location:{reload(){}}});
 const code=['engine','night','redactor'].map(n=>readFileSync('src/'+n+'.js','utf8')).join('\n').replace(/^export /gm,'')+'\n'+readFileSync('src/app.js','utf8').replace(/^import .*?;\n/gm,'');
 vm.runInContext(code,context);
 return expression=>vm.runInContext(expression,context);
}
test('standalone artifact includes all code and no remote dependencies',()=>{
 const html=readFileSync('dist/index.html','utf8');
 assert.ok(!html.includes('src="src/app.js"'));
 assert.ok(!html.includes('href="src/style.css"'));
 assert.ok(!/<(?:script|link)[^>]+(?:src|href)="https?:/.test(html));
 const script=html.match(/<script>([\s\S]*)<\/script>/)[1];
 assert.doesNotThrow(()=>new vm.Script(script));
});
test('the offline build includes the three-sided monitor and handwritten reminder',()=>{
 const html=readFileSync('dist/index.html','utf8');
 for(const name of ['office.png','reminder.svg']){
  assert.ok(html.includes(readFileSync('src/'+name).toString('base64')));
 }
});
test('badge previews and minigame titles omit chapter labels',()=>{
 const run=session();
 for(const i of [0,1,2]){
  run(`showBadges();preview(${i});scanBadge(${i})`);
  assert.doesNotMatch(run("$('#case-status').textContent"),/chapter/i);
  const title=run("$('#chapter div').innerHTML");
  assert.doesNotMatch(title,/chapter/i);
  assert.ok(title.includes(run(`stories[${i}].title`)));
 }
});
test('badge previews keep the case paused and Daniel can start his minigame',()=>{
 const run=session();
 assert.equal(run('showBadges();stage'),'lobby');
 for(const i of [2]){
  assert.equal(run(`preview(${i});stage`),'lobby');
  assert.match(run("$('#case-status').textContent"),/Scan badge/);
 }
 assert.equal(run("scanBadge(2);stage"),'scan');
 run("showBadges()");
 assert.equal(run("preview(1);$('#story-title').textContent"),'After Hours');
 assert.equal(run('scanBadge(1);stage'),'scan');
 run("showBadges()");
 assert.equal(run('preview(0);scanBadge();stage'),'scan');
 assert.equal(run('playIntro();stage'),'intro');
});
test('Rewind shows all three work tasks, feedback and a replayable ending',()=>{
 const run=session();
 for(const [scene,label] of Object.entries({opening:'Rewind to 08:53',note:'Negotiation notes',access:'Manage access',send:'Preview attachment',leak:'What happened',won:'Play again'})){
  assert.ok(run(`playBeat('${scene}');deck.innerHTML`).includes(label));
  assert.equal(run('stage'),'rewind');
 }
});
test('leaving a checkpoint keeps the scene for Continue',()=>{
 const run=session();
 run("playBeat('view');showBadges()");
 assert.match(run("$('#case-status').textContent"),/Resume Rewind/);
 run('playIntro();resumeRewind()');
 assert.match(run('deck.innerHTML'),/Rewind to 09:16/);
});
test('incoming phone events lift once and manual pickup cancels a pending lift',()=>{
 const run=session();
 run(`let queue=[];
 const demo=createAfterHours({$,icon,setStage,showBadges,later:(_,callback)=>queue.push(callback)});
 const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
 demo.start();tap('portal');tap('signin');`);
 for(const actions of [[],['approve','badge0','print','badge1'],['deny']]){
  for(const a of actions)run(`tap('${a}')`);
  assert.equal(run("$('#phone-layer').hidden"),true);
  assert.equal(run('queue.length'),1);
  assert.doesNotMatch(run("$('#night-screen').innerHTML"),/check (your )?phone/i);
  if(run('demo.time()')==='21:49'){
   run("tap('phone');tap('spring');queue.shift()()");
   assert.equal(run("$('#sms-alert').hidden"),true);
   run("queue.shift()();tap('deny');tap('approve');tap('spring')");
   assert.equal(run("$('#sms-alert').hidden"),false);
   assert.match(run("$('#sms-alert').innerHTML"),/Michael from IT/);
   assert.match(run("$('#phone-app').innerHTML"),/Approve sign-in/);
   run("tap('read')");
   assert.match(run("$('#phone-app').innerHTML"),/Michael from IT/);
  }else run('queue.shift()()');
  assert.equal(run("$('#phone-layer').hidden"),false);
  assert.equal(run('queue.length'),0);
 }
});
test('the offline chapter embeds every app icon and uses the simulated number match',()=>{
 const html=readFileSync('dist/index.html','utf8');
 for(const name of ['teams','word','outlook','messages','authenticator','contacts','phone']){
  assert.ok(html.includes(readFileSync('src/icons/'+name+'.jpg').toString('base64')));
 }
 const run=session();
 run("let showPhone; const sim=createAfterHours({$,icon,setStage,showBadges,later:(_,fn)=>showPhone=fn});sim.start()");
 assert.match(run("$('#night-screen').innerHTML"),/Microsoft Teams.*Everyone else has gone home. I’m still here if you need anything.*so late, Alex.*ID badges.*Open company portal/s);
 run("const press=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});press('portal');press('signin');showPhone()");
 assert.match(run("$('#night-screen').innerHTML"),/match-code">42/);
 assert.match(run("$('#phone-app').innerHTML"),/Microsoft Authenticator/);
 run("press('mismatch')");
 assert.match(run("$('#phone-app').innerHTML"),/doesn’t match/);
 run("press('mismatch');press('mismatch')");
 assert.match(run("$('#night-end').innerHTML"),/21:43.*Account locked.*IT alerted.*42/);
 assert.equal(run("$('#phone-layer').hidden"),true);
});
test('all three HR Portal requests show number selection, only Alex’s own request has a PC number',()=>{
 const run=session();
 run("let show; const sim=createAfterHours({$,icon,setStage,showBadges,later:(_,fn)=>show=fn});sim.start();const press=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});press('portal');press('signin')");
 for(const [index,actions] of [[],['approve','badge0','print','badge1'],['deny']].entries()){
  for(const a of actions)run(`press('${a}')`);
  run('show()');
  assert.equal(run("$('#night-screen').innerHTML.includes('match-code')"),index===0);
  const phone=run("$('#phone-app').innerHTML");
  assert.match(phone,/AM<.*Alex Morgan.*HR Portal/s);
  assert.equal(phone.match(/>\d\d<\/button>/g).length,3);
  assert.match(phone,/No, it’s not me/);
  assert.doesNotMatch(phone,/Let it expire|data-ah=.ignore/);
  assert.doesNotMatch(phone,/>Approve<\/button>/);
 }
 run("show();press('read');press('recent');press('contacts')");
 assert.match(run("$('#phone-app').innerHTML"),/Contacts.*Work.*IT Service Desk/s);
});
test('Michael SMS keeps replies separate from Contacts and Authenticator opens without replying',()=>{
 for(const choice of ['ask','channel',null]){
  const run=session();
  run("let show; const sim=createAfterHours({$,icon,setStage,showBadges,later:(_,fn)=>show=fn});sim.start();const press=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});press('portal');press('signin');show();press('approve');press('badge0');press('print');press('badge1');show();press('deny');show();show();press('read')");
  assert.doesNotMatch(run("$('#phone-app').innerHTML"),/End conversation|Who can confirm|data-ah="request"/);
  if(choice){
   run(`press('${choice}')`);
   const chat=run("$('#phone-app').innerHTML");
   assert.match(chat,/selecting 67/);
   assert.doesNotMatch(chat,/ah-thought|I’m already in HR Portal/);
   assert.equal(chat.includes('main line'),choice==='channel');
  }
  run("press('spring');press('recent');press('contacts');press('spring');press('messages')");
  assert.equal(run("$('#phone-app').innerHTML.includes('sms mine')"),!!choice);
  if(!choice)run("press('spring');press('request');press('spring');press('messages')");
  assert.doesNotMatch(run("$('#phone-app').innerHTML"),/data-ah="request"|‹ Authenticator/);
  assert.doesNotMatch(run("$('#phone-app').innerHTML"),/New sign-in request/);
  run("press('spring');press('request')");
  assert.match(run("$('#phone-app').innerHTML"),/data-ah="approve"[^>]*>67<\/button>/);
  assert.doesNotMatch(run("$('#phone-app').innerHTML"),/Let it expire|data-ah=.ignore/);
  if(choice==='ask'){
   run("press('approve')");
   assert.equal(run("$('#phone-layer').hidden && $('#night-monitor').hidden && !$('#night-end').hidden"),true);
   assert.match(run("$('#night-end').innerHTML"),/Game over.*Account compromised.*Try again/);
   continue;
  }
  run("press('spring');press('messages');press('spring');press('request');press('deny')");
  assert.equal(run("$('#phone-layer').hidden && $('#night-monitor').hidden && !$('#night-end').hidden"),true);
  assert.match(run("$('#night-end').innerHTML"),/Account protected.*IT alerted automatically.*Other stories.*Play again/);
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
 run("let show; const sim=createAfterHours({$,icon,setStage,showBadges,later:(_,fn)=>show=fn});sim.start();const press=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});press('portal');press('signin');show();press('approve');press('badge0');press('print');press('badge1');show();press('deny');show();show();press('read');press('channel')");
 for(const n of [67,24,58]){
  assert.equal(run("$('#phone-layer').hidden"),false);
  assert.match(run("$('#phone-app').innerHTML"),new RegExp(n+'[^<]*</div></div>$'));
  assert.equal(run("$('#phone-app').innerHTML.includes('New sign-in request')"),n!==67);
  run("press('spring');press('request')");
  assert.match(run("$('#phone-app').innerHTML"),new RegExp('data-ah="approve"[^>]*>'+n+'</button>'));
  run("press('miss')");
 }
 assert.equal(run("$('#phone-layer').hidden"),true);
 assert.match(run("$('#night-end').innerHTML"),/Account locked.*IT alerted/);
});

test('the portal resumes a badge preview and queues only the first print',()=>{
 const run=session();
 run(`let stored={step:'work',printed:null,preview:2};
 localStorage.getItem=()=>JSON.stringify(stored);
 const sim=createAfterHours({$,icon,setStage,showBadges,later});
 sim.start();
 const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});`);
 const screen=()=>run("$('#night-screen').innerHTML");
 assert.match(screen(),/hr-card.*Olivia Bennett.*Send to print/s);
 assert.doesNotMatch(screen(),/download|pdf|match-code/i);
 run("tap('print')");
 assert.match(screen(),/Olivia Bennett’s badge was sent to the print queue/);
 run("tap('badge1')");
 assert.match(screen(),/hr-card.*James Carter.*data-ah="print" disabled/s);
 assert.equal(run('sim.time()'),'21:47');
});
test('After Hours resumes current saves and ignores removed report stages',()=>{
 const run=session();
 run(`let stored;
 localStorage.getItem=()=>JSON.stringify(stored);
 let connect; const loadShift=()=>createAfterHours({$,icon,setStage,showBadges,later:(_,fn)=>connect=fn});`);
 for(const step of ['alert','review','secure','finish','exit','end','recap']){
  assert.equal(run(`stored={step:'${step}',parts:[0,1],requests:[]};loadShift().saved()`),false);
 }
 run("stored={step:'again',parts:[0,1],requests:['deny']};const sim=loadShift();sim.start()");
 assert.equal(run('sim.time()'),'21:49');
 assert.match(run("$('#night-screen').innerHTML"),/hr-card.*James Carter/s);
 run("const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});tap('phone');connect();tap('read');tap('spring');tap('recent')");
 assert.match(run("$('#phone-app').innerHTML"),/Calls.*Contacts.*Keypad/s);
 run("tap('keypad')");
 assert.match(run("$('#phone-app').innerHTML"),/dial-pad/);
 run("tap('contacts');tap('directory');connect()");
 assert.match(run("$('#night-end').innerHTML"),/21:49.*Account protected.*You called the IT Service Desk/);
});

test('IT can be called from Phone or Contacts throughout the incident, including SMS retries',()=>{
 for(const step of ['push','again','contact','decision']){
  for(const tab of ['recent','contacts','keypad']){
   const run=session();
   run(`let next;
    localStorage.getItem=()=>JSON.stringify({step:'${step}',printed:0,preview:1,round:${step==='decision'?2:0}});
    const sim=createAfterHours({$,icon,setStage,showBadges,later:(_,fn)=>next=fn});
    const tap=ah=>$('#night').onclick({target:{closest:()=>({dataset:{ah}})}});
    sim.start();next();if('${step}'==='again'){next();tap('read')}tap('spring')`);
   assert.match(run("$('#phone-app').innerHTML"),/data-ah="contacts"/);
   run(`tap('${tab}')`);
   if(tab==='keypad') run("tap('digit1');tap('digit0');tap('digit1');tap('dial')");
   else {
    assert.match(run("$('#phone-app').innerHTML"),/data-ah="directory".*IT Service Desk/s);
    run("tap('directory')");
   }
   assert.match(run("$('#phone-app').innerHTML"),/Calling….*IT Service Desk/s);
   run("const cancelled=next;tap('hangup');tap('directory');cancelled()");
   assert.equal(run("$('#night-end').hidden"),true);
   run('next()');
   assert.match(run("$('#night-end').innerHTML"),/Account protected.*You called the IT Service Desk/);
  }
 }
});

test('retry clears only the rejected copy and saves the same document number',()=>{
 for(const index of [0,1,2]){
  const run=session();
  run(`
   let saved={index:${index},ink:[0],submitted:false};
   localStorage.getItem=()=>JSON.stringify(saved);
   localStorage.setItem=(_,value)=>saved=JSON.parse(value);
   const audit=createRedactor({$,setStage,showBadges});
   const clickRed=red=>$('#redactor').onclick({target:{closest:()=>({dataset:{red}})}});
   audit.start();
   clickRed('submit');
  `);
  assert.match(run("$('#redactor').innerHTML"),/data-red="retry">Retry document/);
  run("clickRed('retry')");
  assert.deepEqual(JSON.parse(run('JSON.stringify(saved)')),{index,ink:[],submitted:false});
 }
});

test('the audit introduction precedes a new copy and skips saved progress',()=>{
 const run=session();
 run(`
  const clickRed=red=>$('#redactor').onclick({target:{closest:()=>({dataset:{red}})}});
  red.start();
  clickRed('submit');
 `);
 const view=()=>run("$('#redactor').innerHTML");
 assert.equal(run('red.saved()'),false);
 assert.match(view(),/confidential[\s\S]+stamp each copy[\s\S]+SUBMITTED[\s\S]+data-red="begin"/);
 assert.doesNotMatch(view(),/data-word=|data-red="submit"/);
 run("clickRed('begin')");
 assert.equal(run('red.saved()'),true);
 assert.match(view(),/data-word=/);
 assert.match(view(),/class="rd-tool" data-red="submit" aria-label="Stamp and submit this document" title="Stamp and submit"/);
 assert.match(view(),/<p>Once you're done, stamp each copy and hand it over to the auditor.<\/p>/);
 assert.doesNotMatch(view(),/Hand in|Delivery is final|Click a word/);
 run('red.start()');
 assert.doesNotMatch(view(),/data-red="begin"/);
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
 run('red.start()');
 assert.doesNotMatch(run("$('#redactor').innerHTML"),/SUBMITTED/);
 assert.match(run("$('#redactor').innerHTML"),/rd-result rejected/);
});

test('the submission stamp matches the review for each document',()=>{
 for(const index of [0,1,2]){
  const run=session();
  run(`
   const index=${index}, doc=auditFiles[index];
   const ink=printAudit(doc).groups.flatMap((group,i)=>doc.fields[i][2]?[]:group);
   localStorage.getItem=()=>JSON.stringify({index,ink,submitted:false});
   const audit=createRedactor({$,setStage,showBadges});
   audit.start();
   $('#redactor').onclick({target:{closest:()=>({dataset:{red:'submit'}})}});
  `);
  assert.match(run("$('#redactor').innerHTML"),/rd-stamp accepted.*SUBMITTED[\s\S]+rd-result"[\s\S]+(Copy accepted|Audit complete)/);
  const result=run("$('#redactor').innerHTML").split('role="status"').at(-1);
  const buttons=Array.from(result.matchAll(/data-red="(.*?)"/g),match=>match[1]);
  assert.deepEqual(buttons,index===2?['stories','again']:['next','stories']);
 }
});
