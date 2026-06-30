import {uid} from './storage.js';
import * as projects from './projects.js';
import * as today from './today.js';
import {suggestedProject,attentionItems} from './planner.js';
import * as ui from './ui.js';

function createTimerController({getTimerObj,getProcessIds,saveToday,renderToday,addAttention}){
  let timerIntervals={};
  function clearTimer(id){clearInterval(timerIntervals[id])}
  function clearAllTimers(){Object.values(timerIntervals).forEach(clearInterval);timerIntervals={}}
  function startTimer(id){const obj=getTimerObj(id);if(!obj)return;clearTimer(id);if(!obj.remaining||obj.remaining<=0)obj.remaining=obj.total||obj.minutes*60;obj.total=obj.total||obj.minutes*60;obj.end=Date.now()+obj.remaining*1000;obj.running=true;if(id!=='now')obj.status='Running';saveToday();renderToday();timerIntervals[id]=setInterval(()=>tickTimer(id),1000)}
  function pauseTimer(id){const obj=getTimerObj(id);if(!obj)return;clearTimer(id);if(obj.end)obj.remaining=Math.max(0,Math.round((obj.end-Date.now())/1000));obj.running=false;if(id!=='now'&&!obj.done)obj.status='Paused';saveToday();renderToday()}
  function resetTimer(id){const obj=getTimerObj(id);if(!obj)return;clearTimer(id);obj.running=false;obj.done=false;obj.total=(obj.minutes||45)*60;obj.remaining=obj.total;obj.end=null;if(id!=='now')obj.status=id==='bread'?'Not started':'Idle';saveToday();renderToday()}
  function tickTimer(id){const obj=getTimerObj(id);if(!obj||!obj.running)return;obj.remaining=Math.max(0,Math.round((obj.end-Date.now())/1000));if(obj.remaining<=0){clearTimer(id);obj.running=false;if(id!=='now')obj.status='Attention required';addAttention(`${obj.title} finished`)}saveToday();renderToday(false)}
  function restoreRunningTimers(){['now',...getProcessIds()].forEach(id=>{const obj=getTimerObj(id);if(obj&&obj.running){tickTimer(id);timerIntervals[id]=setInterval(()=>tickTimer(id),1000)}})}
  return {startTimer,pauseTimer,resetTimer,clearTimer,clearAllTimers,restoreRunningTimers};
}

const timers=createTimerController({
  getTimerObj:today.getTimerObj,
  getProcessIds:()=>today.getToday().processes.map(p=>p.id),
  saveToday:today.saveToday,
  renderToday,
  addAttention:today.addAttention
});

function render(){ui.renderProjects(projects.getProjects(),today.getToday())}
function renderToday(){ui.renderToday({today:today.getToday(),attention:attentionItems(projects.getProjects(),today.getToday()),dayProgress:today.dayProgress(),focusTitle:item=>today.focusTitle(item,projects.projectById),focusAction:item=>today.focusAction(item,projects.projectById)})}
function renderAll(){render();renderToday()}

