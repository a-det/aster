// Milliseconds of active work in the notes. Explorer and the proposal have no deadline.
export const leakTiming={join:7000,dock:10000,heading:17000,finance:21000,typing:46000,limit:51000};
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
 // Once Finance has replied and access is safe, skip the rest of Priya's idle time.
 if(state.elena==='none'&&state.elapsed>=leakTiming.finance+5000)
  state.elapsed=Math.max(state.elapsed,leakTiming.typing);
 if(state.elapsed===leakTiming.limit)return state.elena==='none'?'won':'opening';
}

const strategy='Our initial position should be to maintain the current offer and negotiate delivery terms first.';
const heading='Discount authorisation';
const discount='Maximum authorised discount: 12%';
function typeWords(text,start,end,elapsed){
 return text.slice(0,Math.max(0,Math.floor(text.length*(elapsed-start)/(end-start))));
}
export function noteText(elapsed){
 // A short hesitation and correction while Priya types the second sentence.
 const first=strategy.indexOf('maintain');
 const second=strategy.indexOf('negotiate');
 let sentence;
 if(elapsed<5700)sentence=typeWords(strategy.slice(0,first),2000,5700,elapsed);
 else if(elapsed<6600)sentence=strategy.slice(0,first)+(elapsed<6100?'mait':elapsed<6350?'mai':'ma');
 else if(elapsed<10000)sentence=strategy.slice(0,first+2)+typeWords(strategy.slice(first+2,second),6600,10000,elapsed);
 else sentence=strategy.slice(0,second)+typeWords(strategy.slice(second),10400,14000,elapsed);
 return [sentence,typeWords(heading,leakTiming.heading,19300,elapsed),
  typeWords(discount,leakTiming.typing,leakTiming.limit,elapsed)];
}
export function deskTime(fraction){
 const minute=Math.round(533+74*fraction);
 return [Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
}
