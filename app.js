(function(){
const $=s=>document.querySelector(s), app=$('#app');
const KEY=MD_CONFIG.storageKey;
const STATUS=["Introduced","Chatting","Dating","Ended"];
const INTENTS=["Serious relationship","Marriage-minded","Getting to know people","Open to see where it goes"];
const LEVELS=["100","200","300","400","500","600"];
const GENDERS=["Female","Male","Non-binary","Prefer not to say"];
let state, ui={authed:false,tab:"people",q:"",fs:"all",fa:"",pick:null,err:null,last:null};

// ---- storage (swap these two for a real backend later) ----
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.students)return d}catch(e){}return JSON.parse(JSON.stringify(MD_SEED))}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){toast("Could not save in this browser")}}
state=load();

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const today=()=>new Date().toISOString().slice(0,10);
const byId=id=>state.students.find(s=>s.id===id);
const first=s=>s?(s.pref||s.name.split(" ")[0]):"(removed)";
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2200)}
const opts=(arr,v)=>arr.map(o=>`<option ${o===v?'selected':''}>${esc(o)}</option>`).join("");

// ---- matching score ----
function score(a,b){
  let s=0,why=[];
  const ageOk=(x,y)=>y.age>=x.ageMin&&y.age<=x.ageMax;
  const m1=ageOk(a,b),m2=ageOk(b,a);
  if(m1&&m2){s+=40;why.push("Ages fit both ranges")}else if(m1||m2){s+=18;why.push("Age fits one range")}
  if(a.intention===b.intention){s+=35;why.push("Same intention")}else if(/Serious|Marriage/.test(a.intention)&&/Serious|Marriage/.test(b.intention)){s+=20;why.push("Similar intentions")}
  if(a.dept===b.dept){s+=10;why.push("Same department")}
  if(Math.abs(a.level-b.level)<=100){s+=10;why.push("Close levels")}
  if(a.gender!==b.gender){s+=5}
  return{s:Math.min(100,s),why:why.join(" · ")}
}
const matched=(x,y)=>state.matches.some(m=>(m.a===x&&m.b===y)||(m.a===y&&m.b===x));

// ---- views ----
function home(){return `
<section class="hero"><div>
 <h1>Meet someone worth meeting.</h1>
 <p class="lead">The Match Desk is a private matchmaking service for single students on campus. Tell us who you are and what you're looking for, and we'll quietly introduce you to someone compatible.</p>
 <div class="acts"><a class="btn" href="#/register">Register for matching</a><a class="btn ghost" href="#/admin">Admin sign in</a></div></div>
 <div class="card hero-card"><div class="big">💌</div><q>Good things come to those who are introduced.</q><span class="meta">Private · Respectful · Student-run</span></div>
</section>
<section class="steps">
 <div class="card"><h3>1. Tell us about you</h3><p class="meta">Fill in a short form with your interests, intentions and deal-breakers.</p></div>
 <div class="card"><h3>2. We find a fit</h3><p class="meta">The desk reviews every registration by hand and looks for real compatibility.</p></div>
 <div class="card"><h3>3. Get introduced</h3><p class="meta">If there's a match, we'll reach out to you both before sharing anything.</p></div>
</section>`}

function registerView(){const e=ui.err||{};const f=(k)=>e[k]?`<span class="err">${e[k]}</span>`:"";return `
<h2 style="text-align:center">Register for matching</h2>
<p class="meta" style="text-align:center">Takes about three minutes. Only the Match Desk sees your answers.</p>
<form class="card" id="reg" novalidate>
 <div class="row two"><label>Full name<input name="name" required autocomplete="name">${f('name')}</label>
 <label>Preferred name<input name="pref" placeholder="What should we call you?"></label></div>
 <div class="row three"><label>Age<input name="age" type="number" min="16" max="60" required>${f('age')}</label>
 <label>Gender<select name="gender">${opts(GENDERS)}</select></label>
 <label>Level<select name="level">${opts(LEVELS)}</select></label></div>
 <label>Department<input name="dept" required>${f('dept')}</label>
 <label>Dating intention<select name="intention">${opts(INTENTS)}</select></label>
 <div class="row two"><label>Preferred age (from)<input name="ageMin" type="number" min="16" max="60" required>${f('ageMin')}</label>
 <label>Preferred age (to)<input name="ageMax" type="number" min="16" max="60" required>${f('ageMax')}</label></div>
 <label>Qualities you want in a partner<textarea name="qualities" required></textarea>${f('qualities')}</label>
 <label>Describe yourself<textarea name="about" required></textarea>${f('about')}</label>
 <label>Deal-breakers<textarea name="dealbreakers" required></textarea>${f('dealbreakers')}</label>
 <label>Anything else? <small>Optional</small><textarea name="extra"></textarea></label>
 <button class="btn" type="submit">Submit my registration</button>
</form>`}

function doneView(){const s=ui.last;return `
<div class="card center"><div class="tick">💗</div><h2>You're on the list${s?", "+esc(first(s)):""}.</h2>
<p class="meta">Your registration has been received. The Match Desk will review it and reach out if we find someone compatible. Nothing is shared without your say-so.</p>
<a class="btn" href="#/home">Back to home</a></div>`}

