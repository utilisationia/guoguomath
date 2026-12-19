import{all,put}from'./db';
import{uid,now}from'./types';
import type{Assessment}from'./types';
export async function setManualStatus(node_id:string,scope:string,status:Assessment['status'],rationale:string|null=null){const a:Assessment={id:uid(),node_id,scope,status,source:'parent',flags:[],evidence_ids:[],rationale,advisor_date:null,content_version:'0.1',updated_at:now()};await put('assessments',a);return a}
export function mapColor(nodeId:string,assessments:Assessment[]):'gray'|'yellow'|'green'{const rows=assessments.filter(a=>a.node_id===nodeId).sort((a,b)=>b.updated_at.localeCompare(a.updated_at));if(!rows.length)return'gray';const byScope=new Map<string,Assessment>();for(const a of rows)if(!byScope.has(a.scope))byScope.set(a.scope,a);const statuses=[...byScope.values()].map(a=>a.status);if(statuses.every(s=>s==='mastered'))return'green';if(statuses.every(s=>s==='U'))return'gray';return'yellow'}
export const getAssessments=()=>all<Assessment>('assessments');
