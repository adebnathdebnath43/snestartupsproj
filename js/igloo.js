// Igloo-style layer: frosted ice opening and drifting 3D ice. The existing site is not touched.
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const open=document.querySelector('.ice-open'),c=open.querySelector('canvas'),x=c.getContext('2d'),hint=open.querySelector('p'),img=new Image();
let W,H,bw,bh,frost,shards,p=0;
function size(){
 const d=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
 bh=H*.86;bw=bh*img.width/img.height;if(bw>W*.92){bw=W*.92;bh=bw*img.height/img.width}
 const t=document.createElement('canvas');t.width=28;t.height=Math.round(28*bh/bw);t.getContext('2d').drawImage(img,0,0,t.width,t.height);
 frost=document.createElement('canvas');frost.width=bw;frost.height=bh;const f=frost.getContext('2d');
 f.drawImage(t,0,0,bw,bh);f.fillStyle='rgba(220,235,245,.34)';f.fillRect(0,0,bw,bh);
 const n=5,m=7,g=[];
 for(let j=0;j<=m;j++){g[j]=[];for(let i=0;i<=n;i++)g[j][i]=[bw*(i+(i%n?Math.random()*.6-.3:0))/n,bh*(j+(j%m?Math.random()*.6-.3:0))/m]}
 shards=[];
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=g[j][i],b=g[j][i+1],e=g[j+1][i+1],h=g[j+1][i];
  for(const q of [[a,b,e],[a,e,h]]){const cx=(q[0][0]+q[1][0]+q[2][0])/3,cy=(q[0][1]+q[1][1]+q[2][1])/3;shards.push({q,cx,cy,r:Math.random()*2-1,d:Math.hypot(cx/bw-.5,cy/bh-.5)})}}
}
function draw(){
 requestAnimationFrame(draw);
 const r=open.getBoundingClientRect();if(r.bottom<0)return;
 p+=(Math.max(0,Math.min(1,-r.top/(r.height-H)))-p)*.12;
 x.clearRect(0,0,W,H);x.save();x.translate((W-bw)/2,(H-bh)*.35);x.drawImage(img,0,0,bw,bh);
 for(const s of shards){const k=Math.max(0,Math.min(1,(p-.05-s.d*.3)/.55)),e=k*k;if(k>=1)continue;
  x.save();x.globalAlpha=1-e;
  if(!calm){x.translate(s.cx+(s.cx-bw/2)*e*2.2,s.cy+(s.cy-bh/2)*e*2.2+e*60);x.rotate(s.r*e*2);x.translate(-s.cx,-s.cy)}
  x.beginPath();s.q.forEach((v,i)=>x[i?'lineTo':'moveTo'](...v));x.closePath();x.strokeStyle=`rgba(255,255,255,${.12+k*.7})`;x.stroke();x.clip();x.drawImage(frost,0,0);x.restore()}
 x.restore();hint.style.opacity=Math.max(0,1-p*7);
}
img.onload=()=>{size();addEventListener('resize',size);draw()};
img.onerror=()=>open.remove();
img.src=c.dataset.src;
if(window.THREE)try{
 const R=new THREE.WebGLRenderer({canvas:document.getElementById('ice-bg'),alpha:true,antialias:true}),S=new THREE.Scene(),C=new THREE.PerspectiveCamera(60,1,.1,60);
 S.fog=new THREE.Fog(0x1b0508,6,32);S.add(new THREE.AmbientLight(0xff8a80,.6));const L=new THREE.DirectionalLight(0xdff3ff,1.1);L.position.set(2,3,4);S.add(L);
 const g=new THREE.IcosahedronGeometry(1,0),mat=new THREE.MeshPhongMaterial({color:0xcfe8f5,transparent:true,opacity:.38,flatShading:true,shininess:90});
 const ice=Array.from({length:100},(_,i)=>{const m=new THREE.Mesh(g,mat);m.position.set((i%2?1:-1)*(2+Math.random()*7),Math.random()*12-6,-Math.random()*130);m.scale.set(.3+Math.random(),.5+Math.random()*1.6,.3+Math.random());m.rotation.set(Math.random()*6,Math.random()*6,0);S.add(m);return m});
 let z=6,w,h;
 (function loop(){requestAnimationFrame(loop);
  if(w!==innerWidth||h!==innerHeight){w=innerWidth;h=innerHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()}
  const q=calm?0:scrollY/(document.documentElement.scrollHeight-h||1);z+=(6-q*110-z)*.08;C.position.z=z;
  if(!calm)ice.forEach(m=>m.rotation.y+=.002);R.render(S,C)})();
}catch(e){}
})();
