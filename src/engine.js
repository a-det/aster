// Milliseconds of active work in the notes. Explorer and the proposal have no deadline.
export const leakTiming={start:5000,join:10000,flight:15250,dock:16300,heading:20000,finance:25000,typing:50000,limit:55000};
export const holdDuration=2500;

export function newMorning(){
 return {scene:'morning',window:'files',elapsed:null,priya:'edit',elena:'view'};
}
export function readRewind(data){
 if(data?.scene==='won'||data?.scene==='opening')return {scene:data.scene};
 if(data?.scene!=='morning'||!['notes','proposal','files'].includes(data.window))return null;
 const {elapsed,priya,elena}=data;
 if(elapsed===null)return {...newMorning(),window:data.window==='proposal'?'proposal':'files'};
 if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=leakTiming.limit)return null;
 if(![priya,elena].every(role=>['edit','view','none'].includes(role)))return null;
 return {...newMorning(),window:data.window,elapsed,priya,elena};
}
export function openFile(state,name){
 state.window=name;
 if(name==='notes')state.elapsed??=0;
}
export function advanceNotes(state,ms){
 if(state.elapsed===null||state.priya!=='edit')return;
 state.elapsed=Math.min(leakTiming.limit,state.elapsed+ms);
 // Once Finance has replied and access is safe, skip the rest of the supervisor's idle time.
 if(state.elena==='none'&&state.elapsed>=leakTiming.finance+5000)
  state.elapsed=Math.max(state.elapsed,leakTiming.typing);
 if(state.elapsed===leakTiming.limit)return state.elena==='none'?'won':'opening';
}

const strategy='We should try to keep the original price.';
const heading='Maximum discount';
const discount='Maximum approved discount: 12%';
function typeWords(text,start,end,elapsed){
 return text.slice(0,Math.max(0,Math.floor(text.length*(elapsed-start)/(end-start))));
}
export function noteText(elapsed){
 return [typeWords(strategy,leakTiming.start,15000,elapsed),
  typeWords(heading,leakTiming.heading,23000,elapsed),
  typeWords(discount,leakTiming.typing,leakTiming.limit,elapsed)];
}
export function deskTime(fraction){
 const minute=Math.round(533+74*fraction);
 return [Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
}
