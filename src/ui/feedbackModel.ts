import type{Catalog}from'../content/types';
import{activityById,nodeById}from'../content/catalog';
export type FeedbackSource={source:'activity'|'ability'|'material';activityId?:string;taskId?:string;nodeId?:string;material?:string};
export function createFeedbackDraft(input:FeedbackSource,c:Catalog){const a=input.activityId?activityById(c,input.activityId):undefined;const t=a?.tasks.find(t=>t.id===input.taskId);return {source:input.source,activityId:a?.id??'',activityVersion:a?.version??'',taskId:t?.id??'',taskSnapshot:t?.prompt??'',nodeIds:t?.node_ids??(input.nodeId?[input.nodeId]:[]),material:input.material??'',observe:t?.observe??(input.nodeId?nodeById(c,input.nodeId)?.goal??'':'')}}
