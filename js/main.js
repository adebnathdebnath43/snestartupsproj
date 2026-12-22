// Paste Sne's form address here (for example from Formspree) to receive registrations
const ENDPOINT='';
const $=i=>document.getElementById(i),r=document.querySelector('.ring'),st=document.querySelector('.stage');
let a=0,x=null,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
(function spin(){if(x===null&&!still)a+=.15;r.style.setProperty('--a',a+'deg');requestAnimationFrame(spin)})();
st.style.touchAction='pan-y';st.style.cursor='grab';
st.onpointerdown=e=>{e.preventDefault();x=e.clientX;st.setPointerCapture(e.pointerId)};
st.onpointermove=e=>{if(x!==null){a+=(e.clientX-x)*.4;x=e.clientX}};
st.onpointerup=st.onpointercancel=()=>x=null;
if(!still)document.querySelectorAll('.work figure').forEach(f=>{f.onpointermove=e=>{const b=f.getBoundingClientRect();f.style.transform=`perspective(700px) rotateY(${(e.clientX-b.left)/b.width*10-5}deg) rotateX(${5-(e.clientY-b.top)/b.height*10}deg)`};f.onpointerleave=()=>f.style.transform=''});
$('f').onsubmit=async e=>{e.preventDefault();const t=`Hi Sne, I’m ${$('n').value}. I’d like to ask about ${$('s').value.toLowerCase()}. ${$('w').value} ${$('m').value}`.trim();if(ENDPOINT){try{const res=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:$('n').value,contact:$('c').value,service:$('s').value,message:t})});if(!res.ok)throw 0;$('st').textContent='Registered. Your details have been sent to Sne.';$('f').reset();return}catch(_){}}$('o').value=t+' Contact: '+$('c').value;$('o').hidden=false;try{await navigator.clipboard.writeText($('o').value);$('st').textContent='Not sent yet. Your message is copied: paste it into an Instagram message to Sne.'}catch(_){$('o').select();$('st').textContent='Not sent yet. Copy the message above and send it to Sne on Instagram.'}};
