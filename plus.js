/* Moteur commun des pages d'entraînement. Les contenus sont dans chaque page (window.PAGE).
   L'identifiant d'une question = onglet + groupe + position : ajouter à la FIN d'un groupe, ne pas réordonner. */
{
const P=PAGE,$=i=>document.getElementById(i),KEY='plus-'+P.id;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';').replace(/ ([?:;!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},pl=(n,s)=>n+' '+s+(n>1?'s':'');
let S={q:{},w:{}};try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
// s = bonnes réponses de suite, e = à revoir (2 bonnes réponses pour sortir de la liste)
const mark=(id,ok)=>{const o=S.q[id]||{s:0,e:0};S.q[id]={s:ok?o.s+1:0,e:ok?Math.max(0,o.e-1):2,t:Date.now()};save()};
const items=T=>T.g.flatMap((g,gi)=>g.i.map((x,i)=>({id:T.id+gi+'-'+i,g:gi,x}))),rank=q=>{const s=S.q[q.id];return !s?1:s.e?0:2+s.s};
document.title=P.titre;
document.body.insertAdjacentHTML('afterbegin',`<div class="back"><a href="./">← Tous les cours</a></div><header style="--c:${P.c}"><div class="w"><h1>${esc(P.titre)}</h1><p>${esc(P.sous)}</p><nav id="tabs" aria-label="Exercices">${P.t.map(t=>`<a href="#${t.id}">${esc(t.n)}</a>`).join('')}</nav></div></header><main class="w" id="m" style="--c:${P.c}"></main><footer class="w">${esc(P.pied||'')} Ta progression reste dans ce navigateur.</footer>`);
const m=$('m');let T,R=null;
const say=h=>{m.innerHTML=h;};
const top=()=>{const y=m.offsetTop-10;if(scrollY>y)scrollTo(0,y)};

/* ---- choix d'une série (cartes et réponses courtes) ---- */
let sel=new Set,nb=10;
function choose(){const A=items(T),k=A.filter(q=>S.q[q.id]&&!S.q[q.id].e).length,e=A.filter(q=>S.q[q.id]?.e).length,n=A.filter(q=>sel.has(q.g)).length;
 say(`<p class="lead">${esc(T.intro)}</p>${T.g.length>1?`<h3>Thèmes</h3><div class="pick">${T.g.map((g,i)=>`<button data-g="${i}" aria-pressed="${sel.has(i)}">${esc(g.n)} (${g.i.length})</button>`).join('')}</div>`:''}<h3>Nombre</h3><div class="pick">${[10,20,999].map(v=>`<button data-n="${v}" aria-pressed="${nb===v}">${v>99?'Tout':v}</button>`).join('')}</div><p class="mut">${k} sur ${A.length} sues, ${e} à revoir. Les ratées reviennent en premier.</p><div class="row"><button class="go" id="st" ${n?'':'disabled'}>Commencer</button>${e?`<button id="se">Seulement mes ratées (${e})</button>`:''}</div>`);
 m.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=+b.dataset.g;sel.has(g)?sel.delete(g):sel.add(g);choose();m.querySelector(`[data-g="${g}"]`).focus()});
 m.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{nb=+b.dataset.n;choose();m.querySelector(`[data-n="${nb}"]`).focus()});
 const go=L=>{R={L:mix(mix(L).sort((a,b)=>rank(a)-rank(b)).slice(0,nb)),i:0,ok:0,bad:[]};R.n=R.L.length;(T.k==='cartes'?card:short)();top()};
 $('st').onclick=()=>go(A.filter(q=>sel.has(q.g)));if($('se'))$('se').onclick=()=>go(A.filter(q=>S.q[q.id]?.e))}
