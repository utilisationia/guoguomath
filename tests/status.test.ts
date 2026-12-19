import{describe,it,expect}from'vitest';import{mapColor}from'../src/data/status';import type{Assessment}from'../src/data/types';
const row=(scope:string,status:Assessment['status']):Assessment=>({id:scope,node_id:'N04',scope,status,source:'parent',flags:[],evidence_ids:[],rationale:null,advisor_date:null,content_version:'0.1',updated_at:'2026-12-18'});
describe('地图颜色',()=>{it('只按明确状态着色',()=>{expect(mapColor('N04',[])).toBe('gray');expect(mapColor('N04',[row('5以内','mastered')])).toBe('green');expect(mapColor('N04',[row('5以内','mastered'),row('8以内','in_progress')])).toBe('yellow')})});
