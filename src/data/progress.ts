import type {Activity} from '../content/types';
import type {Observation} from './types';

export type ChallengeResult='independent'|'helped'|'refused';
export type ProgressLevel='not_started'|'in_progress'|'basic'|'all'|'perfect';
export type ActivityProgress={level:ProgressLevel;done:number;total:number;requiredDone:number;requiredTotal:number;latestByTask:Map<string,Observation>;adultIntervention:boolean;resisted:boolean;needsWorkNodeIds:string[]};

export function challengeOf(o:Observation):ChallengeResult|null {
 if(o.challenge_result)return o.challenge_result;
 if(o.first_result==='correct'&&o.help==='none')return'independent';
 if(o.after_result==='correct'&&o.help&&o.help!=='none')return'helped';
 return null;
}
export function progressFor(activity:Activity,observations:Observation[]):ActivityProgress {
 const latestByTask=new Map<string,Observation>();
 for(const o of observations.filter(o=>!o.voided&&o.task_id&&activity.tasks.some(t=>t.id===o.task_id)).sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.rev-b.rev))latestByTask.set(o.task_id!,o);
 const done=latestByTask.size, required=activity.tasks.filter(t=>!t.optional);
 const requiredDone=required.filter(t=>latestByTask.has(t.id)).length;
 const allIndependent=done===activity.tasks.length&&[...latestByTask.values()].every(o=>challengeOf(o)==='independent'&&(!o.help||o.help==='none'));
 const level:ProgressLevel=done===0?'not_started':allIndependent?'perfect':done===activity.tasks.length?'all':requiredDone===required.length?'basic':'in_progress';
 const current=[...latestByTask.values()];
 return{level,done,total:activity.tasks.length,requiredDone,requiredTotal:required.length,latestByTask,
 adultIntervention:current.some(o=>!!o.help&&o.help!=='none'&&o.help!=='unknown'),
 resisted:current.some(o=>challengeOf(o)==='refused'),
 needsWorkNodeIds:[...new Set(current.filter(o=>challengeOf(o)!=='independent').flatMap(o=>o.node_ids))]};
}
export const progressLabel:Record<ProgressLevel,string>={not_started:'未开展',in_progress:'进行中',basic:'基本完成',all:'全部完成',perfect:'完美通关'};