const head=()=>`<div class="row" style="margin:0;max-width:720px;justify-content:space-between"><span class="mut">${esc(T.g[R.L[R.i].g].n)}</span><span>${R.i+1} sur ${R.L.length}</span></div><div class="bar"><i style="width:${R.i/R.L.length*100}%"></i></div>`;
function end(){say(`<p class="sc">${R.ok} sur ${R.n}</p><p class="lead">${R.bad.length?'À revoir :':'Sans faute, bravo !'}</p>${R.bad.length?`<ul>${R.bad.map(q=>`<li><b>${esc(q.x[0])}</b><br>${esc(Array.isArray(q.x[1])?q.x[1][0]:q.x[1])}</li>`).join('')}</ul>`:''}<div class="row"><button class="go" id="a">Nouvelle série</button></div>`);$('a').onclick=()=>{R=null;choose();top()};$('a').focus({preventScroll:true})}
function card(){if(R.i>=R.L.length)return end();const q=R.L[R.i];
 say(head()+`<div class="card"><p class="r">${esc(q.x[0])}</p><div id="v"></div></div><div class="row" id="b"><button class="go" id="see">Voir la réponse</button></div>`);$('see').focus({preventScroll:true});
 $('see').onclick=()=>{$('v').innerHTML=`<p class="v">${esc(q.x[1])}</p>${q.x[2]?`<p class="mut" style="margin-top:8px">${esc(q.x[2])}</p>`:''}`;$('b').innerHTML='<button class="go" id="y">Je savais</button><button id="n">À revoir</button>';
  const nx=ok=>{mark(q.id,ok);if(ok){if(!q.re)R.ok++}else{if(!q.re)R.bad.push(q);R.L.splice(Math.min(R.L.length,R.i+4),0,{...q,re:1})}R.i++;card()};$('y').onclick=()=>nx(true);$('n').onclick=()=>nx(false);$('y').focus({preventScroll:true})}}

/* ---- réponses courtes, tapées au clavier ---- */
const norm=s=>s.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\b(le|la|les|l|un|une|des|du|de|d|c|est|et|par|sa|son|ses)\b/g,' ').replace(/\s+/g,' ').trim();
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
const good=(v,L)=>{const a=norm(v);return !!a&&L.some(l=>{const b=norm(l);if(!b)return false;if(/^\d+$/.test(b))return a.split(' ').includes(b);return a===b||(' '+a+' ').includes(' '+b+' ')&&!/\b(pas|non)\b/.test(a)||lev(a,b)<=(b.length>9?2:b.length>4?1:0)})};
window.__good=good;
function short(){if(R.i>=R.L.length)return end();const q=R.L[R.i];
 say(head()+`<h2>${esc(q.x[0])}</h2><form class="sh"><input type="text" id="in" aria-label="Ta réponse" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${T.ph||'Un ou deux mots'}"><button class="go">Valider</button></form><div id="f" role="status"></div>`);$('in').focus({preventScroll:true});
 m.querySelector('form').onsubmit=e=>{e.preventDefault();if($('f').innerHTML)return;const v=$('in').value,ok=good(v,q.x[1]),d=x=>{mark(q.id,x);if(x)R.ok++;else R.bad.push(q);R.i++;short()};$('in').disabled=true;m.querySelector('form button').hidden=true;
  $('f').innerHTML=`<div class="fb"><p><b class="${ok?'ok':'no'}">${ok?'Juste.':v.trim()?'Pas tout à fait.':'À apprendre.'}</b> Réponse : <b>${esc(q.x[1][0])}</b></p>${q.x[2]?`<p style="margin-top:6px">${esc(q.x[2])}</p>`:''}</div><div class="row"><button class="go" id="nx">Suivante</button>${!ok&&v.trim()?'<button id="ov">Ma réponse voulait dire pareil</button>':''}</div>`;
  $('nx').onclick=()=>d(ok);if($('ov'))$('ov').onclick=()=>d(true);$('nx').focus({preventScroll:true})}}

