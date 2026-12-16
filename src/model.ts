import {openDB} from 'idb'
export const stages=['Spark','Evaluated','Shortlist','Prototype','Pilot','Adopted']
export const ips=['Not requested','Review requested','Under review','Invention disclosure prepared','Cleared for external demonstration','Restricted from publication']
export const categories=['AI-driven networking','Cloud infrastructure','Network observability','Distributed systems','Enterprise automation']
export const day=(offset=0,base=new Date().toISOString().slice(0,10))=>new Date(Date.parse(base)+86400000*offset).toISOString().slice(0,10)
export const now=()=>new Date().toISOString()
export type Evaluation={judge:string,impact:number,feasibility:number,novelty:number,feedback:string,recommendation:string,at:string}
export type Check={interval:number,due:string,owner:string,completed:string,outcome:string,impact:string,blockers:string,next:string,decision:string,reason:string}
export type Idea={id:number,title:string,problem:string,solution:string,benefit:string,category:string,stack:string,team:string,owner:string,cost:number,url:string,docs:string,notes:string,stage:number,reached:number,closed:boolean,ip:string,reviewer:string,due:string,entered:string,submitted:string,updated:string,next:string,scores:Evaluation[],checks:Check[],resolved:string[],defer:string}
export type Challenge={name:string,objective:string,start:string,deadline:string,demo:string,budget:number,open:boolean,judges:string[],teams:{name:string,people:string[],department:string,skills:string,registered:string}[],ideas:Idea[],budgetItems:{id:number,category:string,planned:number,actual:number,date:string,owner:string,hours:number,notes:string}[],logs:{id:number,title:string,action:string,value:string,actor:string,reason:string,at:string}[],patents:Record<string,string>[],reviews:Record<string,string>[],revisions:(Evaluation&{id:number})[]}
export type Store={version:1,revision:string,challenges:Challenge[]}
export const judges=['Judge A','Judge B','Judge C']
export function challenge():Challenge{return {name:'AI in Network Operations',objective:'Improve network reliability, observability and automation.',start:day(-79),deadline:day(-74),demo:day(-73),budget:30000,open:true,judges:[...judges],teams:[],ideas:[],budgetItems:[],logs:[],patents:[],reviews:[],revisions:[]}}
export function checkpoint(interval:number,demo:string,owner:string):Check{return {interval,due:day(interval,demo),owner,completed:'',outcome:'',impact:'',blockers:'',next:'',decision:'',reason:''}}
export function idea(id:number):Idea{return {id,title:'',problem:'',solution:'',benefit:'',category:categories[0],stack:'',team:'',owner:'',cost:0,url:'',docs:'',notes:'',stage:0,reached:0,closed:false,ip:ips[0],reviewer:'',due:'',entered:day(),submitted:now(),updated:now(),next:'Evaluate proposal',scores:[],checks:[],resolved:[],defer:''}}
const subjects=[
['Predictive link failure detection','Fiber links fail without warning','Predict failure using optical power trends and interface errors'],
['Predictive link failure detection','Fiber links fail without warning','Predict failure using optical power trends and interface errors'],
['Optical outage forecast','An abrupt drop can disconnect a circuit','Estimate fiber risk from falling light levels and port counters'],
['Wi-Fi degradation monitoring','Users experience slow wireless connections','Detect degraded access points using retry rates and signal strength'],
['Wi-Fi performance monitoring','Users experience slow wireless connections','Detect degraded access points using signal strength and retry rates'],
['Wireless quality alerts','Office radios become unreliable','Flag poor Wi-Fi health from weak signals and retransmission spikes'],
['Cloud cost anomaly detection','Unexpected cloud bills exceed forecasts','Compare hourly spending against seasonal baselines to identify unusual charges'],
['Cloud cost anomaly detection','Unexpected cloud bills exceed forecasts','Identify unusual charges by comparing hourly spending against seasonal baselines'],
['Spend spike monitor','Infrastructure invoices jump overnight','Detect abnormal cloud costs using periodic historical expense profiles'],
['Network capacity forecasting','Links saturate before expansion','Forecast traffic growth from hourly link utilization to schedule capacity upgrades'],
['Link capacity forecast','Links saturate before expansion','Forecast traffic growth from hourly link utilization to plan network capacity upgrades'],
['Bandwidth headroom planner','Busy circuits run out of room','Predict exhaustion dates using historical throughput and recommend expansion'],
['Network energy optimizer','Idle switches waste power','Schedule unused ports to sleep during low traffic windows'],
['Network energy optimizer','Idle switches waste power','Schedule unused ports to sleep during low traffic windows'],
['Switch electricity saver','Inactive interfaces draw current','Power down unused ports when demand falls overnight'],
['Packet loss attribution','Random drops interrupt calls','Correlate packet samples with queue saturation to isolate drops'],
['Configuration drift detection','Router policy diverges from templates','Compare normalized device settings against versioned manifests'],
['Database failover prediction','Replicas lag before elections','Estimate failover risk from replication delay and heartbeat gaps'],
['Alert deduplication','One fault triggers repeated pages','Group events by device and time using stable fingerprints'],
['Automated incident triage','Support queues receive misrouted tickets','Classify incident summaries into resolver groups using labeled examples'],
['Service dependency mapping','Hidden dependencies delay incident response','Construct directed service graphs from distributed trace spans'],
['DNS outage correlation','Resolution failures span multiple sites','Cluster resolver errors by upstream domain and region'],
['Network change simulator','Routing changes cause unexpected loops','Replay proposed routing tables in a topology simulator'],
['Workload scheduling','Compute nodes overload during peaks','Place jobs by available memory and network locality'],
['Root cause analysis','Outage origins are unclear','Rank likely fault sources by causal event order'],
['Distributed trace sampling','Telemetry storage grows rapidly','Retain rare slow spans with adaptive tail sampling'],
['Adaptive bandwidth allocation','Voice competes with bulk traffic','Rebalance queue weights using live jitter measurements'],
['Cloud resource scheduling','Test instances run outside office hours','Stop sandbox machines based on project calendars'],
['Wireless interference detection','Neighboring radios overlap channels','Use spectral scans to recommend less congested channels'],
['Certificate expiry alerts','Endpoints expire without notice','Inventory certificate dates and alert service owners']
]
export function seed():Store{
 const c=challenge()
 let random=42
 const rand=()=> (random=random*16807%2147483647)
 c.teams=['Atlas','Beacon','Circuit','Delta','Echo','Flux','Grid','Helix','Ion','Juniper'].map((name,k)=>({name,people:Array.from({length:k<4?3:2},(_,j)=>name+' '+(j+1)),department:categories[k%5],skills:'Python, telemetry, SQL',registered:c.start}))
 c.ideas=subjects.map(([title,problem,solution],k)=>{
 const id=k+1,stage=[6,16,19,25,28].filter(t=>id>t).length,owner=id===1?'':['Maya Chen','Alex Kim','Sam Patel','Nora Lee','Leo Park'][id%5]
 const i=idea(id)
 Object.assign(i,{title,problem,solution,stage,reached:stage,owner,team:c.teams[k%10].name,category:categories[k%5],benefit:'Reduce operational disruption. '+problem+'.',stack:'Python, SQL, OpenTelemetry',cost:500+rand()%1300,ip:id===20?ips[1]:ips[0],submitted:c.deadline+'T09:00:00Z',entered:day(id===27?-18:-5),due:day(id===27?-6:7),next:stages[stage+1]||'Measure impact',closed:id===6})
 i.scores=judges.map((judge,j)=>({judge,impact:7+rand()%3,feasibility:id===7?[5,9,7][j]:6+rand()%3,novelty:6+rand()%3,feedback:'Validate with historical network telemetry.',recommendation:stage?'Advance':'Hold',at:c.demo+'T12:00:00Z'}))
 if(stage>=3)i.checks=[30,60,90].map(n=>{const p=checkpoint(n,c.demo,owner);if(n<90&&!(n===60&&id===27))Object.assign(p,{completed:p.due,outcome:'Replay test completed',impact:'Fewer manual checks in simulation',decision:'Continue',reason:'Trial passed',next:'Review rollout'});return p})
 for(let s=0;s<=stage;s++)c.logs.unshift({id,title,action:'Stage',value:(s?stages[s-1]+' → ':'')+stages[s],actor:'Demo organizer',reason:s?'Simulated progression':'Submitted',at:day(s===0?-74:s===stage?(id===27?-18:-5):-65+s*9)+'T10:00:00Z'})
 if(i.closed)c.logs.unshift({id,title,action:'Stage',value:'Spark → Closed',actor:'Demo organizer',reason:'Duplicate',at:day(-4)+'T10:00:00Z'})
 if(stage>=3)c.budgetItems.push({id,category:'Prototype development',planned:1500,actual:id===27?1730:700+rand()%650,owner,hours:rand()%30,date:day(-12),notes:'Synthetic trial'})
 return i
 })
 c.logs.sort((a,b)=>b.at.localeCompare(a.at))
 return {version:1,revision:crypto.randomUUID(),challenges:[c]}
}
export const counts=(ideas:Idea[])=>stages.map((_,k)=>ideas.filter(i=>i.reached>=k).length)
export const weighted=(s:Evaluation)=>(4*s.impact+3*s.feasibility+3*s.novelty)/10
export const score=(i:Idea)=>i.scores.length===3?i.scores.reduce((a,b)=>a+weighted(b),0)/3:null
export const criterion=['impact','feasibility','novelty'] as const
export const spread=(i:Idea,key:typeof criterion[number])=>{const values=i.scores.map(s=>s[key]);return Math.max(...values)-Math.min(...values)}
export function log(c:Challenge,id:number,action:string,value:string,actor:string,reason:string){
 if(!actor.trim()||!reason.trim())throw Error('Enter an alias and a reason.')
 const i=c.ideas.find(i=>i.id===id),at=now()
 if(i)i.updated=at
 c.logs.unshift({id,title:i?.title||c.name,action,value,actor,reason,at})
}
export function move(c:Challenge,i:Idea,to:number,actor:string,reason:string){
 if(i.closed||!Number.isInteger(to)||to< -1||to>5||to===i.stage)throw Error('Invalid stage change.')
 log(c,i.id,'Stage',stages[i.stage]+' → '+(stages[to]||'Closed'),actor,reason)
 if(to===-1){i.closed=true;return}
 i.stage=to;i.reached=Math.max(i.reached,to);i.entered=day();i.due=day(7);i.next=stages[to+1]||'Measure impact';i.defer=''
 if(to>=3&&!i.checks.length)i.checks=[30,60,90].map(n=>checkpoint(n,c.demo,i.owner))
}
export function budget(items:Challenge['budgetItems']){
 const sum=(k:'planned'|'actual'|'hours')=>items.reduce((s,b)=>{if(!Number.isFinite(b[k])||b[k]<0)throw Error('Enter a nonnegative amount.');return s+b[k]},0)
 const planned=sum('planned'),actual=sum('actual')
 return {planned,actual,hours:sum('hours'),remaining:planned-actual,variance:actual-planned,utilization:planned?actual/planned:null}
}
export function risks(c:Challenge,i:Idea){
 if(i.closed)return []
 const list:string[]=[]
 if(!i.owner)list.push('No owner assigned')
 if(i.scores.length<3)list.push('Incomplete evaluation')
 for(const key of criterion)if(spread(i,key)>=3)list.push('Judges differ by '+spread(i,key)+' points on '+key)
 if(i.ip===ips[1])list.push('IP review requested before external demo')
 if(i.due&&i.due<day())list.push((stages[i.stage])+' milestone is overdue')
 if(i.stage<5&&i.entered<day(-14)&&i.defer<day())list.push('Stalled for over 14 days')
 if(i.checks.some(p=>!p.completed&&p.due<day()))list.push('Overdue impact review')
 if(budget(c.budgetItems.filter(b=>b.id===i.id)).variance>0)list.push('Budget overrun')
 return list.filter(x=>!i.resolved.includes(x))
}
export function evaluate(c:Challenge,i:Idea,s:Evaluation,revise:boolean){
 if(!c.judges.includes(s.judge)||criterion.some(k=>!Number.isInteger(s[k])||s[k]<1||s[k]>10))throw Error('Select an assigned judge and scores from 1 to 10.')
 const old=i.scores.find(e=>e.judge===s.judge)
 if(old&&!revise)throw Error('Already submitted. Check revision to replace the previous score.')
 if(old)c.revisions.unshift({...old,id:i.id})
 i.scores=[...i.scores.filter(e=>e.judge!==s.judge),s]
 i.resolved=i.resolved.filter(r=>!r.startsWith('Judges'))
 log(c,i.id,old?'Revised evaluation':'Evaluation','Submitted',s.judge,'Simulated judging')
}
export function register(c:Challenge,t:Challenge['teams'][number]){
 if(!t.name||!t.people.length||t.people.length>3||new Set(t.people).size!==t.people.length||c.teams.some(a=>a.name.toLowerCase()===t.name.toLowerCase()))throw Error('Use a unique team name and one to three distinct aliases.')
 c.teams.push(t)
}
export function csv(rows:object[]){
 const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))]
 const quote=(x:unknown)=>{const v=typeof x==='object'&&x!==null?JSON.stringify(x):String(x??'');return '"'+(typeof x==='string'&&/^\s*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"'}
 return [keys,...rows.map(r=>keys.map(k=>Reflect.get(r,k)))].map(row=>row.map(quote).join(',')).join('\r\n')
}
async function db(){return openDB('spark-to-patent-demo',1,{upgrade(d){d.createObjectStore('local')}})}
export async function load(){const d=await db();const tx=d.transaction('local','readwrite');let s:Store=await tx.store.get('synthetic');if(!s){s=seed();await tx.store.put(s,'synthetic')}await tx.done;return s}
export async function save(s:Store){
 const d=await db(),tx=d.transaction('local','readwrite')
 const previous:Store=await tx.store.get('synthetic')
 if(!previous||previous.revision!==s.revision)throw Error('Data changed in another tab. Reload to continue.')
 s.revision=crypto.randomUUID();await tx.store.put(s,'synthetic');await tx.done
}
export function reset(s:Store,code:string){if(code!=='RESET DEMO')throw Error('Type RESET DEMO to confirm.');return {...seed(),revision:s.revision}}
