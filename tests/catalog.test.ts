import {describe,it,expect} from 'vitest';
import raw from '../public/content/v0.1.json';
import {loadCatalog,related,activityById} from '../src/content/catalog';
describe('顾问内容',()=>{const c=loadCatalog(raw);it('保留完整稳定ID与首轮入口',()=>{expect(c.nodes).toHaveLength(94);expect(c.activities).toHaveLength(105);expect(c.activities.filter(a=>a.id.startsWith('SCREEN-'))).toHaveLength(11);expect(c.initial_plan.items[0].activity_id).toBe('SCREEN-01')});it('保留依赖和任务能力',()=>{expect(related(c,'N04').before).toEqual(['N02','N03']);expect(activityById(c,'SCREEN-01')?.tasks[1].node_ids).toEqual(['N02','O01'])});it('拒绝重复ID',()=>{expect(()=>loadCatalog({...c,nodes:[...c.nodes,c.nodes[0]]})).toThrow()})});
