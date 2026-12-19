import type {Catalog,Node,Activity} from './types';
export function loadCatalog(raw:unknown):Catalog {
 const c=raw as Catalog;
 if(!c || !Array.isArray(c.nodes)||!Array.isArray(c.activities)||!c.initial_plan) throw Error('内容格式无效');
 const ids=new Set<string>(); for(const n of c.nodes){if(ids.has(n.id))throw Error('重复能力ID '+n.id);ids.add(n.id)}
 const aids=new Set<string>();for(const a of c.activities){if(aids.has(a.id))throw Error('重复活动ID '+a.id);aids.add(a.id);for(const id of a.node_ids)if(!ids.has(id))throw Error('未知能力 '+id);const tids=new Set<string>();for(const t of a.tasks){if(tids.has(t.id))throw Error('重复任务ID '+t.id);tids.add(t.id);for(const id of t.node_ids)if(!ids.has(id))throw Error('未知能力 '+id)}}
 for(const n of c.nodes)for(const id of n.prerequisites)if(!ids.has(id))throw Error('未知前置能力 '+id);
 for(const p of c.initial_plan.items)if(!aids.has(p.activity_id))throw Error('未知计划活动 '+p.activity_id);
 return c;
}
export const nodeById=(c:Catalog,id:string):Node|undefined=>c.nodes.find(n=>n.id===id);
export const activityById=(c:Catalog,id:string):Activity|undefined=>c.activities.find(a=>a.id===id);
export function related(c:Catalog,id:string){return {before:nodeById(c,id)?.prerequisites??[],after:c.nodes.filter(n=>n.prerequisites.includes(id)).map(n=>n.id)}}
