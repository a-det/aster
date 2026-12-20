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

test('all 413 rejection cases give distinct feedback and each document has one success',()=>{
 const failures=new Set();
 for(const [index,doc] of auditFiles.entries()){
  const {groups}=printAudit(doc);
  for(let mask=0;mask<2**groups.length;mask++){
   const ink=[],visible=[],covered=[];
   doc.fields.forEach(([label,,keep],i)=>{
    const error=Boolean(mask & (1<<i));
    if(error)(keep?covered:visible).push(label);
    if(error===Boolean(keep))ink.push(...groups[i]);
   });
   const {ok,feedback}=auditReview(index,ink);
   assert.equal(ok,mask===0);
   if(ok){
    assert.deepEqual(feedback,[doc.lesson]);
    continue;
   }
   assert.equal(feedback.length,Number(visible.length>0)+Number(covered.length>0));
   for(const label of visible)assert.ok(feedback[0].includes(label));
   for(const label of covered)assert.ok(feedback.at(-1).includes(label));
   for(const sentence of feedback){
    assert.match(sentence,/^[A-Z][^.]+\.$/);
    assert.doesNotMatch(sentence,/undefined|null|  | and and |, ,/);
    for(const [,value] of doc.fields)assert.ok(!sentence.includes(value));
   }
   failures.add(feedback.join(' '));
  }
 }
 assert.equal(failures.size,413);
});

test('one visible word in either occurrence of the contact name gives a single warning',()=>{
 const doc=auditFiles[2],{groups}=printAudit(doc);
 const ink=groups.slice(3).flat();
 for(const word of groups[4]){
  const review=auditReview(2,ink.filter(id=>id!==word));
  assert.deepEqual(review.feedback,['You didn’t fully hide the contact person’s name before sharing the agreement.']);
 }
});

test('payroll feedback separates different row errors and combines identical ones',()=>{
 const {groups}=printAudit(auditFiles[1]);
 assert.deepEqual(auditReview(1,[...groups[2],...groups[5],...groups[0],...groups[4]]).feedback,[
  'You sent the payroll register without fully hiding the name in row 1 and the bank account number in row 2.',
  'You covered the department in each row, which the auditor needed to check the payroll.'
 ]);
});
