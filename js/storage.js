export const statuses=['Ready','Doing','Blocked','Parked','Done'];

export const defaultToday={now:{title:'Swim',minutes:45,remaining:2700,total:2700,running:false,end:null,done:false},plan:[],focus:[],processes:[{id:'bread',title:'Bread',status:'Not started',minutes:240,remaining:14400,total:14400,running:false,end:null,done:false},{id:'x1c',title:'X1C Printer',status:'Idle',minutes:180,remaining:10800,total:10800,running:false,end:null,done:false},{id:'a1',title:'A1 Printer',status:'Idle',minutes:180,remaining:10800,total:10800,running:false,end:null,done:false},{id:'dryer',title:'Filament Dryer',status:'Idle',minutes:360,remaining:21600,total:21600,running:false,end:null,done:false}],errands:[{id:'battery',title:'Trailer battery',done:false},{id:'batteryshop',title:'Battery shop inspection',done:false},{id:'coffee',title:'Coffee beans',done:false},{id:'dogfood',title:'Dog food',done:false}],attention:[],training:'No workout loaded.',trainingDone:false,dayDone:false};

export function uid(){return crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random())}
export function cloneDefaultToday(){return structuredClone(defaultToday)}
export function loadProjects(){return JSON.parse(localStorage.getItem('projectMap.v1')||'[]')}
export function saveProjects(projects){localStorage.setItem('projectMap.v1',JSON.stringify(projects))}
export function loadToday(){const saved=JSON.parse(localStorage.getItem('projectMap.today.v2')||'null');return saved?mergeToday(saved):cloneDefaultToday()}
export function saveToday(today){localStorage.setItem('projectMap.today.v2',JSON.stringify(today))}
function mergeToday(saved){return {...cloneDefaultToday(),...saved,now:{...defaultToday.now,...(saved.now||{})},plan:saved.plan||[],focus:saved.focus||[],processes:saved.processes||structuredClone(defaultToday.processes),errands:saved.errands||structuredClone(defaultToday.errands),attention:saved.attention||[]}}
