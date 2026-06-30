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
  if(firstNow)today.now={title:firstNow.title,minutes:25,remaining:1500,total:1500,running:false,end:null,done:false};
  rows.filter(item=>item.type==='Running').forEach(item=>{if(!today.processes.some(p=>p.title.toLowerCase()===item.title.toLowerCase()))today.processes.push({id:uid(),title:item.title,status:'Idle',minutes:60,remaining:3600,total:3600,running:false,end:null,done:false})});
  rows.filter(item=>item.type==='Next Stop').forEach(item=>{if(!today.errands.some(e=>e.title.toLowerCase()===item.title.toLowerCase()))today.errands.push({id:uid(),title:item.title,done:false})});
  const later=rows.filter(item=>item.type==='Later').map(item=>item.title);
  if(later.length){today.training=later.join(' · ');today.trainingDone=false}
  rows.filter(item=>item.type==='Waiting').forEach(item=>{if(!today.attention.includes(item.title))today.attention.push(item.title)});
  today.plan=today.plan.filter(item=>!item.title.trim());
  if(Array.isArray(today.planned))today.planned=today.planned.filter(item=>!String(item.name||item.title||'').trim());
  saveToday();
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
export function buildTodayFromDump(text){const dump=text.toLowerCase();if(!dump.trim())return;if(dump.includes('swim')){today.now={title:'Swim',minutes:45,remaining:2700,total:2700,running:false,end:null,done:false}}if(dump.includes('bread')&&!today.processes.some(p=>p.title.toLowerCase().includes('bread'))){today.processes.unshift({id:'bread-'+uid(),title:'Bread',status:'Not started',minutes:240,remaining:14400,total:14400,running:false,end:null,done:false})}['battery','coffee','dog food','beans'].forEach(word=>{if(dump.includes(word)){const title=word==='beans'?'Coffee beans':word==='battery'?'Trailer battery':word;if(!today.errands.some(e=>e.title.toLowerCase()===title))today.errands.push({id:uid(),title,done:false})}});if(dump.includes('run'))today.training='Run later';if(dump.includes('ride'))today.training='Ride later';buildPlanFromDump(text);saveToday()}
function buildPlanFromDump(text){
  dumpItems(text).forEach(title=>{
    if(today.plan.some(item=>item.title.toLowerCase()===title.toLowerCase()))return;
    today.plan.push({id:uid(),title,type:typeForDumpItem(title)});
  });
}
function dumpItems(text){
  return text.split(/[\n,;]+/)
    .map(item=>item.replace(/^[-*•\d.)\s]+/,'').trim())
    .filter(Boolean);
}
function typeForDumpItem(title){
  const lower=title.toLowerCase();
  if(lower.includes('swim'))return 'Right Now';
  if(lower.includes('bread')||lower.includes('printer')||lower.includes('dryer'))return 'Running';
  if(lower.includes('battery')||lower.includes('coffee')||lower.includes('dog food')||lower.includes('beans'))return 'Next Stop';
  if(lower.includes('wait')||lower.includes('blocked'))return 'Waiting';
  return 'Later';
}
export function completeDay(){today.dayDone=true;today.now.done=true;today.focus.forEach(f=>f.done=true);today.trainingDone=true;today.errands.forEach(e=>e.done=true);today.processes.forEach(p=>{if(!p.running)p.done=true});saveToday()}
export function dayProgress(){const items=[today.now.done,...today.focus.map(f=>f.done),today.trainingDone,...today.errands.map(e=>e.done),...today.processes.map(p=>p.done)];const done=items.filter(Boolean).length;return items.length?Math.round(done/items.length*100):0}