/* ---- rédaction : on écrit, puis on compare ---- */
const wid=i=>T.id+i,sco=i=>{const w=S.w[wid(i)],n=T.i[i].p.reduce((a,p)=>a+p.c.length,0);return[w?.c?.length||0,n,w?.d]};
function wlist(){say(`<p class="lead">${esc(T.intro)}</p><ul class="list">${T.i.map((x,i)=>{const[a,n,d]=sco(i);return`<li><button data-i="${i}">${esc(x.t)}<span>${d?a+' / '+n:S.w[wid(i)]?'Commencé':'À faire'}</span></button></li>`}).join('')}</ul>`);m.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{write(+b.dataset.i);top()})}
function write(i){const x=T.i[i],id=wid(i),w=S.w[id]=S.w[id]||{x:{},c:[],d:0};
 say(`<h2>${esc(x.q||x.t)}</h2>${x.s?`<p class="mut" style="margin-top:6px">${esc(x.s)}</p>`:''}<div class="ex ${x.f?'f':''}">${x.f?`<div class="fig">${x.f}<p>${esc(x.l)}</p></div>`:''}<div>${x.p.map((p,k)=>`<div class="pt"><label class="t" for="t${k}">${esc(p.n)}</label><p class="mut">${esc(p.h||'')}</p><textarea id="t${k}">${esc(w.x[k]||'').replace(/\u00a0/g,' ')}</textarea>${w.d?`<div class="mod"><p><b>Coche ce que ta réponse contient</b></p>${p.c.map((c,j)=>`<label class="chk"><input type="checkbox" data-c="${k}-${j}" ${w.c.includes(k+'-'+j)?'checked':''}><span>${esc(c)}</span></label>`).join('')}<p><b>Réponse modèle.</b> ${esc(p.m)}</p></div>`:''}</div>`).join('')}<p class="sc" id="sc" role="status"></p><div class="row">${w.d?'<button class="go" id="bk">Retour à la liste</button><button id="rs">Recommencer à zéro</button>':'<button class="go" id="cm">Comparer avec le modèle</button><button id="bk">Retour à la liste</button>'}</div></div></div>`);
 const sc=()=>{if(w.d){const[a,n]=sco(i);$('sc').textContent=`${a} points sur ${n}`}};sc();
 m.querySelectorAll('textarea').forEach((t,k)=>t.oninput=()=>{w.x[k]=t.value;save()});
 m.querySelectorAll('[data-c]').forEach(c=>c.onchange=()=>{w.c=w.c.filter(z=>z!==c.dataset.c);if(c.checked)w.c.push(c.dataset.c);save();sc()});
 $('bk').onclick=()=>{wlist();top()};if($('cm'))$('cm').onclick=()=>{w.d=1;save();write(i);m.scrollIntoView()};if($('rs'))$('rs').onclick=()=>{delete S.w[id];save();write(i);m.scrollIntoView()}}

/* ---- frise ---- */
let hide=false;
function line(){say(`<p class="lead">${esc(T.intro)}</p><label class="chk"><input type="checkbox" id="hd" ${hide?'checked':''}><span>Cacher les dates pour me tester</span></label>${T.g.map(g=>`<h2 style="margin-block:26px 10px">${esc(g.n)}</h2><ol class="fr">${g.i.map(x=>`<li>${hide?`<button class="y" data-y="${x[0]}">Date ?</button>`:`<b class="y">${x[0]}</b>`}<div>${esc(x[1])}<small>${esc(x[2]||'')}</small></div></li>`).join('')}</ol>`).join('')}`);
 $('hd').onchange=e=>{hide=e.target.checked;line();$('hd').focus()};m.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{b.textContent=b.dataset.y})}

/* ---- fiches à lire ---- */
function read(){say(`<p class="lead">${esc(T.intro)}</p>${T.i.map(x=>`<section class="fic"><p class="mut">${esc(x.d)}</p><h3>${esc(x.t)}</h3><p>${esc(x.x)}</p><p><b>Lien avec le cours.</b> ${esc(x.l)}</p><details><summary>${esc(x.q)}</summary><p>${esc(x.r)}</p></details><p class="mut">Source : ${x.u.map(u=>`<a href="${u[1]}" target="_blank" rel="noopener">${esc(u[0])}</a>`).join(', ')}</p></section>`).join('')}`)}

function go(){const h=location.hash.slice(1);T=P.t.find(t=>t.id===h)||P.t[0];document.querySelectorAll('#tabs a').forEach(a=>a.getAttribute('href')==='#'+T.id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));R=null;if(T.g)sel=new Set(T.g.map((_,i)=>i));({cartes:choose,court:choose,ecrire:wlist,frise:line,lire:read})[T.k]()}
addEventListener('hashchange',go);go();
}