function seedDefaults(){projects.seedDefaultProjects();renderAll()}
function clearForm(){ui.clearForm()}
function edit(id){const p=projects.projectById(id);['id','name','status','priority','time','area','next','blocker','notes'].forEach(k=>document.getElementById(k).value=p[k]||'');window.scrollTo({top:0,behavior:'smooth'})}
function move(id,dir){projects.moveProject(id,dir);renderAll()}
function del(id){projects.deleteProject(id);today.removeProjectFocus(id);renderAll()}
function resetAll(){if(confirm('Delete all projects from this browser?')){projects.clearProjects();renderAll()}}
function addProjectToToday(id){today.addProjectToToday(projects.projectById(id));renderAll()}
function addSuggestedFocus(){const p=suggestedProject(projects.getProjects(),today.getToday(),projects.projectRank);if(!p){alert('No Ready or Doing projects to suggest.');return}today.addProjectToToday(p);renderAll()}
function addPlanItem(){today.addPlanItem();renderToday()}
function updatePlanItem(id,field,value){today.updatePlanItem(id,field,value)}
function cyclePlanItemType(id){today.cyclePlanItemType(id);renderToday()}
function movePlanItem(id,dir){today.movePlanItem(id,dir);renderToday()}
function deletePlanItem(id){today.deletePlanItem(id);renderToday()}
function applyPlanToToday(){today.applyPlanToToday();renderAll()}
function toggleFocus(id,checked){today.toggleFocus(id,checked);renderToday()}
function removeFocus(id){today.removeFocus(id);renderAll()}
function makeFocusNow(id){today.makeFocusNow(id,projects.projectById);renderToday()}
function clearAttention(){today.clearAttention();renderToday()}
function completeItem(key){today.completeItem(key,timers.clearTimer);renderToday()}
function editNow(){const title=prompt('Right Now task name',today.getToday().now.title);if(!title)return;const minutes=Number(prompt('Minutes',Math.round((today.getToday().now.total||2700)/60))||45);today.editNow(title,minutes);renderToday()}
function addProcessPrompt(){const title=prompt('Running item name, example Resin Cure');if(!title)return;const minutes=Number(prompt('Minutes',60)||60);today.addProcess(title,minutes);renderToday()}
function deleteProcess(id){today.deleteProcess(id,timers.clearTimer);renderToday()}
function addErrandPrompt(){const title=prompt('Errand / stop name');if(!title)return;today.addErrand(title);renderToday()}
function toggleErrand(id,checked){today.toggleErrand(id,checked);renderToday()}
function resetErrands(){today.resetErrands();renderToday()}
function setTrainingPrompt(){const txt=prompt('TrainingPeaks placeholder',today.getToday().training||'');today.setTraining(txt);renderToday()}
function buildTodayFromDump(){today.buildTodayFromDump(document.getElementById('brainDump').value);renderToday()}
function resetTodayOnly(){if(!confirm('Reset today dashboard?'))return;timers.clearAllTimers();today.resetToday();renderAll()}
function completeDay(){today.completeDay();renderToday()}
function exportData(){const blob=new Blob([JSON.stringify({projects:projects.getProjects(),today:today.getToday()},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='project-map-backup.json';a.click()}

let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;document.getElementById('installBtn').style.display='block'});
async function installApp(){if(!installPrompt){alert('On iPhone: open in Safari, tap Share, then Add to Home Screen.');return}installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;document.getElementById('installBtn').style.display='none'}

document.getElementById('form').onsubmit=e=>{e.preventDefault();const id=document.getElementById('id').value||uid();const project={id,name:document.getElementById('name').value.trim(),status:document.getElementById('status').value,priority:document.getElementById('priority').value,time:document.getElementById('time').value.trim(),area:document.getElementById('area').value.trim(),next:document.getElementById('next').value.trim(),blocker:document.getElementById('blocker').value.trim(),notes:document.getElementById('notes').value.trim()};projects.addOrUpdateProject(project);clearForm();renderAll()};

function exposeInlineHandlers(){
  Object.assign(globalThis,{
    installApp,
    exportData,
    showTab:ui.showTab,
    render,
    seedDefaults,
    resetAll,
    clearForm,
    editNow,
    startTimer:timers.startTimer,
    pauseTimer:timers.pauseTimer,
    resetTimer:timers.resetTimer,
    completeItem,
    buildTodayFromDump,
    addPlanItem,
    applyPlanToToday,
    addSuggestedFocus,
    addProcessPrompt,
    clearAttention,
    addErrandPrompt,
    resetErrands,
    setTrainingPrompt,
    resetTodayOnly,
    completeDay,
    edit,
    move,
    del,
    addProjectToToday,
    updatePlanItem,
    cyclePlanItemType,
    movePlanItem,
    deletePlanItem,
    toggleFocus,
    removeFocus,
    makeFocusNow,
    deleteProcess,
    toggleErrand
  });
}

exposeInlineHandlers();
if(!projects.getProjects().length) seedDefaults(); else render();
ui.showTab('today');
renderToday();
timers.restoreRunningTimers();
setInterval(ui.formatTime,15000);
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}))}
