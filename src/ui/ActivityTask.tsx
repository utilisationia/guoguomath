import{useState}from'react';
import type{Activity,Task}from'../content/types';
import type{Session,Observation,Help}from'../data/types';
import type{ChallengeResult}from'../data/progress';
import{challengeOf}from'../data/progress';
import{saveSession,appendObservation}from'../data/records';
import{today}from'../data/types';
const choices:[string,ChallengeResult][]=[['独立正确','independent'],['帮助成功','helped'],['拒绝尝试','refused']];
const helps:[string,Help][]=[['澄清规则','clarification'],['提示','general_prompt'],['示范','demonstration'],['代做','partial_do']];
const label:Record<ChallengeResult,string>={independent:'独立正确',helped:'帮助成功',refused:'拒绝尝试'};
const helpLabel:Record<string,string>={clarification:'澄清规则',general_prompt:'提示',demonstration:'示范',partial_do:'代做',full_do:'代做',none:'无'};
export default function ActivityTask({activity,task,index,session,records,onSaved,onNode}:{activity:Activity;task:Task;index:number;session?:Session;records:Observation[];onSaved:()=>Promise<void>;onNode:(id:string)=>void}){
 const[result,setResult]=useState<ChallengeResult|null>(null),[help,setHelp]=useState<Help>(null),[note,setNote]=useState(''),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const latest=records.filter(o=>!o.voided&&o.task_id===task.id).sort((a,b)=>b.created_at.localeCompare(a.created_at))[0];
 async function save(){if(!result)return setError('先选择一项挑战结果');setSaving(true);setError('');try{
  const s=session??await saveSession({date:today(),status:'partial',activity_id:activity.id,activity_version:activity.version});
  const mapped=result==='independent'?{first_result:'correct' as const,after_result:null,help:'none' as const}:result==='helped'?{first_result:null,after_result:'correct' as const,help:help??'unknown' as const}:{first_result:'not_attempted' as const,after_result:null,help:null};
  await appendObservation({session_id:s.id,activity_id:activity.id,activity_version:activity.version,task_id:task.id,task_snapshot:task.prompt,node_ids:task.node_ids,challenge_result:result,...mapped,note:note.trim()||null});
  await onSaved();setResult(null);setHelp(null);setNote('');
 }catch(e){setError('保存失败：'+String(e))}finally{setSaving(false)}}
 return <article className="taskCard"><span className="eyebrow">{String(index+1).padStart(2,'0')} · {task.id}{task.optional?' · 可选':''}</span><p className="prompt">{task.prompt}</p><p className="muted">观察：{task.observe}</p><div className="chips">{task.node_ids.map(id=><button className="chip link" key={id} onClick={()=>onNode(id)}>{id}</button>)}</div>
 <div className="quickField">挑战结果</div><div className="choices quickChoices">{choices.map(([text,value])=><button key={value} className={result===value?'selected':''} onClick={()=>{setResult(value);if(value!=='helped')setHelp(null)}}>{text}</button>)}</div>
 <div className="quickField">成人帮助 <small>可留空</small></div><div className="choices quickChoices">{helps.map(([text,value])=><button key={value} disabled={result==='refused'} className={help===value?'selected':''} onClick={()=>{setHelp(help===value?null:value);setResult('helped')}}>{text}</button>)}</div>
 <label className="compactLabel">补充观察（可留空）<textarea rows={2} value={note} onChange={e=>setNote(e.target.value)} placeholder="孩子的原话、动作或实际题目变化"/></label>
 {error&&<p className="error" role="alert">{error}</p>}<button className="smallPrimary" disabled={saving} onClick={save}>{saving?'保存中…':'保存这项反馈'}</button>
 {latest&&<div className="savedFeedback"><strong>已保存 · {(challengeOf(latest)?label[challengeOf(latest)!]:'已有记录')}</strong>{latest.help&&latest.help!=='none'&&latest.help!=='unknown'&&<span> · {helpLabel[latest.help]??latest.help}</span>}{latest.note&&<p>{latest.note}</p>}{records.filter(o=>!o.voided&&o.task_id===task.id).length>1&&<small>已记录多次尝试，历史均保留</small>}</div>}
 </article>
}
