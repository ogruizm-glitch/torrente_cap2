'use strict';
const music28=(()=>{
 const key='torrente-music-v28', song=new Audio();
 song.loop=true; song.preload='none';
 let enabled=true,level=20,unlocked=false,local=false,offPage=false,ctx,gain,timer;
 const frames=new Set();
 try{
  const prefs=JSON.parse(localStorage.getItem(key));
  if(typeof prefs?.enabled==='boolean')enabled=prefs.enabled;
  if(Number.isFinite(prefs?.level))level=Math.max(0,Math.min(100,prefs.level));
 }catch{}
 function volume(fade=false){
  if(!gain){song.volume=level/100;return}
  const now=ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(fade?0:gain.gain.value,now);
  gain.gain.linearRampToValueAtTime(level/100,now+(fade ? .35 : .05));
 }
 function prepare(){
  if(!song.src){
   if(!window.track28)return;
   // A local blob keeps the gain control available when opening index.html offline.
   const raw=atob(window.track28),bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   song.src=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
   delete window.track28;
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const node=ctx.createGain();node.connect(ctx.destination);
    ctx.createMediaElementSource(song).connect(node);gain=node;
   }catch{}
   volume();
  }
  if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
 }
 function foregroundVideo(){
  return Array.from(document.querySelectorAll('video')).some(v=>!v.paused&&!v.ended&&!v.error);
 }
 function allowed(){return !window.finalMusic30&&!foregroundVideo()&&unlocked&&enabled&&level>0&&!document.hidden&&!offPage&&!local&&!frames.size}
 function resume(){
  if(!allowed()||!song.paused)return;
  prepare();volume(true);
  song.play().catch(()=>{}); // retry on the next gesture if autoplay was blocked
 }
 function update(){
  clearTimeout(timer);
  if(!allowed()){song.pause();return}
  timer=setTimeout(resume,180);
 }
 function gesture(e){
  if(!e.isTrusted)return;
  unlocked=true;
  if(enabled&&level){prepare();resume()}
 }
 for(const event of ['click','keydown','touchend'])document.addEventListener(event,gesture,true);
 monitor28(on=>{local=on;update()});
 function linked(source){
  return ['integratedCasino','integratedAmazon'].some(id=>document.querySelector('#'+id+' iframe')?.contentWindow===source);
 }
 window.addEventListener('message',e=>{
  if(e.data?.type!=='sound28'||!linked(e.source))return;
  if(e.data.active)frames.add(e.source);else frames.delete(e.source);
  update();
 });
 new MutationObserver(()=>{
  for(const f of frames)if(!linked(f)){frames.delete(f);update()}
 }).observe(document.getElementById('game'),{childList:true});
 document.addEventListener('visibilitychange',update);
 window.addEventListener('pagehide',()=>{offPage=true;update()});
 window.addEventListener('pageshow',()=>{offPage=false;update()});
 function controls(host){
  const box=document.createElement('div');box.id='musicOptions';
  box.innerHTML='<label><input type="checkbox"> Música</label><input type="range" min="0" max="100" step="1" aria-label="Volumen de la música"><output></output>';
  const [toggle,slider]=box.querySelectorAll('input'),out=box.querySelector('output');
  toggle.checked=enabled;slider.value=level;out.textContent=level+' %';
  function change(){
   enabled=toggle.checked;level=Number(slider.value);out.textContent=level+' %';
   try{localStorage.setItem(key,JSON.stringify({enabled,level}))}catch{}
   if(enabled&&level&&unlocked)prepare();
   volume();update();resume();
  }
  toggle.onchange=slider.oninput=change;host.append(box);
 }
 return {controls,update};
})();