function gate(){return `
<form class="card center" id="gate" style="max-width:420px"><div class="tick">🔒</div><h2>Admin sign in</h2>
<label style="text-align:left">Passcode<input type="password" name="pw" autocomplete="current-password" autofocus></label>
<span class="err">${ui.err||""}</span><button class="btn" type="submit">Open the desk</button>
<p class="meta" style="margin:0">Demo passcode: <b>matchdesk</b></p></form>`}

function personCard(s){return `
<article class="card person"><div class="head"><div><h3>${esc(s.name)} ${s.pref&&s.pref!==s.name?`<span class="meta">(${esc(s.pref)})</span>`:""}</h3>
<div class="meta">${s.age} · ${esc(s.gender)} · ${esc(s.dept)} · ${s.level}L</div></div><span class="tag ${s.status}">${s.status}</span></div>
<div class="det"><b>Looking for:</b> ${esc(s.intention)}, ages ${s.ageMin}–${s.ageMax}</div>
<div class="det"><b>Wants:</b> ${esc(s.qualities)}</div>
<div class="det"><b>About:</b> ${esc(s.about)}</div>
<div class="det"><b>Deal-breakers:</b> ${esc(s.dealbreakers)}</div>
${s.extra?`<div class="det"><b>Extra:</b> ${esc(s.extra)}</div>`:""}
<div class="acts"><button class="btn sm ghost" data-find="${s.id}">Find matches</button><button class="btn sm danger" data-del="${s.id}">Delete</button></div></article>`}

function peopleTab(){
  const q=ui.q.toLowerCase();
  const list=state.students.filter(s=>(ui.fs==="all"||s.status===ui.fs)&&(!q||[s.name,s.pref,s.dept].join(" ").toLowerCase().includes(q)));
  return `<div class="tools"><input id="q" type="search" placeholder="Search name or department" value="${esc(ui.q)}">
  <select id="fs"><option value="all">All statuses</option>${opts(["Pending","Matched"],ui.fs)}</select></div>
  <div class="list">${list.map(personCard).join("")||`<div class="empty">No students found. Try a different search.</div>`}</div>`}

function matchTab(){
  const p=byId(ui.pick);
  const sel=`<label>Choose a student<select id="pick"><option value="">Select…</option>${state.students.map(s=>`<option value="${s.id}" ${s.id===ui.pick?'selected':''}>${esc(s.name)} (${s.age}, ${esc(s.dept)})</option>`).join("")}</select></label>`;
  let body=`<div class="empty">Pick a student to see their most compatible registrants.</div>`;
  if(p){
    const r=state.students.filter(o=>o.id!==p.id&&!matched(p.id,o.id)).map(o=>({o,...score(p,o)})).sort((x,y)=>y.s-x.s).slice(0,5);
    body=`<p class="meta">Best fits for <b>${esc(first(p))}</b>, who is looking for: ${esc(p.qualities)}</p><div class="list">`+
    (r.map(x=>`<div class="sugg"><div style="flex:1"><b>${esc(x.o.name)}</b> <span class="meta">${x.o.age} · ${esc(x.o.dept)} · ${esc(x.o.intention)}</span>
    <div class="meta">${esc(x.why)||"Limited overlap"}</div><div class="bar"><i style="width:${x.s}%"></i></div></div>
    <div style="text-align:right"><div class="score">${x.s}%</div><button class="btn sm" data-pair="${p.id}|${x.o.id}">Record match</button></div></div>`).join("")||`<div class="empty">No other students available.</div>`)+`</div>`;
  }
  return `<div class="card" style="margin-bottom:14px">${sel}</div>${body}`}

function matchesTab(){
  if(!state.matches.length)return `<div class="empty">No matches recorded yet. Use the Matching tab to introduce two students.</div>`;
  return `<div class="list">`+state.matches.map(m=>`<article class="card match"><div class="names">${esc(first(byId(m.a)))} <em>♥</em> ${esc(first(byId(m.b)))}</div>
  <div class="meta">Recorded ${m.created}</div><div><span class="tag ${m.status}">${m.status}</span></div>
  <label>Connection status<select data-st="${m.id}">${opts(STATUS,m.status)}</select></label>
  <label>Notes<textarea data-note="${m.id}">${esc(m.note)}</textarea></label>
  <div class="acts"><button class="btn sm danger" data-rm="${m.id}">Remove match</button></div></article>`).join("")+`</div>`}

