import {statuses,uid,loadProjects,saveProjects} from './storage.js';

let projects=loadProjects();

export function getProjects(){return projects}
export function projectById(id){return projects.find(p=>p.id===id)}
export function saveProjectState(){saveProjects(projects)}
export function setProjects(nextProjects){projects=nextProjects;saveProjectState()}
export function addOrUpdateProject(project){projects=projects.filter(x=>x.id!==project.id).concat(project);saveProjectState()}
export function moveProject(id,dir){const p=projectById(id);let i=statuses.indexOf(p.status);p.status=statuses[Math.min(statuses.length-1,Math.max(0,i+dir))];saveProjectState()}
export function deleteProject(id){projects=projects.filter(p=>p.id!==id);saveProjectState()}
export function clearProjects(){projects=[];saveProjectState()}
export function projectRank(p){return (p.status==='Doing'?0:p.status==='Ready'?1:2)*10+({High:0,Medium:1,Low:2}[p.priority]??3)}
export function seedDefaultProjects(){projects=[{id:uid(),name:'Hang hats on wall',status:'Ready',priority:'High',time:'1–1.5 hr',area:'House',next:'Lay out mounts, mark wall, install all mounts',blocker:'',notes:'Custom mounts are already built.'},{id:uid(),name:'Patio umbrella mount final ASA-CF',status:'Doing',priority:'High',time:'Revision + print',area:'CAD / printer',next:'Make minor revision, slice ASA-CF, start final print',blocker:'',notes:'Design is mostly finished; needs final material print.'},{id:uid(),name:'SpaceMouse',status:'Doing',priority:'High',time:'Open-ended',area:'Electronics',next:'Confirm board flashes and sensor/button response',blocker:'Troubleshooting',notes:'Keep on list until working.'},{id:uid(),name:'X1C exhaust',status:'Blocked',priority:'Medium',time:'30–60 min install',area:'Printer',next:'Install magnets when they arrive',blocker:'Waiting on magnets',notes:'Parts printed.'},{id:uid(),name:'Desk cable management',status:'Ready',priority:'Medium',time:'2–3 hr',area:'Desk',next:'Take before photo, unplug one zone, route power first',blocker:'',notes:'Bothersome visual clutter; avoid starting unless enough time.'},{id:uid(),name:'Printer table sliding top system',status:'Parked',priority:'Medium',time:'Explore only',area:'Shop / CAD',next:'Measure printer footprint and table depth',blocker:'Concept stage',notes:'Goal: pull printers out, organize exhaust, improve access.'},{id:uid(),name:'Laundry basket hallway hangers',status:'Parked',priority:'Low',time:'Simple design',area:'House',next:'Measure basket lip and hallway mounting space',blocker:'Concept stage',notes:'Keep simple. Do not overbuild.'}];saveProjectState()}
