import 'fake-indexeddb/auto';
import{describe,it,expect}from'vitest';
import{saveSession,appendObservation,reviseObservation,listEvidence}from'../src/data/records';
import{all}from'../src/data/db';
import type{Revision}from'../src/data/types';
describe('原始观察',()=>{it('保留未知、不同尝试和修订',async()=>{const s=await saveSession({status:'partial',activity_id:'SCREEN-01',activity_version:'0.1'});const a=await appendObservation({session_id:s.id,activity_id:'SCREEN-01',activity_version:'0.1',task_id:'SCREEN-01-T02',task_snapshot:'5只动物，先给4个盘子',node_ids:['N02','O01'],actual_range:'5只动物',first_result:'incorrect'});expect(a.help).toBeNull();expect((await listEvidence('N04'))).toHaveLength(0);const b=await appendObservation({session_id:s.id,task_id:'SCREEN-01-T02',node_ids:['N02'],first_result:'correct',help:'general_prompt'});expect(b.id).not.toBe(a.id);const changed=await reviseObservation(a.id,{after_result:'correct',help:'demonstration'});expect(changed.first_result).toBe('incorrect');expect(changed.after_result).toBe('correct');expect((await all<Revision>('revisions')).some(r=>r.entity_id===a.id&&r.before)).toBeTruthy()})});
