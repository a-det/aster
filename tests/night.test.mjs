import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newShift,nightMove,shiftTime} from '../src/night.js';
const play=(s,...actions)=>actions.reduce((prev,action)=>{
 const next=nightMove(prev,action);
 assert.notEqual(prev,next,prev.step+' → '+action);
 assert.ok(shiftTime(next)>=shiftTime(prev),action+' moves clock backwards');
 return next;
},s);
const interrupted=play(newShift(),'portal','signin','approve','badge2','print','badge1');
test('choosing 67 ends the shift at 21:50 and allows a fresh start',()=>{
 for(const route of ['ask','channel','dismiss']){
  const lost=play(interrupted,'deny','read',route,'approve');
  assert.equal(lost.step,'lost');
  assert.equal(shiftTime(lost),'21:50');
  assert.equal(nightMove(lost,'later'),lost);
  assert.deepEqual(nightMove(lost,'again-play'),newShift());
 }
});
test('the first login is a tutorial and only opening a second badge after printing triggers the interruption',()=>{
 const verify=play(newShift(),'portal','signin');
 assert.equal(nightMove(verify,'deny').step,'login');
 const work=play(verify,'approve');
 assert.equal(nightMove(work,'print'),work);
 const queued=play(work,'badge1','badge2','print');
 assert.equal(queued.step,'work');
 assert.equal(queued.printed,2);
 assert.equal(nightMove(queued,'badge2'),queued);
 assert.equal(nightMove(queued,'print'),queued);
 assert.deepEqual(nightMove(queued,'badge1'),interrupted);
 assert.equal(nightMove(interrupted,'print'),interrupted);
 assert.equal(interrupted.step,'push');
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
test('the second prompt waits for Sarah to open the message',()=>{
 const waiting=play(interrupted,'deny');
 for(const action of ['deny','approve','miss','directory','ask','dismiss']) assert.equal(nightMove(waiting,action),waiting);
 assert.equal(play(waiting,'read').step,'contact');
});
test('Michael retries twice, then IT suspends the account without a fourth request',()=>{
 for(const route of ['ask','channel','dismiss']){
  const first=play(interrupted,'deny','read',route);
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
 const last=play(login,'approve','badge0','print','badge1','deny','read','ask','miss','miss');
 assert.equal(last.step,'decision');
 assert.equal(last.round,2);
 assert.equal(play(last,'deny').step,'protected');
 assert.equal(play(last,'approve').step,'lost');
 assert.equal(play(last,'miss').step,'suspended');
});

test('denying the pending request protects Sarah even without a reply',()=>{
 for(const route of ['ask','channel','dismiss']){
  let prompt=play(interrupted,'deny','read',route);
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
 for(const action of ['deny','ask','miss','miss',null]){
  if(state.step==='again')state=play(state,'read');
  const win=play(state,'directory');
  assert.equal(win.step,'protected');
  assert.equal(win.calledDuring,state.step);
  assert.equal(shiftTime(win),shiftTime(state));
  assert.equal(nightMove(win,'approve'),win);
  assert.deepEqual(nightMove(win,'again-play'),newShift());
  if(action)state=play(state,action);
 }
});

test('only the first badge is queued and every ending is final until replay',()=>{
 const finalPrompt=play(interrupted,'deny','read','ask');
 const endings=[
  play(interrupted,'directory'),play(finalPrompt,'deny'),
  play(finalPrompt,'approve'),play(finalPrompt,'miss','miss','miss')
 ];
 assert.equal(nightMove(interrupted,'badge0'),interrupted);
 for(const end of endings){
  assert.equal(end.printed,2);
  assert.equal(end.preview,1);
  for(const action of ['badge0','submit','handoff','lock','directory','recap','approve','deny']){
   assert.equal(nightMove(end,action),end);
  }
  assert.deepEqual(nightMove(end,'again-play'),newShift());
 }
});
