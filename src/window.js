// Measure the usable window against the desktop so browser chrome can stay visible.
export function windowFits(width,height,screen,fullscreen,outerWidth,outerHeight){
 if(fullscreen||!screen?.availWidth||!screen.availHeight)return true;
 // Browser zoom can shrink the viewport even in a maximized window.
 if(outerWidth>=screen.availWidth&&outerHeight>=screen.availHeight)return true;
 return width>=screen.availWidth*.85 && height>=screen.availHeight*.75;
}

export function gameTimers(){
 const tasks=new Set();
 let pausedAt=null,offset=0;
 const now=()=>(pausedAt??performance.now())-offset;
 function schedule(task){
  task.id=setTimeout(()=>{
   if(pausedAt===null&&tasks.delete(task))task.fn();
  },Math.max(0,task.due-now()));
 }
 function after(ms,fn){
  const task={due:now()+ms,fn};
  tasks.add(task);
  if(pausedAt===null)schedule(task);
  return ()=>{
   tasks.delete(task);
   clearTimeout(task.id);
  };
 }
 function pause(){
  pausedAt=performance.now();
  for(const task of tasks)clearTimeout(task.id);
 }
 function resume(){
  offset+=performance.now()-pausedAt;
  pausedAt=null;
  for(const task of tasks)schedule(task);
 }
 return {now,after,pause,resume};
}

// Use the physical screen's short side so rotation and narrow desktop windows
// do not change the result. Touch alone also matches laptops and tablets.
export function isPhone(browser){
 const {navigator,screen}=browser;
 if(navigator?.userAgentData?.mobile||/iPhone|iPod|Android.*Mobile|Windows Phone/i.test(navigator?.userAgent))return true;
 return Math.min(screen?.width,screen?.height)<600 && browser.matchMedia('(pointer: coarse)').matches;
}

export function watchWindow(dialog,timers,rewind,reduceMotion){
 const button=dialog.querySelector('button');
 let fade,animations,videos;
 dialog.oncancel=e=>e.preventDefault();
 button.onclick=async()=>{
  try{
   await document.documentElement.requestFullscreen();
  }catch{
   // The window can still be maximized if the browser blocks full screen.
   button.focus();
  }
 };
 function pause(){
  if(fade){
   fade.onfinish=null;
   fade.cancel();
  }
  fade=null;
  if(dialog.open)return;
  dialog.showModal();
  timers.pause();
  rewind.suspend();
  videos=[...document.querySelectorAll('video')].filter(v=>!v.paused&&!v.ended);
  for(const video of videos)video.pause();
  animations=document.getAnimations().filter(a=>a.playState==='running'&&!dialog.contains(a.effect.target));
  for(const animation of animations)animation.pause();
 }
 function resume(){
  fade=null;
  dialog.close();
  timers.resume();
  rewind.suspend();
  for(const animation of animations)if(animation.playState==='paused')animation.play();
  for(const video of videos)video.play().catch(()=>video.onerror?.());
  animations=videos=null;
 }
 function update(){
  const fullscreen=document.fullscreenElement||window.matchMedia('(display-mode: fullscreen)').matches;
  if(!windowFits(innerWidth,innerHeight,window.screen,fullscreen,window.outerWidth,window.outerHeight))return pause();
  if(!dialog.open||fade)return;
  if(reduceMotion)return resume();
  fade=dialog.animate([{opacity:1},{opacity:0}],{duration:500,easing:'ease-out',fill:'forwards'});
  fade.onfinish=()=>{
   fade.cancel();
   resume();
  };
 }
 if(isPhone(window)){
  dialog.querySelector('#window-title').textContent='Desktop required';
  dialog.querySelector('#window-hint').textContent='Please open this game on a computer.';
  button.replaceWith(...button.children);
  pause();
  return;
 }
 window.addEventListener('resize',update);
 document.addEventListener('fullscreenchange',update);
 update();
}
