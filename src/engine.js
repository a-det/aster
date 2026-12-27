// Milliseconds of active work in the notes. Explorer and the proposal have no deadline.
export const leakTiming={join:10000,flight:15250,dock:16300,finance:35000,heading:40000,headingEnd:43000,typing:50000,limit:55000};
export const holdDuration=2500;

export function newMorning(){
 return {scene:'morning',window:'files',elapsed:null,priya:'edit',elena:'view'};
}
export function openFile(state,name){
 state.window=name;
 if(name==='notes')state.elapsed??=0;
}
export function advanceNotes(state,ms){
 if(state.elapsed===null||state.priya!=='edit')return;
 if(state.elena==='none'){
  // Finish any unfinished strategy and heading, then type the limit without idle time.
  state.safeFrom??=state.elapsed;
  state.safeMs=(state.safeMs??0)+ms;
  const from=state.safeFrom;
  const preface=from<leakTiming.headingEnd?1000:0;
  if(state.safeMs<preface){
   state.elapsed=from+(leakTiming.headingEnd-from)*state.safeMs/preface;
  }else{
   const start=Math.max(from,leakTiming.typing);
   const duration=Math.min(3500-preface,leakTiming.limit-start);
   state.elapsed=start+(leakTiming.limit-start)*Math.min(1,(state.safeMs-preface)/Math.max(1,duration));
  }
 }else{
  state.elapsed=Math.min(leakTiming.limit,state.elapsed+ms);
 }
 if(state.elapsed>=leakTiming.limit)return state.elena==='none'?'won':'lost';
}

const initialLetters="We should start by review".length;
const strategy="We should start by reviewing the proposal together. We can walk the client through the services included in the offer. Let's make sure all their questions are answered before discussing the final price.";
const heading='Maximum discount';
const discount='Maximum approved discount: 12%';
function typeWords(text,start,end,elapsed,initial=0){
 return text.slice(0,Math.max(0,initial+Math.floor((text.length-initial)*(elapsed-start)/(end-start))));
}
export function noteText(elapsed){
 return [typeWords(strategy,0,leakTiming.finance,elapsed,initialLetters),
  typeWords(heading,leakTiming.heading,leakTiming.headingEnd,elapsed),
  typeWords(discount,leakTiming.typing,leakTiming.limit,elapsed)];
}
export function deskTime(fraction){
 const minute=Math.round(533+74*fraction);
 return [Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
}
