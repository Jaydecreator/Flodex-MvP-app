const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function go(v){
 $$('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));
 const tab=v==='chat'?'messages':v;
 $$('nav.nav button').forEach(b=>b.getAttribute('data-go')===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
 const g=e.target.closest('[data-go]');if(g)return go(g.dataset.go);
 const l=e.target.closest('[data-like]');
 if(l){const on=l.getAttribute('aria-pressed')==='true';l.setAttribute('aria-pressed',String(!on));l.querySelector('span').textContent=+l.dataset.like+(on?0:1);}
});
$('#q').addEventListener('input',e=>{
 const t=e.target.value.trim().toLowerCase();let n=0;
 $$('.match').forEach(c=>{const ok=c.textContent.toLowerCase().includes(t);c.style.display=ok?'':'none';if(ok)n++});
 $('#empty').style.display=n?'none':'block';
});
$('#txt').addEventListener('input',e=>{$('#post').disabled=!e.target.value.trim()});
$('#post').addEventListener('click',()=>{
 const t=$('#txt').value.trim();if(!t)return;
 const a=document.createElement('article');a.className='card post';
 a.innerHTML='<div class="row"><div class="av">NN</div><div class="who"><b>Njabulo Ndlovu</b><span>@njabulo · Kwekwe · now</span></div></div><p></p>';
 a.querySelector('p').textContent=t;
 $('#feed').prepend(a);$('#txt').value='';$('#post').disabled=true;go('home');
});
const LIMITS={imageMB:5,videoMB:50,videoSec:180};
const TYPES={image:['image/jpeg','image/png','image/webp'],video:['video/mp4','video/webm','video/quicktime']};
let pending=null;
const chatErr=m=>{$('#cerr').textContent=m};
function hidePending(){$('#pend').hidden=true;$('#pend').replaceChildren();pending=null}
function dropPending(){if(pending)URL.revokeObjectURL(pending.url);hidePending()}
function setPending(kind,url,name){
 dropPending();pending={kind,url};
 const el=document.createElement(kind==='image'?'img':'video');el.src=url;
 if(kind==='image')el.alt='Selected photo';else{el.muted=true;el.preload='metadata'}
 const s=document.createElement('span');s.textContent=name;
 const x=document.createElement('button');x.type='button';x.className='iconbtn';x.setAttribute('aria-label','Remove attachment');x.textContent='\u00d7';x.onclick=()=>{dropPending();chatErr('')};
 $('#pend').replaceChildren(el,s,x);$('#pend').hidden=false;
}
function onFile(kind,e){
 const f=e.target.files[0];e.target.value='';if(!f)return;chatErr('');
 if(!TYPES[kind].includes(f.type))return chatErr(kind==='image'?"Use a JPG, PNG or WebP photo.":"Use an MP4, WebM or MOV video.");
 const max=kind==='image'?LIMITS.imageMB:LIMITS.videoMB;
 if(f.size>max*1048576)return chatErr("That file is "+(f.size/1048576).toFixed(1)+" MB. The limit is "+max+" MB.");
 const url=URL.createObjectURL(f);
 if(kind==='image')return setPending(kind,url,f.name);
 const v=document.createElement('video');v.preload='metadata';
 v.onloadedmetadata=()=>{if(v.duration>LIMITS.videoSec){URL.revokeObjectURL(url);chatErr("Videos can be up to 3 minutes. Trim this one and try again.")}else setPending(kind,url,f.name)};
 v.onerror=()=>{URL.revokeObjectURL(url);chatErr("This video can\u2019t be played. Try an MP4 file.")};
 v.src=url;
}
$('#ap').onclick=()=>$('#fi').click();$('#av').onclick=()=>$('#fv').click();
$('#fi').onchange=e=>onFile('image',e);$('#fv').onchange=e=>onFile('video',e);
$('#cf').addEventListener('submit',e=>{
 e.preventDefault();const v=$('#m').value.trim();if(!v&&!pending)return;chatErr('');
 const b=document.createElement('div');b.className='bub me';
 if(pending){
  const el=document.createElement(pending.kind==='image'?'img':'video');el.src=pending.url;
  if(pending.kind==='image')el.alt='Photo you sent';else{el.controls=true;el.muted=true;el.preload='metadata';el.setAttribute('playsinline','')}
  b.append(el);hidePending();
 }
 if(v){const p=document.createElement('div');p.textContent=v;b.append(p)}
 const t=document.createElement('time');t.textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});b.append(t);
 $('#thread').append(b);$('#m').value='';
});
$('#theme').addEventListener('click',()=>{
 const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
 r.dataset.theme=dark?'light':'dark';
});
