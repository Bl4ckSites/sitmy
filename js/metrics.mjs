const hub = location.hostname === 'ferramentas.dense66.xyz';
const host = location.hostname;
const control = document.querySelector('#metrics-choice');
const preference = 'dense.metrics.v1';
const blocked = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
const canonical = document.querySelector('link[rel=canonical]');
const path = canonical ? new URL(canonical.href).pathname : '/configuracoes/';
const supported = (hub || host === 'dense66.xyz') && document.body.dataset.page !== 'resume-builder' && document.body.dataset.page !== '404';
const actions = new Set();
let consent = false;
let sent = false;
let timer;
try { consent = localStorage.getItem(preference) === 'yes'; } catch {}
function refresh() {
  if (!control) return;
  control.disabled = Boolean(blocked);
  control.setAttribute('aria-pressed', String(consent && !blocked));
  control.textContent = blocked ? 'Métricas bloqueadas pelo navegador' :
    consent ? 'Desativar métricas de uso' : 'Permitir métricas de uso';
}
function change(active) {
  consent = active;
  actions.clear();
  clearTimeout(timer);
  if (active && supported && !blocked && !sent) timer = setTimeout(flush, 30000);
  refresh();
}
function flush() {
  if (!consent || blocked || sent || !supported) return;
  sent = true;
  clearTimeout(timer);
  // Limit requests across pages in the same tab. The counter contains no identifiers.
  try {
    const bucket = Math.floor(Date.now()/900000);
    const [old,count] = JSON.parse(sessionStorage.getItem('dense.metrics.limit') || '[0,0]');
    const used = bucket === old ? count : 0;
    if (used >= 4) return;
    sessionStorage.setItem('dense.metrics.limit',JSON.stringify([bucket,used+1]));
  } catch {}
  const names = [...actions].slice(0, 2);
  const event = (type, extra={}) => ({id:crypto.randomUUID(),type,path,...extra});
  const data = hub ? {path,actions:names} : {
    key:'b4bf78fcbf5d4ee6852c530e24336376',v:1,events:[event('pv'),...names.map(name=>event('click',{button:['dense-'+name,'Dense '+name,host,null]}))]
  };
  fetch(hub ? '/_metrics' : '/analytics/api/collect',{
    method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
    keepalive:true,body:JSON.stringify(data)
  }).catch(()=>{});
}
control?.addEventListener('click',()=>{
  change(!consent);
  try { localStorage.setItem(preference,consent?'yes':'no'); } catch {}
});
addEventListener('storage',e=>{if(e.key===preference||e.key===null)change(e.newValue==='yes');});
document.addEventListener('click',e=>{
  if (!e.isTrusted || !consent || blocked || sent || !supported) return;
  const target=e.target.closest('button, a, summary, input[type=radio]');
  if (!target || target===control || target.closest('form,[contenteditable]')) return;
  const action=target.hasAttribute('download') ? 'download' :
    target.matches('[data-filter],[data-favorite]') ? 'biblioteca' :
    target.matches('a,summary,#menu,#rail-close,.menu-toggle,.bottom-more,.menu-close') ? 'navegacao' : 'ferramenta';
  actions.add(action);
},true);
addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
change(consent);
