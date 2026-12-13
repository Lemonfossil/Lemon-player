'use strict';
const $=id=>document.getElementById(id), status=$('status');
let player=null, generation=0;
function getId(raw){
  raw=raw.trim(); if(/^[A-Za-z0-9_-]{11}$/.test(raw))return raw;
  try{const u=new URL(raw.includes('://')?raw:'https://'+raw);if(!['https:','http:'].includes(u.protocol))return null;
  const h=u.hostname.toLowerCase(), p=u.pathname.split('/').filter(Boolean);let id=null;
  if(h==='youtu.be')id=p[0];else if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(h))id=u.searchParams.get('v')||(['shorts','live','embed'].includes(p[0])?p[1]:null);
  return /^[A-Za-z0-9_-]{11}$/.test(id||'')?id:null;}catch{return null;}
}
let apiResolve;const apiReady=new Promise(resolve=>{apiResolve=resolve;});window.onYouTubeIframeAPIReady=()=>apiResolve(true);
const api=document.createElement('script');api.src='https://www.youtube.com/iframe_api';api.onerror=()=>apiResolve(false);document.head.append(api);
async function play(){const id=getId($('url').value);if(!id){status.textContent='올바른 유튜브 영상 링크를 입력해 주세요.';return;}const g=++generation;if(player){try{player.destroy()}catch{}player=null;}
const f=document.createElement('iframe');f.id='yt-frame';f.title='YouTube 영상 플레이어';f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';const p=new URLSearchParams({playsinline:'1',autoplay:'1',enablejsapi:'1',origin:location.origin});f.src='https://www.youtube.com/embed/'+id+'?'+p;$('screen').replaceChildren(f);status.textContent='영상 로딩 중… 재생 버튼을 직접 눌러도 됩니다.';
try{const ready=await Promise.race([apiReady,new Promise(r=>setTimeout(()=>r(false),7000))]);if(g!==generation)return;if(!ready||!window.YT?.Player){status.textContent='플레이어 상태 확인 불가. 영상 화면에서 직접 재생해 보세요.';return;}player=new YT.Player('yt-frame',{events:{onReady:()=>{if(g===generation)status.textContent='플레이어 준비 완료. 영상의 재생 버튼을 눌러 주세요.'},onStateChange:e=>{if(g!==generation)return;if(e.data===1)status.textContent='● 재생 중';else if(e.data===2)status.textContent='일시정지';else if(e.data===3)status.textContent='버퍼링 중…';else if(e.data===0)status.textContent='재생 완료';},onError:e=>{if(g!==generation)return;const errors={2:'잘못된 영상 ID',5:'HTML5 재생 오류',100:'비공개 또는 삭제된 영상',101:'영상 제작자가 외부 재생을 허용하지 않음',150:'영상 제작자가 외부 재생을 허용하지 않음',153:'웹사이트 식별 정보 관련 오류'};status.textContent='오류 '+e.data+': '+(errors[e.data]||'재생 실패');}}});}catch{if(g===generation)status.textContent='플레이어 상태 확인 실패';}}
$('form').addEventListener('submit',e=>{e.preventDefault();play()});$('sample').addEventListener('click',()=>{$('url').value='https://youtu.be/ZWRVGSs2RP8';play()});status.textContent='✓ JavaScript 정상 실행 중';if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
