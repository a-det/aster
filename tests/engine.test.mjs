import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newMorning,readRewind,openFile,advanceNotes,noteText,deskTime,leakTiming} from '../src/engine.js';

test('exploration is untimed until the first opening of the notes',()=>{
 const state=newMorning();
 for(const name of ['proposal','files','proposal']){
  openFile(state,name);
  assert.equal(advanceNotes(state,120000),undefined);
  assert.equal(state.elapsed,null);
 }
 openFile(state,'notes');
 advanceNotes(state,5000);
 openFile(state,'files');
 advanceNotes(state,4000);
 openFile(state,'notes');
 assert.equal(state.elapsed,9000);
 assert.equal(advanceNotes(state,42000),'opening');
 assert.deepEqual([0,.5,1].map(deskTime),['08:53','09:30','10:07']);
});

test('Elena arrives during typing and the complete limit appears only at the deadline',()=>{
 const {join,dock,finance,limit}=leakTiming;
 assert.deepEqual(noteText(1999),['','','']);
 assert.ok(noteText(join)[0].length>0);
 assert.ok(noteText(dock)[0].length>noteText(join)[0].length);
 assert.match(noteText(14000)[0],/delivery terms first\.$/);
 assert.equal(noteText(finance)[1],'Discount authorisation');
 assert.equal(noteText(46000)[2],'');
 assert.equal(noteText(limit-1)[2],'Maximum authorised discount: 12');
 assert.equal(noteText(limit)[2],'Maximum authorised discount: 12%');
});

test('view or edit access leaks the limit, including after a last-second change',()=>{
 for(const elena of ['view','edit','none']){
  const state=newMorning();
  openFile(state,'notes');
  assert.equal(advanceNotes(state,50999),undefined);
  state.elena=elena;
  assert.equal(advanceNotes(state,1),elena==='none'?'won':'opening');
 }
});

test('restoring Priya lets her finish without waiting through idle time',()=>{
 const state={...newMorning(),window:'notes',elapsed:24000,elena:'none'};
 for(const role of ['view','none']){
  state.priya=role;
  assert.equal(advanceNotes(state,55000),undefined);
  assert.equal(state.elapsed,24000);
 }
 state.priya='edit';
 advanceNotes(state,2000);
 assert.equal(state.elapsed,46000);
 assert.equal(advanceNotes(state,5000),'won');
});

test('resume preserves access and time while rejecting invalid checkpoints',()=>{
 const state={...newMorning(),elapsed:48123,elena:'none',window:'proposal'};
 assert.deepEqual(readRewind(state),state);
 assert.equal(advanceNotes(readRewind(state),2877),'won');
 for(const scene of ['opening','won'])assert.deepEqual(readRewind({scene}),{scene});
 for(const data of [null,{scene:'access'},{...state,elapsed:51000},{...state,elena:'invalid'},{...state,window:'other'}])
  assert.equal(readRewind(data),null);
});
