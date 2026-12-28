function adaptiveMotion() {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 760px)');
  const memory = navigator.deviceMemory;
  const cores = navigator.hardwareConcurrency || 4;
  let slow = false;
  function update() {
    const basic = slow || reduce.matches || memory <= 2 || (small.matches && cores <= 4);
    const fast = !small.matches && cores >= 8 && memory >= 8;
    root.dataset.motion = basic ? 'off' : fast ? 'full' : 'light';
  }
  update();
  for (const query of [reduce, small]) query.addEventListener('change', update);
  if (root.dataset.motion === 'off') return;
  let previous = 0, missed = 0, samples = 0;
  function sample(time) {
    if (document.hidden) return;
    if (previous && time - previous > 48) missed++;
    previous = time;
    if (missed >= 4) { slow = true; update(); }
    else if (++samples < 45) requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}
adaptiveMotion();
const rail = document.querySelector('#rail');
const menu = document.querySelector('#menu');
const dismiss = document.querySelector('#rail-close');
const shade = document.querySelector('#rail-shade');
const mobile = matchMedia('(max-width:760px)');
function setMenu(visible, restore = false) {
  const open = visible && mobile.matches;
  rail.classList.toggle('open', open);
  rail.inert = mobile.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
  shade.hidden = !open;
  document.body.classList.toggle('menu-open', open);
  if (open) dismiss.focus();
  else if (restore) menu.focus({ preventScroll: true });
}
menu.addEventListener('click', () => setMenu(!rail.classList.contains('open')));
for (const button of [dismiss, shade]) button.addEventListener('click', () => setMenu(false, true));
rail.addEventListener('click', event => {
  if (event.target.closest('a') && mobile.matches) setMenu(false,true);
});
mobile.addEventListener('change', () => setMenu(false));
addEventListener('pageshow', () => setMenu(false));
document.addEventListener('keydown', e => {
  if (!rail.classList.contains('open')) return;
  if (e.key === 'Escape') setMenu(false,true);
  if (e.key !== 'Tab') return;
  const last = [...rail.querySelectorAll('a')].at(-1);
  if (e.shiftKey && document.activeElement === dismiss) {e.preventDefault();last.focus();}
  else if (!e.shiftKey && document.activeElement === last) {e.preventDefault();dismiss.focus();}
});
setMenu(false);
const links=[...rail.querySelectorAll('nav a[href^="#"]')];
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id));e.target.querySelectorAll('.card').forEach(c=>c.classList.add('reveal'))}})},{rootMargin:'-12% 0px -55% 0px'});document.querySelectorAll('main section').forEach(s=>observer.observe(s));document.querySelectorAll('.card').forEach(c=>c.addEventListener('pointermove',e=>{if(document.documentElement.dataset.motion!=='full')return;const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')}));document.querySelectorAll('.copy').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copiado'}catch{b.textContent='Copie o texto acima'}}));document.querySelector('#lead').addEventListener('submit',async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const msg='Solicitação DENSE_66\nNome: '+f.name+'\nEstrutura: '+f.kind+'\nCanal: '+f.channel+'\nResumo: '+f.summary;const encoded=encodeURIComponent(msg);const status=document.querySelector('#form-status'),button=e.target.querySelector('button');button.disabled=true;status.textContent='Registrando solicitação…';try{const response=await fetch('/scope',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f),signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error('Falha');status.textContent='Solicitação registrada. Confirme também o envio pelo canal escolhido.'}catch{status.textContent='Não foi possível registrar no servidor. Envie pelo canal escolhido.'}finally{button.disabled=false}if(f.channel==='E-mail')location.href='mailto:densenull@gmail.com?subject=Solicita%C3%A7%C3%A3o%20de%20escopo&body='+encoded;else if(f.channel==='Telegram'){navigator.clipboard?.writeText(msg).catch(()=>{});location.href='https://t.me/Dense69?text='+encoded}else location.href='https://wa.me/5521992967737?text='+encoded});
const network=document.querySelector('.network');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){network.addEventListener('pointermove',e=>{if(document.documentElement.dataset.motion!=='full')return;const r=network.getBoundingClientRect();network.style.transform='translate('+((e.clientX-r.left)/r.width-.5)*8+'px,'+((e.clientY-r.top)/r.height-.5)*8+'px)'});network.addEventListener('pointerleave',()=>network.style.transform='')}
