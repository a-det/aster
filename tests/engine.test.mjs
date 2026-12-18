import {test} from 'node:test';
import assert from 'node:assert/strict';
import {beats,setbacks,checkpoint,momentOf,resolveAction} from '../src/engine.js';

test('the opening takes Sarah back to the first decision',()=>{
 assert.equal(momentOf('opening'),'10:07');
 assert.equal(momentOf(checkpoint('opening')),'08:53');
});
test('each setback explains the choice and rewinds only that step',()=>{
 for(const [scene,step] of Object.entries({leak:'note',lock:'access',view:'access',costs:'send',missing:'send'})){
  assert.equal(checkpoint(scene),step);
  assert.ok(momentOf(scene)>momentOf(step));
  assert.ok(setbacks[scene][3].length>30);
 }
});
test('the team needs to keep editing while the client loses access',()=>{
 for(const [action,result] of Object.entries({shared:'leak',private:'access',view:'view',lock:'lock',team:'send'})){
  assert.equal(resolveAction(action),result);
 }
 assert.equal(Object.keys(beats).length,3);
});
test('only the two client pages together win the deal',()=>{
 for(let mask=0;mask<8;mask++){
  const pages=[0,1,2].filter(i=>mask&(1<<i));
  assert.equal(resolveAction('deliver',pages),mask>=4?'costs':mask===3?'won':'missing');
 }
 assert.equal(resolveAction('restart'),'opening');
});
