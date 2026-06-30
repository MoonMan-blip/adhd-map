import {statuses} from './storage.js';

function formatSeconds(total){total=Math.max(0,Math.floor(total));const h=Math.floor(total/3600),m=Math.floor((total%3600)/60),s=total%60;if(h>0)return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`}
function pctFor(obj){const total=obj.total||obj.minutes*60||1;const done=Math.max(0,total-(obj.remaining||0));return obj.done?100:Math.min(100,Math.round(done/total*100))}

export function esc(s){return String(s||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
export function formatTime(){document.getElementById('currentTime').textContent=new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}
export function showTab(t){document.getElementById('todayView').classList.toggle('hidden',t!=='today');document.getElementById('boardView').classList.toggle('hidden',t!=='board');document.getElementById('mapView').classList.toggle('hidden',t!=='map')}
export function clearForm(){document.getElementById('form').reset();document.getElementById('id').value=''}

export function renderProjects(projects,today){
  const q=document.getElementById('search').value.toLowerCase();
  const filtered=projects.filter(p=>[p.name,p.status,p.priority,p.area,p.next,p.blocker,p.notes].join(' ').toLowerCase().includes(q));
  document.getElementById('stats').innerHTML=[['Total',projects.length],['Doing',projects.filter(p=>p.status==='Doing').length],['Blocked',projects.filter(p=>p.status==='Blocked').length],['Done',projects.filter(p=>p.status==='Done').length]].map(s=>`<div class="stat"><div class="small">${s[0]}</div><b>${s[1]}</b></div>`).join('');
  document.getElementById('boardView').innerHTML=statuses.map(st=>`<div class="col"><h2>${st}<span class="count">${filtered.filter(p=>p.status===st).length}</span></h2>${filtered.filter(p=>p.status===st).map(p=>projectCard(p,today)).join('')}</div>`).join('');
  document.getElementById('map').innerHTML=filtered.map(p=>`<div class="node ${p.status}"><b>${esc(p.name)}</b><span class="tag prio-${p.priority}">${p.priority}</span><div class="small node-meta">${esc(p.status)} · ${esc(p.area||'No area')}</div></div>`).join('');
}

function projectCard(p,today){
  const inToday=today.focus.some(f=>f.projectId===p.id);
  return `<article class="card"><h3>${esc(p.name)}</h3><div class="meta"><span class="tag prio-${p.priority}">${p.priority}</span><span class="tag">${p.time||'No estimate'}</span><span class="tag">${p.area||'No area'}</span></div>${p.next?`<div class="next">${esc(p.next)}</div>`:''}${p.blocker?`<p class="small"><b>Blocker:</b> ${esc(p.blocker)}</p>`:''}${p.notes?`<p class="small">${esc(p.notes)}</p>`:''}<div class="actions"><button class="ghost" onclick="edit('${p.id}')">Edit</button><button class="ghost" onclick="move('${p.id}',1)">Move →</button><button class="ghost" onclick="addProjectToToday('${p.id}')" ${inToday?'disabled':''}>${inToday?'In Today':'Today'}</button><button class="danger" onclick="del('${p.id}')">Delete</button></div></article>`;
}

export function renderToday({today,attention,dayProgress,focusTitle,focusAction}){
  formatTime();
  document.getElementById('nowTitle').textContent=today.now.title;
  document.getElementById('nowSub').textContent=`Estimated ${today.now.minutes} min${today.now.done?' · Complete':''}`;
  document.getElementById('nowTimer').textContent=formatSeconds(today.now.remaining);
  document.getElementById('nowBar').style.width=`${pctFor(today.now)}%`;
  document.getElementById('missionNow').textContent=today.now.done?'Complete':today.now.title;
  const active=today.processes.filter(p=>p.running).length;
  document.getElementById('missionRunning').textContent=`${active} active`;
  document.getElementById('missionAttention').textContent=`${attention.length} item${attention.length===1?'':'s'}`;
  const pct=dayProgress;
  document.getElementById('missionPct').textContent=`${pct}%`;
  document.getElementById('missionProgressBar').style.width=`${pct}%`;
  document.getElementById('todayProgressText').textContent=`Today progress: ${pct}%`;
  document.getElementById('todayProgressBar').style.width=`${pct}%`;
  document.getElementById('planList').innerHTML=today.plan.length?today.plan.map((item,i)=>planRow(item,i,today.plan.length)).join(''):`<div class="empty">No plan yet. Add a few candidates, then apply the ones that belong in Today.</div>`;
  document.getElementById('focusGrid').innerHTML=today.focus.length?today.focus.map(f=>`<article class="card"><label class="checkline"><input type="checkbox" ${f.done?'checked':''} onchange="toggleFocus('${f.id}',this.checked)"> <b>${esc(focusTitle(f))}</b></label><div class="next">${esc(focusAction(f))}</div><div class="actions"><button class="ghost" onclick="makeFocusNow('${f.id}')">Do now</button><button class="danger" onclick="removeFocus('${f.id}')">Remove</button></div></article>`).join(''):`<div class="empty">No focus projects yet. Add a suggestion, or open Board and add one from a project card.</div>`;
  document.getElementById('runningGrid').innerHTML=today.processes.map(runningCard).join('');
  document.getElementById('errandList').innerHTML=today.errands.map(e=>`<label class="checkline"><input type="checkbox" ${e.done?'checked':''} onchange="toggleErrand('${e.id}',this.checked)"> ${esc(e.title)}</label>`).join('');
  document.getElementById('trainingText').textContent=today.training+(today.trainingDone?' · Complete':'');
  document.getElementById('attentionSection').classList.toggle('hidden',!attention.length);
  document.getElementById('attentionList').innerHTML=attention.map(a=>`<div class="card"><b>${esc(a.title)}</b><div class="small">${esc(a.detail)}</div></div>`).join('');
}

function planRow(item,index,total){
  return `<div class="plan-row"><input value="${esc(item.title)}" placeholder="Plan item" oninput="updatePlanItem('${item.id}','title',this.value)"><button type="button" class="ghost plan-type" onclick="cyclePlanItemType('${item.id}')">${esc(item.type||'Later')}</button><div class="icon-actions"><button class="ghost icon-btn" title="Move up" onclick="movePlanItem('${item.id}',-1)" ${index===0?'disabled':''}>↑</button><button class="ghost icon-btn" title="Move down" onclick="movePlanItem('${item.id}',1)" ${index===total-1?'disabled':''}>↓</button><button class="danger icon-btn" title="Delete" onclick="deletePlanItem('${item.id}')">×</button></div></div>`;
}

function runningCard(p){
  const pct=pctFor(p);
  return `<article class="card running-card"><div class="running-head"><div class="run-icon">${esc((p.title||'?').slice(0,1).toUpperCase())}</div><div><h3>${esc(p.title)}</h3><div class="small">${esc(p.status)}${p.done?' · Complete':''}</div></div></div><div class="running-meter"><div class="timer-display">${formatSeconds(p.remaining)}</div><span class="tag">${pct}%</span></div><div class="progressbar process-progress"><span style="width:${pct}%"></span></div><div class="icon-actions running-actions"><button class="ghost icon-btn" title="Start" onclick="startTimer('${p.id}')">▶</button><button class="ghost icon-btn" title="Pause" onclick="pauseTimer('${p.id}')">Ⅱ</button><button class="ghost icon-btn" title="Reset" onclick="resetTimer('${p.id}')">↺</button><button class="ok icon-btn" title="Done" onclick="completeItem('${p.id}')">✓</button><button class="danger icon-btn" title="Delete" onclick="deleteProcess('${p.id}')">×</button></div></article>`;
}
