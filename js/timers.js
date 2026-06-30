export function formatSeconds(total){total=Math.max(0,Math.floor(total));const h=Math.floor(total/3600),m=Math.floor((total%3600)/60),s=total%60;if(h>0)return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`}
export function pctFor(obj){const total=obj.total||obj.minutes*60||1;const done=Math.max(0,total-(obj.remaining||0));return obj.done?100:Math.min(100,Math.round(done/total*100))}

export function createTimerController({getTimerObj,getProcessIds,saveToday,renderToday,addAttention}){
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
