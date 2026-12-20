// Milliseconds of active work in the notes. Explorer and the proposal have no deadline.
export const leakTiming={start:5000,join:10000,flight:15250,dock:16300,heading:20000,headingEnd:23000,finance:25000,typing:50000,limit:55000};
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
   const start=Math.max(from,leakTiming.start);
   state.elapsed=start+(leakTiming.headingEnd-start)*state.safeMs/preface;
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

const strategy='We should try to keep the original price.';
const heading='Maximum discount';
const discount='Maximum approved discount: 12%';
function typeWords(text,start,end,elapsed){
 return text.slice(0,Math.max(0,Math.floor(text.length*(elapsed-start)/(end-start))));
}
export function noteText(elapsed){
 return [typeWords(strategy,leakTiming.start,15000,elapsed),
  typeWords(heading,leakTiming.heading,leakTiming.headingEnd,elapsed),
  typeWords(discount,leakTiming.typing,leakTiming.limit,elapsed)];
}
export function deskTime(fraction){
 const minute=Math.round(533+74*fraction);
 return [Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
}
