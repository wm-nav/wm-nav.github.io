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
setLanguage(new URLSearchParams(location.search).get('lang')==='zh');
lang.addEventListener('click',()=>{
 setLanguage(root.lang==='en');
 const url=new URL(location);if(root.lang==='zh-CN')url.searchParams.set('lang','zh');else url.searchParams.delete('lang');
 try{history.replaceState(null,'',url)}catch{}
});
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
 for(const v of videos.slice(1))if(!v.paused&&!v.seeking&&v.readyState>=2&&Math.abs(master.currentTime-v.currentTime)>.35&&master.currentTime<v.duration-.12)v.currentTime=master.currentTime;
});
const viewer=document.querySelector('dialog');
document.querySelectorAll('.zoom').forEach(b=>b.onclick=()=>{
 const img=b.querySelector('img').cloneNode();img.loading='eager';
 const text=document.createElement('div');text.textContent=b.getAttribute('aria-label');
 viewer.replaceChildren(img,text);viewer.showModal()
});
viewer.addEventListener('click',()=>viewer.close());

