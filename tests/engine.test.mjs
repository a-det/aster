import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newMorning,openFile,advanceNotes,noteText,deskTime,leakTiming} from '../src/engine.js';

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
 assert.equal(advanceNotes(state,46000),'opening');
 assert.deepEqual([0,.5,1].map(deskTime),['08:53','09:30','10:07']);
});

test('the five-second reading pause survives switching files',()=>{
 const state=newMorning();
 openFile(state,'notes');
 advanceNotes(state,3000);
 openFile(state,'proposal');
 advanceNotes(state,1999);
 openFile(state,'notes');
 assert.equal(state.elapsed,4999);
 assert.deepEqual(noteText(state.elapsed),['','','']);
 advanceNotes(state,251);
 assert.equal(noteText(state.elapsed)[0],'W');
});

test('The external client arrives during typing and the complete limit appears only at the deadline',()=>{
 const {join,flight,dock,finance,limit}=leakTiming;
 assert.equal(flight-join,5250);
 assert.equal(dock-flight,1050);
 assert.deepEqual(noteText(5000),['','','']);
 assert.ok(noteText(join)[0].length>0);
 assert.ok(noteText(dock)[0].length>noteText(join)[0].length);
 assert.match(noteText(15000)[0],/keep the original price\.$/);
 assert.equal(noteText(finance)[1],'Maximum discount');
 assert.equal(noteText(50000)[2],'');
 assert.equal(noteText(limit-1)[2],'Maximum approved discount: 12');
 assert.equal(noteText(limit)[2],'Maximum approved discount: 12%');
});

test('view or edit access leaks the limit, including after a last-second change',()=>{
 for(const elena of ['view','edit','none']){
  const state=newMorning();
  openFile(state,'notes');
  assert.equal(advanceNotes(state,54999),undefined);
  state.elena=elena;
  assert.equal(advanceNotes(state,1),elena==='none'?'won':'opening');
 }
});

test('restoring supervisor access allows typing to finish without waiting through idle time',()=>{
 const state={...newMorning(),window:'notes',elapsed:28000,elena:'none'};
 for(const role of ['view','none']){
  state.priya=role;
  assert.equal(advanceNotes(state,55000),undefined);
  assert.equal(state.elapsed,28000);
 }
 state.priya='edit';
 advanceNotes(state,2000);
 assert.equal(state.elapsed,50000);
 assert.equal(advanceNotes(state,5000),'won');
});
