import type{Catalog}from'../content/types';import type{Session,Observation}from'../data/types';
import{progressFor,progressLabel,challengeOf}from'../data/progress';
import{reviseObservation}from'../data/records';
export default function RecordCard({catalog,session,observations,onChange}:{catalog:Catalog;session:Session;observations:Observation[];onChange:()=>Promise<void>}){
 const activity=catalog.activities.find(a=>a.id===session.activity_id),rows=observations.filter(o=>o.session_id===session.id&&!o.voided),progress=activity?progressFor(activity,rows):null;
 const completed=progress&&['basic','all','perfect'].includes(progress.level);
 const last=[...rows].sort((a,b)=>b.created_at.localeCompare(a.created_at))[0];
 const date=last?new Date(last.created_at).toLocaleDateString('zh-CN'):session.date;
 return <article className="card"><span className="eyebrow">{completed?date+'已完成':date+' · '+(progress?progressLabel[progress.level]:'已记录')}</span><h2>{activity?.title??'自发观察'}</h2>
 {progress&&<div className="recordTags"><span>{progressLabel[progress.level]}</span>{progress.level==='perfect'&&<span>独立完成</span>}{progress.adultIntervention&&<span>成人介入</span>}{progress.resisted&&<span>抗拒尝试</span>}</div>}
 {progress&&progress.needsWorkNodeIds.length>0&&<p className="needsWork"><strong>待加强能力线索：</strong>{progress.needsWorkNodeIds.map(id=>id+' '+(catalog.nodes.find(n=>n.id===id)?.title??'')).join('、')}<small>仅依据本活动记录，需由顾问判断。</small></p>}
 {rows.map(o=><div className="record" key={o.id}><strong>{o.task_id??'自由观察'} · {o.task_snapshot??'未记录题目'}</strong><p>挑战结果：{challengeOf(o)==='independent'?'独立正确':challengeOf(o)==='helped'?'帮助成功':challengeOf(o)==='refused'?'拒绝尝试':'未分类'} · 成人帮助：{o.help??'未知'}</p>{o.note&&<p>{o.note}</p>}<button className="plain" onClick={async()=>{const n=prompt('补充或修改备注（旧版保留）',o.note??'');if(n!==null){await reviseObservation(o.id,{note:n});await onChange()}}}>补充备注</button><button className="plain danger" onClick={async()=>{if(confirm('撤销这条观察？历史仍保留。')){await reviseObservation(o.id,{voided:true});await onChange()}}}>撤销</button></div>)}
 {rows.length===0&&<p>无任务证据；{session.end_reason??'未记录原因'}</p>}</article>
}
