import {test} from 'node:test';
import assert from 'node:assert/strict';
import {auditFiles,auditReview,printAudit} from '../src/redactor.js';
for(const [i,doc] of auditFiles.entries()){
 test(doc.title+' requires all private words covered and all evidence readable',()=>{
  const {groups,html,count}=printAudit(doc);
  assert.ok(count>60);
  assert.ok(groups.every(group=>group.length));
  assert.equal(html.match(/data-word=/g).length,count);
  const ink=groups.flatMap((group,j)=>doc.fields[j][2]?[]:group);
  assert.equal(auditReview(i,ink).ok,true);
  for(const id of groups.flat()){
   const wrong=ink.includes(id)?ink.filter(n=>n!==id):[...ink,id];
   assert.equal(auditReview(i,wrong).ok,false);
  }
  if(i===2)assert.equal(groups[4].length,4);
 });
}
