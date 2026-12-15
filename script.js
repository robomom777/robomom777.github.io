console.log("script.js loaded!");
/* ---------- View switching ---------- */
const views=[...document.querySelectorAll('.view')];
const navBtns=[...document.querySelectorAll('nav button')];
function show(name){
  if(!views.some(v=>v.id===name)) name='home';
  views.forEach(v=>v.classList.toggle('active',v.id===name));
  navBtns.forEach(b=>{
    if(b.dataset.view===name) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-view]');
  if(!t) return;
  history.replaceState(null,'','#'+t.dataset.view);
  show(t.dataset.view);
});
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));

/* ---------- Gallery renderer (seeded generative art) ---------- */
const projects=[
  {t:'Lumen Ledger',d:'A ledger-style audit trail that records every change to a dataset and lets you replay it step by step.'},
  {t:'Nightwatch',d:'An on-call monitoring console that groups related alerts into a single readable incident.'},
  {t:'Parallax Vault',d:'Encrypted document storage with per-team access rules and a clear access history.'},
  {t:'Signal Loom',d:'A pipeline builder that weaves sensor, log and event streams into one timeline.'},
  {t:'Hollow Index',d:'Fast full-text search over archives, built for millions of old records.'},
  {t:'Ember Relay',d:'A message relay that retries, queues and reports on every delivery.'}
];
function rng(seed){let s=seed*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280}}
function art(i){
  const r=rng(i+3),cols=['#dccdf7','#a994d3','#cf8458','#7d5bc4'];
  let g='';
  const cx=200,cy=125;
  for(let k=0;k<6;k++){
    const rad=22+k*18+r()*8,a0=r()*6.28,len=2+r()*3.6;
    const x1=cx+rad*Math.cos(a0),y1=cy+rad*Math.sin(a0);
    const x2=cx+rad*Math.cos(a0+len),y2=cy+rad*Math.sin(a0+len);
    const large=len>3.14?1:0;
    g+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${rad.toFixed(1)} ${rad.toFixed(1)} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${cols[k%4]}" stroke-width="${(1.5+r()*3).toFixed(1)}" stroke-linecap="round" opacity=".9"/>`;
  }
  for(let k=0;k<14;k++){
    g+=`<circle cx="${(r()*400).toFixed(0)}" cy="${(r()*250).toFixed(0)}" r="${(1+r()*2.2).toFixed(1)}" fill="${cols[Math.floor(r()*4)]}" opacity=".6"/>`;
  }
  g+=`<circle cx="${cx}" cy="${cy}" r="9" fill="#cf8458"/>`;
  return `<svg viewBox="0 0 400 250" role="img" aria-label="Abstract artwork for ${projects[i].t}"><defs><radialGradient id="bg${i}" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#2d1950"/><stop offset="1" stop-color="#0e0619"/></radialGradient></defs><rect width="400" height="250" fill="url(#bg${i})"/>${g}</svg>`;
}
const grid=document.getElementById('grid'),dlg=document.getElementById('dlg');
projects.forEach((p,i)=>{
  const b=document.createElement('button');
  b.className='card';
  b.innerHTML=art(i)+`<div class="body"><h3>${p.t}</h3><p>${p.d}</p></div>`;
  b.addEventListener('click',()=>{
    document.getElementById('dlgArt').innerHTML=art(i);
    document.getElementById('dlgTitle').textContent=p.t;
    document.getElementById('dlgText').textContent=p.d;
    dlg.showModal();
  });
  grid.appendChild(b);
});
document.getElementById('dlgClose').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

/* ---------- Pull-chain light ---------- */
const lamp=document.getElementById('lamp'),svg=document.getElementById('lampSvg'),
  hero=document.querySelector('.hero'),handle=document.getElementById('handle'),
  pull=document.getElementById('pull'),chain=document.getElementById('chain');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAX_PULL=60,CLICK_AT=26;
let lit=false,dy=0,drag=null,spring=null;

function setPull(v){
  dy=v;
  pull.setAttribute('transform','translate(0 '+v.toFixed(1)+')');
  chain.setAttribute('y2',(152+v).toFixed(1));
}
function setLit(on){
  lit=on;
  lamp.classList.toggle('on',on);
  hero.classList.toggle('lit',on);
  handle.setAttribute('aria-pressed',on);
}
function springBack(){
  cancelAnimationFrame(spring);
  if(reduceMotion){setPull(0);return}
  let p=dy,v=0;
  (function step(){
    v+=-p*.2;v*=.76;p+=v;
    setPull(Math.max(-8,p));
    if(Math.abs(p)<.3&&Math.abs(v)<.3){setPull(0);return}
    spring=requestAnimationFrame(step);
  })();
}
handle.addEventListener('pointerdown',e=>{
  e.preventDefault();
  handle.setPointerCapture(e.pointerId);
  cancelAnimationFrame(spring);
  drag={y:e.clientY-dy*(svg.getBoundingClientRect().width/400),scale:400/svg.getBoundingClientRect().width,clicked:false};
});
handle.addEventListener('pointermove',e=>{
  if(!drag) return;
  const v=Math.max(0,Math.min(MAX_PULL,(e.clientY-drag.y)*drag.scale));
  setPull(v);
  if(v>=CLICK_AT&&!drag.clicked){drag.clicked=true;setLit(!lit)}
});
function endDrag(){if(!drag)return;drag=null;springBack()}
handle.addEventListener('pointerup',endDrag);
handle.addEventListener('pointercancel',endDrag);
handle.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault();
    setLit(!lit);
    setPull(40);springBack();
  }
});


/* ---------- Contact form ---------- */

const form = document.getElementById('form');

form.addEventListener('submit', async e => {
  e.preventDefault();

  const s = document.getElementById('status');
  const n = document.getElementById('name').value.trim();
  const m = document.getElementById('email').value.trim();
  const g = document.getElementById('msg').value.trim();

  // Check the required fields
  if (!n || !/^\S+@\S+\.\S+$/.test(m) || !g) {
    s.textContent = 'Please enter your name, a valid email, and a message.';
    return;
  }

  s.textContent = 'Sending your message...';

  try {
    const response = await fetch(
      'https://formsubmit.co/ajax/copperowlsoftware@proton.me',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: n,
          email: m,
          message: g,
          _subject: 'New Copper Owl Software message',
          _replyto: m
        })
      }
    );

    const data = await response.json();

    if (String(data.success) !== 'true') {
      throw new Error(data.message || 'Message could not be sent.');
    }

    s.textContent = 'Thank you! Your message has been sent.';
    form.reset();

  } catch (error) {
    console.error('Contact form error:', error);
    s.textContent = 'Sorry, something went wrong. Please try again.';
  }
});


document.getElementById('yr').textContent=new Date().getFullYear();
show(location.hash.slice(1)||'home');
