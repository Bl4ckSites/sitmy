const keys={"dense66.xyz":"b4bf78fcbf5d4ee6852c530e24336376","ferramentas.dense66.xyz":"7ed00cedd93e439a862b0d41a5d6608d"};
const preference='dense.metrics.v1';
const toggle=document.querySelector('#metrics-choice');
const cv=document.body.dataset.page==='resume-builder';
const restricted=navigator.globalPrivacyControl||navigator.doNotTrack==='1';
const endpoint='https://dense66.xyz/analytics/api/collect';
let allowed=false,queue=[],sent=0,timer;
try{allowed=localStorage.getItem(preference)==='yes';}catch{}
function label(){
 if(!toggle)return;
 toggle.textContent=restricted?'Métricas desativadas pelo navegador':allowed?'Desativar métricas de uso':'Permitir métricas de uso';
 toggle.setAttribute('aria-pressed',String(allowed&&!restricted));toggle.disabled=!!restricted;
}
function flush(){
 clearTimeout(timer);
 if(!allowed||restricted||cv||!queue.length||sent>=3)return;
 const events=queue.splice(0,6);sent++;
 fetch(endpoint,{method:'POST',body:JSON.stringify({key:keys[location.hostname],v:1,events}),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
}
function record(type,button){
 if(!allowed||restricted||!keys[location.hostname]||cv||sent>=3||queue.length>=6)return;
 const url=document.querySelector('link[rel=canonical]');
 const path=url?new URL(url.href).pathname:(document.body.dataset.page==='settings'?'/configuracoes/':null);
 if(!path)return;
 queue.push({id:crypto.randomUUID(),path,type,...(button?{button}:{})});
 if(queue.length===6)flush();else if(!timer)timer=setTimeout(()=>{timer=0;flush();},8000);
}
toggle?.addEventListener('click',()=>{
 allowed=!allowed;queue=[];clearTimeout(timer);timer=0;
 try{localStorage.setItem(preference,allowed?'yes':'no');}catch{}
 label();if(allowed)record('pv');
});
label();record('pv');
document.addEventListener('click',event=>{
 if(!event.isTrusted||cv)return;
 const control=event.target.closest('button,a,input[type=radio],summary');
 if(!control||control===toggle||control.closest('form,textarea,[contenteditable]'))return;
 // Values are static application enums. Never use text, URLs, form values or file names.
 const action=control.hasAttribute('download')?'download':control.getAttribute('data-metric')||
 (control.dataset.favorite?'favorite':control.dataset.filter?'filter':control.dataset.selectTheme?'theme':
 control.matches('.card-link')?'open-tool':control.matches('input[name=alpha]')?'image-background':
 control.matches('a')?'navigation':control.matches('summary')?'menu':control.id||'action');
 if(!/^[a-z][a-z0-9-]{0,38}$/.test(action))return;
 record('click',['dense-'+action,'Dense '+action.replaceAll('-',' '),location.hostname,null]);
});
addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();timer=0;}});
