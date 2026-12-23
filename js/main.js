// Registrations are emailed to Sne through the Cloudflare Worker (src/worker.js)
const ENDPOINT='/api/send-email';
const $=i=>document.getElementById(i),r=document.querySelector('.ring'),st=document.querySelector('.stage');
let a=0,x=null,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
(function spin(){if(x===null&&!still)a+=.15;r.style.setProperty('--a',a+'deg');requestAnimationFrame(spin)})();
st.style.touchAction='pan-y';st.style.cursor='grab';
st.onpointerdown=e=>{e.preventDefault();x=e.clientX;st.setPointerCapture(e.pointerId)};
st.onpointermove=e=>{if(x!==null){a+=(e.clientX-x)*.4;x=e.clientX}};
st.onpointerup=st.onpointercancel=()=>x=null;
if(!still)document.querySelectorAll('.work figure').forEach(f=>{f.onpointermove=e=>{const b=f.getBoundingClientRect();f.style.transform=`perspective(700px) rotateY(${(e.clientX-b.left)/b.width*10-5}deg) rotateX(${5-(e.clientY-b.top)/b.height*10}deg)`};f.onpointerleave=()=>f.style.transform=''});
$('f').onsubmit=async e=>{e.preventDefault();if(ENDPOINT){try{const res=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:$('n').value,email:$('em').value,phone:$('ph').value,service:$('s').value,location:$('w').value,date:$('d').value,message:$('m').value})});if(!res.ok)throw 0;$('st').textContent='You have successfully registered. You will be contacted soon.';$('f').reset();return}catch(_){}}$('st').textContent='Registration was unsuccessful. Please try contacting Sne through Instagram.'};


const sp=document.querySelector('.spin'),wh=document.querySelector('.wheel');
let b=0,px=null;
(function turn(){if(px===null&&!still)b+=.2;wh.style.setProperty('--b',b+'deg');requestAnimationFrame(turn)})();
sp.onpointerdown=e=>{e.preventDefault();px=e.clientX;sp.setPointerCapture(e.pointerId)};
sp.onpointermove=e=>{if(px!==null){b+=(e.clientX-px)*.4;px=e.clientX}};
sp.onpointerup=sp.onpointercancel=()=>px=null;

// Play Instagram reels in a pop-up, so they work even when the visitor is not logged in to Instagram
const igm=document.createElement('div');igm.className='ig-modal';igm.setAttribute('role','dialog');igm.setAttribute('aria-modal','true');igm.setAttribute('aria-label','Instagram video');
igm.innerHTML='<div class="ig-box"><button type="button" class="ig-close" aria-label="Close video">\u00d7</button><iframe title="Instagram video" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe><a target="_blank" rel="noopener">Open on Instagram</a></div>';
document.body.appendChild(igm);
const igf=igm.querySelector('iframe'),igl=igm.querySelector('.ig-box a');
const igClose=()=>{igm.classList.remove('open');igf.src='about:blank'};
document.addEventListener('click',e=>{
  const l=e.target.closest&&e.target.closest('a[href*="instagram.com/"]');
  if(!l||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
  const m=l.href.match(/^https:\/\/(?:www\.)?instagram\.com\/(reel|p)\/([\w-]+)/);
  if(!m)return;
  e.preventDefault();igf.src=`https://www.instagram.com/${m[1]}/${m[2]}/embed/`;igl.href=l.href;igm.classList.add('open');
});
igm.addEventListener('click',e=>{if(e.target===igm||e.target.closest('.ig-close'))igClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&igm.classList.contains('open'))igClose()});
