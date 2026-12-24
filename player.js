const root=document.documentElement, lang=document.querySelector('#lang');
function setLanguage(zh){
 root.lang=zh?'zh-CN':'en';
 lang.textContent=zh?'English':'中文';
 document.title=document.querySelector('h1').innerText.replaceAll('\n','')+' · '+(zh?'李东泽':'Dongze Li');
 document.querySelectorAll('figure').forEach(fig=>{
  const el=fig.querySelector('button,video');
  el.setAttribute('aria-label',(fig.closest('#calibration')?fig.parentElement.querySelector('h3').textContent+' ':'')+fig.querySelector('figcaption').innerText)
 })
}
setLanguage(root.lang==='zh-CN');
lang.addEventListener('click',()=>{
 const zh=root.lang==='en';
 setLanguage(zh);
 try{localStorage.setItem('project-language',zh?'zh':'en')}catch{}
});
// Only reveal a complete calibration frame. Retry the original PNG if the optimized file fails.
document.documentElement.classList.add('js');
for(const img of document.querySelectorAll('#calibration img')){
 const reveal=()=>img.classList.add('ready');
 const fallback=()=>{
  if(img.hasAttribute('data-retried')){reveal();return}
  img.setAttribute('data-retried','');
  img.src=img.getAttribute('src').replace('.webp','.png');
 };
 img.addEventListener('load',reveal);
 img.addEventListener('error',fallback);
 if(img.complete){if(img.naturalWidth)reveal();else fallback()}
}
const videos=Array.from(document.querySelectorAll('video'));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let master=videos[0];
for(const v of videos){
 if(reduced){v.autoplay=false;v.pause()}
 v.addEventListener('play',()=>{for(const peer of videos)if(peer.paused)peer.play().catch(()=>{})});
 v.addEventListener('pause',()=>{if(!v.ended)videos.forEach(peer=>{if(!peer.paused)peer.pause()})});
 v.addEventListener('ratechange',()=>videos.forEach(peer=>{if(peer.playbackRate!==v.playbackRate)peer.playbackRate=v.playbackRate}));
 v.addEventListener('seeking',()=>{
  for(const peer of videos){
   if(peer!==v&&!peer.seeking&&peer.readyState&&Math.abs(peer.currentTime-v.currentTime)>.22)peer.currentTime=Math.min(v.currentTime,peer.duration-.04)
  }
 });
}
master.addEventListener('timeupdate',()=>{
 if(master.paused||master.seeking)return;
 for(const v of videos.slice(1))if(!v.paused&&!v.seeking&&v.readyState>=3&&Math.abs(master.currentTime-v.currentTime)>.35&&master.currentTime<v.duration-.12&&Array.from({length:v.buffered.length},(_,i)=>i).some(i=>v.buffered.start(i)<=master.currentTime&&master.currentTime<v.buffered.end(i)))v.currentTime=master.currentTime;
});
const viewer=document.querySelector('dialog');
document.querySelectorAll('.zoom').forEach(b=>b.onclick=()=>{
 const img=b.querySelector('img').cloneNode();img.loading='eager';
 const text=document.createElement('div');text.textContent=b.getAttribute('aria-label');
 const frame=document.createElement('section');
 frame.style.padding='0';
 if(b.closest('#calibration')||document.body.id==='p0')frame.className='preview';
 else if(img.src.includes('decision-clean'))frame.className='wide';
 frame.append(img);
 viewer.replaceChildren(frame,text);viewer.showModal()
});
viewer.addEventListener('click',()=>viewer.close());
