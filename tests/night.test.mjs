import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newShift,nightMove,shiftTime} from '../src/night.js';
const play=(s,...actions)=>actions.reduce((prev,action)=>{
 const next=nightMove(prev,action);
 assert.notEqual(prev,next,prev.step+' → '+action);
 assert.ok(shiftTime(next)>=shiftTime(prev),action+' moves clock backwards');
 return next;
},s);
const interrupted=play(newShift(),'portal','signin','approve','day23','event0');
test('choosing 67 ends the shift at 21:50 and allows a fresh start',()=>{
 for(const route of ['ask','channel']){
  const lost=play(interrupted,'deny','read','leaving','typing','read',route,'arrive','approve');
  assert.equal(lost.step,'lost');
  assert.equal(shiftTime(lost),'21:50');
  assert.equal(nightMove(lost,'later'),lost);
  assert.deepEqual(nightMove(lost,'again-play'),newShift());
 }
});
test('only Monday orientation triggers the interruption, regardless of earlier visits',()=>{
 const verify=play(newShift(),'portal','signin');
 assert.equal(nightMove(verify,'deny').step,'login');
 const work=play(verify,'approve');
 for(const day of ['day0','day31','event1']) assert.equal(nightMove(work,day),work);
 const browsing=play(work,'event0','day22','day23','event1','day23','event2','day23');
 assert.equal(browsing.step,'work');
 assert.deepEqual(play(browsing,'event0'),interrupted);
 assert.equal(interrupted.step,'push');
});
test('Michael interrupts Sarah typing only after Alex replies',()=>{
 const dinner=play(interrupted,'deny');
 const chat=play(dinner,'read');
 for(const s of [dinner,chat]){
  assert.equal(play(s,'directory').step,'protected');
  for(const a of ['typing','interrupt','request'])assert.equal(nightMove(s,a),s);
 }
 for(const reply of ['leaving','finishing']){
  const answered=play(chat,reply);
  assert.equal(play(answered,'directory').step,'protected');
  const interruptedChat=play(answered,'typing');
  assert.equal(interruptedChat.reply,reply);
  const contact=play(interruptedChat,'read');
  for(const a of ['request','dismiss','arrive','approve']) assert.equal(nightMove(contact,a),contact);
  const warning=play(contact,'ask');
  assert.equal(nightMove(warning,'approve'),warning);
  assert.equal(play(warning,'arrive').step,'decision');
 }
});
test('any number on the first unexpected prompt ends the shift at the time of the request',()=>{
 const prompt=interrupted, time='21:47';
 for(const action of ['approve','miss']){
  const lost=play(prompt,action);
  assert.equal(lost.step,'lost');
  assert.equal(shiftTime(lost),time);
  assert.equal(nightMove(lost,'ask'),lost);
  assert.deepEqual(nightMove(lost,'again-play'),newShift());
 }
});
test('Michael texts before any new request',()=>{
 const waiting=play(interrupted,'deny','read','leaving','typing');
 for(const action of ['deny','approve','miss','directory','ask','dismiss']) assert.equal(nightMove(waiting,action),waiting);
 assert.equal(play(waiting,'read').step,'contact');
});
test('Michael retries twice, then IT suspends the account without a fourth request',()=>{
 for(const route of ['ask','channel']){
  const first=play(interrupted,'deny','read','leaving','typing','read',route,'arrive');
  const second=play(first,'miss');
  const third=play(second,'miss');
  for(const s of [second,third]){
   assert.equal(s.step,'decision');
   assert.equal(play(s,'deny').step,'protected');
   assert.equal(play(s,'directory').calledAt,shiftTime(s));
   assert.equal(play(s,'approve').step,'lost');
   assert.equal(shiftTime(play(s,'approve')),shiftTime(s));
  }
  const end=play(third,'miss');
  assert.equal(end.step,'suspended');
  assert.equal(nightMove(end,'miss'),end);
  assert.deepEqual(nightMove(end,'again-play'),newShift());
 }
});
test('login and Michael each allow three attempts independent of earlier prompts',()=>{
 const login=play(newShift(),'portal','signin','mismatch','mismatch');
 const locked=play(login,'mismatch');
 assert.equal(locked.step,'suspended');
 assert.equal(shiftTime(locked),'21:43');
 assert.equal(play(login,'deny','signin','mismatch').step,'verify');
 const last=play(login,'approve','day23','event0','deny','read','leaving','typing','read','ask','arrive','miss','miss');
 assert.equal(last.step,'decision');
 assert.equal(last.round,2);
 assert.equal(play(last,'deny').step,'protected');
 assert.equal(play(last,'approve').step,'lost');
 assert.equal(play(last,'miss').step,'suspended');
});

test('denying the pending request protects Alex after either reply',()=>{
 for(const route of ['ask','channel']){
  let prompt=play(interrupted,'deny','read','leaving','typing','read',route,'arrive');
  for(const time of ['21:50','21:51','21:52']){
   const win=play(prompt,'deny');
   assert.equal(win.step,'protected');
   assert.equal(shiftTime(win),time);
   assert.deepEqual(nightMove(win,'again-play'),newShift());
   prompt=play(prompt,'miss');
  }
 }
});

test('calling IT ends the shift from the first suspicious request through every retry',()=>{
 const login=play(newShift(),'portal','signin');
 assert.equal(nightMove(login,'directory'),login);
 let state=interrupted;
 for(const action of ['deny','ask','arrive','miss','miss',null]){
  if(state.step==='dinner')state=play(state,'read','leaving','typing','read');
  const win=play(state,'directory');
  assert.equal(win.step,'protected');
  assert.equal(win.calledDuring,state.step);
  assert.equal(shiftTime(win),shiftTime(state));
  assert.equal(nightMove(win,'approve'),win);
  assert.deepEqual(nightMove(win,'again-play'),newShift());
  if(action)state=play(state,action);
 }
});

test('every ending is final until replay',()=>{
 const finalPrompt=play(interrupted,'deny','read','leaving','typing','read','ask','arrive');
 const endings=[
  play(interrupted,'directory'),play(finalPrompt,'deny'),
  play(finalPrompt,'approve'),play(finalPrompt,'miss','miss','miss')
 ];
 assert.equal(nightMove(interrupted,'day20'),interrupted);
 for(const end of endings){
  assert.equal(end.day,23);
  assert.equal(end.event,0);
  for(const action of ['day20','submit','handoff','lock','directory','recap','approve','deny']){
   assert.equal(nightMove(end,action),end);
  }
  assert.deepEqual(nightMove(end,'again-play'),newShift());
 }
});
