'use strict';
// Each document reports its own media, including detached Audio objects.
function monitor28(notify){
 const playing=new Set();
 const events=['play','playing','pause','ended','error','emptied','abort','volumechange'];
 function sync({target:m}){
  if(!(m instanceof HTMLMediaElement))return;
  const before=playing.size;
  if(!m.paused&&!m.ended&&!m.error&&(m instanceof HTMLVideoElement||(!m.muted&&m.volume>0)))playing.add(m);
  else playing.delete(m);
  if(Boolean(before)!==Boolean(playing.size))notify(playing.size>0);
 }
 for(const evt of events)document.addEventListener(evt,sync,true);
 new MutationObserver(()=>{
  for(const m of playing)if(m instanceof HTMLVideoElement&&!m.isConnected){m.pause();sync({target:m})}
 }).observe(document.documentElement,{childList:true,subtree:true});
 return src=>{
  const a=new Audio(src);
  for(const evt of events)a.addEventListener(evt,sync);
  return a;
 };
}
const audio28=document.getElementById("game")?null:monitor28(active=>parent!==window&&parent.postMessage({type:'sound28',active},'*'));