function admin(){
  if(!ui.authed)return gate();
  const n=state.students.length,mm=state.matches.length;
  const act=state.matches.filter(m=>m.status==="Chatting"||m.status==="Dating").length;
  const tabs=[["people","Registrations"],["match","Matching"],["matches","Matches ("+mm+")"]];
  return `<h2>The Desk</h2>
  <div class="stats"><div class="card stat"><b>${n}</b><span>Registered</span></div><div class="card stat"><b>${state.students.filter(s=>s.status==="Pending").length}</b><span>Waiting for a match</span></div><div class="card stat"><b>${mm}</b><span>Matches made</span></div><div class="card stat"><b>${act}</b><span>Connecting now</span></div></div>
  <div class="tabs">${tabs.map(t=>`<button data-tab="${t[0]}" class="${ui.tab===t[0]?'on':''}">${t[1]}</button>`).join("")}</div>
  ${ui.tab==="people"?peopleTab():ui.tab==="match"?matchTab():matchesTab()}
  <div class="acts" style="margin-top:26px"><button class="btn sm ghost" id="exp">Download data (JSON)</button><button class="btn sm danger" id="reset">Reset demo data</button><button class="btn sm ghost" id="out">Sign out</button></div>`}

// ---- render & events ----
function render(keepFocus){
  const r=(location.hash.replace(/^#\//,"")||"home");
  document.querySelectorAll('.top nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==="#/"+r));
  const v={home,register:registerView,done:doneView,admin}[r]||home;
  const fid=keepFocus&&document.activeElement&&document.activeElement.id;
  app.innerHTML=v();
  if(fid){const el=document.getElementById(fid);if(el){el.focus();if(el.setSelectionRange&&el.type==="search")el.setSelectionRange(99,99)}}
}
window.addEventListener('hashchange',()=>{ui.err=null;render();window.scrollTo(0,0)});

app.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
  if(f.id==="gate"){if(d.pw===MD_CONFIG.passcode){ui.authed=true;ui.err=null}else ui.err="Incorrect passcode. Try again.";render();return}
  if(f.id==="reg"){
    const er={};["name","dept","qualities","about","dealbreakers"].forEach(k=>{if(!d[k].trim())er[k]="Required"});
    const n=k=>Number(d[k]);
    if(!(n('age')>=16&&n('age')<=60))er.age="Enter an age from 16 to 60";
    if(!(n('ageMin')>=16))er.ageMin="Enter a minimum age";
    if(!(n('ageMax')>=n('ageMin')))er.ageMax="Must be at least the minimum";
    if(Object.keys(er).length){ui.err=er;render();const y=app.querySelector('.err:not(:empty)');if(y)y.scrollIntoView({block:'center'});return}
    const s={id:uid("s"),name:d.name.trim(),pref:d.pref.trim(),age:n('age'),gender:d.gender,dept:d.dept.trim(),level:d.level,intention:d.intention,ageMin:n('ageMin'),ageMax:n('ageMax'),qualities:d.qualities.trim(),about:d.about.trim(),dealbreakers:d.dealbreakers.trim(),extra:d.extra.trim(),created:today(),status:"Pending"};
    state.students.unshift(s);save();ui.last=s;ui.err=null;location.hash="#/done";
  }
});

app.addEventListener('input',e=>{if(e.target.id==="q"){ui.q=e.target.value;render(true)}
  if(e.target.dataset.note){const m=state.matches.find(x=>x.id===e.target.dataset.note);m.note=e.target.value;save()}});

app.addEventListener('change',e=>{const t=e.target;
  if(t.id==="fs"){ui.fs=t.value;render()}
  if(t.id==="pick"){ui.pick=t.value||null;render()}
  if(t.dataset.st){const m=state.matches.find(x=>x.id===t.dataset.st);m.status=t.value;
    [m.a,m.b].forEach(id=>{const s=byId(id);if(s)s.status=(m.status==="Ended"&&!state.matches.some(o=>o!==m&&o.status!=="Ended"&&(o.a===id||o.b===id)))?"Pending":(m.status==="Ended"?s.status:"Matched")});
    save();render();toast("Status updated")}});

app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.tab){ui.tab=d.tab;render()}
  if(d.find){ui.pick=d.find;ui.tab="match";render();window.scrollTo(0,0)}
  if(d.del&&confirm("Delete this registration and any matches involving them?")){state.students=state.students.filter(s=>s.id!==d.del);state.matches=state.matches.filter(m=>m.a!==d.del&&m.b!==d.del);save();render();toast("Registration deleted")}
  if(d.pair){const[a,c]=d.pair.split("|");state.matches.unshift({id:uid("m"),a,b:c,status:"Introduced",note:"",created:today()});[a,c].forEach(id=>byId(id).status="Matched");save();ui.tab="matches";render();toast("Match recorded")}
  if(d.rm&&confirm("Remove this match?")){const m=state.matches.find(x=>x.id===d.rm);state.matches=state.matches.filter(x=>x!==m);[m.a,m.b].forEach(id=>{const s=byId(id);if(s&&!state.matches.some(o=>o.a===id||o.b===id))s.status="Pending"});save();render();toast("Match removed")}
  if(b.id==="out"){ui.authed=false;render()}
  if(b.id==="reset"&&confirm("Restore the sample data? Current entries will be lost.")){state=JSON.parse(JSON.stringify(MD_SEED));save();render();toast("Demo data restored")}
  if(b.id==="exp"){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));a.download="match-desk-data.json";a.click()}
});
render();
})();
