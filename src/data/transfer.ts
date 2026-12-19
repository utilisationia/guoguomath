import type{Catalog}from'../content/types';import{all,one,put,transact,STORES}from'./db';import type{StoreName}from'./db';import type{Session,Observation,Assessment,Handoff}from'./types';import{uid,now}from'./types';
export type HandoffData={schema_version:'1.0';content_version:string;exported_at:string;timezone:string;range:{from:string|null;to:string|null};plan:Catalog['initial_plan'];initial_observation:unknown;exposure:unknown;sessions:Session[];observations:Observation[];assessments:Assessment[];unobserved:{session_id:string;task_ids:string[]}[]};
const zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone;
export async function buildHandoff(c:Catalog,range:{from?:string;to?:string}={}):Promise<{data:HandoffData;markdown:string;batch:Handoff}>{
 const sent=(await all<Handoff>('handoffs')).filter(h=>h.sent_at).sort((a,b)=>b.sent_at!.localeCompare(a.sent_at!))[0];
 const fromStamp=range.from?undefined:sent?.created_at;
 const sessions=(await all<Session>('sessions')).filter(s=>(!range.from||s.date>=range.from)&&(!range.to||s.date<=range.to)&&(!fromStamp||s.updated_at>fromStamp||s.created_at>fromStamp));
 const obsAll=await all<Observation>('observations');
 const observations=obsAll.filter(o=>!o.voided&&((sessions.some(s=>s.id===o.session_id))||(!range.from&&!range.to&&!!fromStamp&&o.updated_at>fromStamp)));
 const includedSessions=(await all<Session>('sessions')).filter(s=>sessions.some(x=>x.id===s.id)||observations.some(o=>o.session_id===s.id));
 const assessments=await all<Assessment>('assessments');const background=await one<{initial_observation:unknown;exposure:unknown}>('meta','initial-background');
 const unobserved=includedSessions.map(s=>{const a=c.activities.find(a=>a.id===s.activity_id);return{session_id:s.id,task_ids:(a?.tasks??[]).filter(t=>!obsAll.some(o=>o.session_id===s.id&&o.task_id===t.id&&!o.voided)).map(t=>t.id)}}).filter(x=>x.task_ids.length);
 const data:HandoffData={schema_version:'1.0',content_version:c.content_version,exported_at:now(),timezone:zone(),range:{from:range.from??null,to:range.to??null},plan:c.initial_plan,initial_observation:background?.initial_observation??null,exposure:background?.exposure??null,sessions:includedSessions,observations,assessments,unobserved};
 const lines=['【果果数学启蒙｜新反馈】',`导出时间：${data.exported_at}；时区：${data.timezone}`,`内容版本：${c.content_version}；计划：${c.initial_plan.id} v${c.initial_plan.version}`,`记录：${includedSessions.length} 次活动，${observations.length} 条任务观察`];
 for(const s of includedSessions){const a=c.activities.find(a=>a.id===s.activity_id);lines.push('',`活动：${a?.title??s.activity_id??'自发观察'}；${s.date}；${s.status}`);const os=observations.filter(o=>o.session_id===s.id);if(!os.length)lines.push('- 无任务证据；'+(s.end_reason??'未观察'));for(const o of os)lines.push(`- ${o.task_id??'自由观察'}｜${o.node_ids.join('/')}｜题目：${o.task_snapshot??'未记录'}｜范围：${o.actual_range??'未知'}｜首次：${o.first_result??'未知'}｜帮助：${o.help??'未知'}${o.help_detail?'（'+o.help_detail+'）':''}｜帮助后：${o.after_result??'未知'}${o.strategy?'｜策略：'+o.strategy:''}${o.note?'｜过程：'+o.note:''}`);const missing=unobserved.find(x=>x.session_id===s.id);if(missing)lines.push(`- 未观察任务：${missing.task_ids.join('、')}`)}
 lines.push('','当前能力状态：'+(assessments.length?assessments.map(a=>`${a.node_id} ${a.scope} ${a.status}（${a.source}）`).join('；'):'暂无确认状态'),'以上为原始记录；未由工作台判断数学能力。');
 const batch:Handoff={id:uid(),created_at:data.exported_at,sent_at:null,session_ids:includedSessions.map(s=>s.id),observation_ids:observations.map(o=>o.id)};
 return{data,markdown:lines.join('\n'),batch};
}
export async function confirmHandoff(batch:Handoff){await put('handoffs',{...batch,sent_at:now()})}
export async function createBackup(c:Catalog){const stores={} as Record<StoreName,unknown[]>;for(const s of STORES)stores[s]=await all(s);return{backup_version:1,created_at:now(),catalog:c,stores}}
export function previewRestore(raw:unknown){const x=raw as Awaited<ReturnType<typeof createBackup>>;if(!x||x.backup_version!==1||!x.catalog||!x.stores||!Array.isArray(x.stores.sessions)||!Array.isArray(x.stores.observations))throw Error('备份格式无效');return{sessions:x.stores.sessions.length,observations:x.stores.observations.length,assessments:(x.stores.assessments??[]).length}}
export async function applyRestore(raw:unknown){previewRestore(raw);const x=raw as Awaited<ReturnType<typeof createBackup>>;await transact([...STORES],tx=>{for(const s of STORES){const store=tx.objectStore(s);store.clear();for(const row of x.stores[s]??[])store.put(row);if(s==='catalogs')store.put({id:'current',...x.catalog})}})}
