import {uid,loadToday,saveToday as persistToday,cloneDefaultToday} from './storage.js';

let today=loadToday();

export function getToday(){return today}
export function setToday(nextToday){today=nextToday;saveToday()}
export function saveToday(){persistToday(today)}
export function resetToday(){today=cloneDefaultToday();saveToday()}
export function processById(id){return today.processes.find(p=>p.id===id)}
export function getTimerObj(id){return id==='now'?today.now:processById(id)}
export function focusTitle(item,projectById){const p=projectById(item.projectId);return p?p.name:item.title}
export function focusAction(item,projectById){const p=projectById(item.projectId);return item.action||(p&&p.next)||'Choose the next physical action'}
export function addProjectToToday(project){if(!project||today.focus.some(f=>f.projectId===project.id))return;today.focus.push({id:uid(),projectId:project.id,title:project.name,action:project.next,done:false});saveToday()}
export function addPlanItem(){today.plan.push({id:uid(),title:'',type:'Later'});saveToday()}
export function updatePlanItem(id,field,value){const item=today.plan.find(x=>x.id===id);if(item){item[field]=value;saveToday()}}
export function cyclePlanItemType(id){const types=['Later','Right Now','Running','Next Stop','Waiting'];const item=today.plan.find(x=>x.id===id);if(!item)return;const i=types.indexOf(item.type);item.type=types[(i+1)%types.length];saveToday()}
export function movePlanItem(id,dir){const i=today.plan.findIndex(x=>x.id===id);const next=i+dir;if(i<0||next<0||next>=today.plan.length)return;[today.plan[i],today.plan[next]]=[today.plan[next],today.plan[i]];saveToday()}
export function deletePlanItem(id){today.plan=today.plan.filter(x=>x.id!==id);saveToday()}
export function applyPlanToToday(){
  const rows=planRows();
  if(!rows.length)return;

  const firstNow=rows.find(item=>item.type==='Right Now');
  if(firstNow){
    const minutes=minutesFromTitle(firstNow.title,25);
    today.now={title:firstNow.title,minutes,remaining:minutes*60,total:minutes*60,running:false,end:null,done:false};
  }

  rows.filter(item=>item.type==='Running').forEach(item=>{
    if(today.processes.some(p=>p.title.toLowerCase()===item.title.toLowerCase()))return;
    const minutes=minutesFromTitle(item.title,60);
    today.processes.push({id:uid(),title:item.title,status:'Idle',minutes,remaining:minutes*60,total:minutes*60,running:false,end:null,done:false});
  });

  rows.filter(item=>item.type==='Next Stop').forEach(item=>{
    if(today.errands.some(e=>e.title.toLowerCase()===item.title.toLowerCase()))return;
    today.errands.push({id:uid(),title:item.title,done:false});
  });

  const later=rows.filter(item=>item.type==='Later').map(item=>item.title).filter(Boolean);
  if(later.length){
    const existing=today.training&&today.training!=='No workout loaded.'?today.training:'';
    today.training=[existing,...later].filter(Boolean).join(' · ');
    today.trainingDone=false;
    later.forEach(title=>{
      const text=`Later: ${title}`;
      if(!today.attention.includes(text))today.attention.push(text);
    });
  }

  rows.filter(item=>item.type==='Waiting').forEach(item=>{
    const text=`Waiting: ${item.title}`;
    if(!today.attention.includes(text))today.attention.push(text);
  });

  const appliedIds=new Set(rows.map(item=>item.id));
  today.plan=[];
  if(Array.isArray(today.planned))today.planned=today.planned.filter(item=>!appliedIds.has(item.id)&&String(item.name||item.title||'').trim());
  saveToday();
}
function minutesFromTitle(title,fallback){
  const match=String(title||'').match(/(\d+)\s*(min|mins|minute|minutes)/i);
  return match?Number(match[1]):fallback;
}
function planRows(){
  const currentPlan=Array.isArray(today.plan)?today.plan:[];
  const legacyPlan=Array.isArray(today.planned)?today.planned:[];
  return [...currentPlan,...legacyPlan].map(item=>({id:item.id,title:String(item.title||item.name||'').trim(),type:normalizePlanType(item.type)})).filter(item=>item.title);
}
function normalizePlanType(type){
  return ({action:'Right Now',running:'Running',errand:'Next Stop',later:'Later',waiting:'Waiting'}[type]||type||'Later');
}
export function toggleFocus(id,checked){const f=today.focus.find(x=>x.id===id);if(f)f.done=checked;saveToday()}
export function removeFocus(id){today.focus=today.focus.filter(f=>f.id!==id);saveToday()}
export function removeProjectFocus(projectId){today.focus=today.focus.filter(f=>f.projectId!==projectId);saveToday()}
export function makeFocusNow(id,projectById){const f=today.focus.find(x=>x.id===id);if(!f)return;today.now={title:focusAction(f,projectById),minutes:25,remaining:1500,total:1500,running:false,end:null,done:false};saveToday()}
export function addAttention(text){if(!today.attention.includes(text))today.attention.push(text);saveToday()}
export function clearAttention(){today.attention=[];saveToday()}
export function completeItem(key,clearTimer){if(key==='nowDone'){today.now.done=true;today.now.running=false;clearTimer('now')}else if(key==='trainingDone'){today.trainingDone=true}else{const p=processById(key);if(p){p.done=true;p.running=false;p.status='Done';clearTimer(p.id)}}saveToday()}
export function editNow(title,minutes){today.now={title:title.trim(),minutes,remaining:minutes*60,total:minutes*60,running:false,end:null,done:false};saveToday()}
export function addProcess(title,minutes){today.processes.push({id:uid(),title:title.trim(),status:'Idle',minutes,remaining:minutes*60,total:minutes*60,running:false,end:null,done:false});saveToday()}
export function deleteProcess(id,clearTimer){today.processes=today.processes.filter(p=>p.id!==id);clearTimer(id);saveToday()}
export function addErrand(title){today.errands.push({id:uid(),title:title.trim(),done:false});saveToday()}
export function toggleErrand(id,checked){const e=today.errands.find(x=>x.id===id);if(e)e.done=checked;saveToday()}
export function resetErrands(){today.errands.forEach(e=>e.done=false);saveToday()}
export function setTraining(text){today.training=text||'No workout loaded.';today.trainingDone=false;saveToday()}
export function buildTodayFromDump(text){
  const raw=String(text||'').trim();
  if(!raw)return;
  today.plan=dumpItems(raw).map((title,index)=>({id:uid(),title,type:typeForDumpItem(title,index)}));
  saveToday();
}
function dumpItems(text){
  return text.split(/[\n,;]+/)
    .map(item=>item.replace(/^[-*•\d.)\s]+/,'').trim())
    .filter(Boolean);
}
function typeForDumpItem(title,index=0){
  const lower=title.toLowerCase();
  if(lower.includes('right now')||lower.includes('now'))return 'Right Now';
  if(lower.includes('bread')||lower.includes('printer')||lower.includes('print')||lower.includes('dryer')||lower.includes('proof')||lower.includes('charging')||lower.includes('cure'))return 'Running';
  if(lower.includes('battery')||lower.includes('coffee')||lower.includes('dog food')||lower.includes('beans')||lower.includes('store')||lower.includes('shop')||lower.includes('grocery'))return 'Next Stop';
  if(lower.includes('wait')||lower.includes('waiting')||lower.includes('blocked'))return 'Waiting';
  if(lower.includes('run')||lower.includes('ride')||lower.includes('gym')||lower.includes('workout')||lower.includes('dinner')||lower.includes('laundry')||lower.includes('tidy')||lower.includes('clean')||lower.includes('mouse'))return index===0?'Right Now':'Later';
  return index===0?'Right Now':'Later';
}
export function completeDay(){today.dayDone=true;today.now.done=true;today.focus.forEach(f=>f.done=true);today.trainingDone=true;today.errands.forEach(e=>e.done=true);today.processes.forEach(p=>{if(!p.running)p.done=true});saveToday()}
export function dayProgress(){const items=[today.now.done,...today.focus.map(f=>f.done),today.trainingDone,...today.errands.map(e=>e.done),...today.processes.map(p=>p.done)];const done=items.filter(Boolean).length;return items.length?Math.round(done/items.length*100):0}
