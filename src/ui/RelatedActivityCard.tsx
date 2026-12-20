import type{Activity}from'../content/types';import type{Observation}from'../data/types';import{progressFor,progressLabel,challengeOf}from'../data/progress';
export default function RelatedActivityCard({activity,nodeId,records,onOpen}:{activity:Activity;nodeId:string;records:Observation[];onOpen:()=>void}){
 const p=progressFor(activity,records);
 const red=p.level==='in_progress'&&activity.tasks.some(t=>t.node_ids.includes(nodeId)&&p.latestByTask.has(t.id)&&challengeOf(p.latestByTask.get(t.id)!)!=='independent');
 return <button className="listCard" onClick={onOpen}>{red&&<span className="dot red" title="该能力相关任务尚未独立完成"/>}<span><strong>{activity.title}</strong><small>{activity.id} · v{activity.version} · {progressLabel[p.level]}</small></span><span>›</span></button>
}
