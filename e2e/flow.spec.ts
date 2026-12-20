import{test,expect}from'@playwright/test';

async function saveTask(page:import('@playwright/test').Page,index:number,result:'独立正确'|'帮助成功'|'拒绝尝试',help?:'澄清规则'|'提示'|'示范'|'代做'){
 const task=page.locator('.taskCard').nth(index);
 await task.getByRole('button',{name:result}).click();
 if(help)await task.getByRole('button',{name:help,exact:true}).click();
 await task.getByRole('button',{name:'保存这项反馈'}).click();
 await expect(task.getByText('已保存', {exact:false})).toBeVisible();
}

test('手机活动内快速记录、能力线索、离线重开和三档完成状态',async({page,context})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'当前活动'})).toBeVisible();
 await page.locator('.currentFeature').click();
 await expect(page.getByRole('button',{name:'← 返回主页'})).toBeVisible();
 await expect(page.locator('.taskCard')).toHaveCount(7);
 await saveTask(page,0,'拒绝尝试');
 await expect(page.locator('.activityStatus')).toContainText('进行中');
 await page.getByRole('button',{name:'N01',exact:true}).first().click();
 await expect(page.getByRole('heading',{name:'一与许多'})).toBeVisible();
 await expect(page.locator('.listCard .dot.red')).toHaveCount(1);
 await page.getByRole('button',{name:'动物餐厅',exact:false}).last().click();
 for(let i=1;i<4;i++)await saveTask(page,i,'独立正确');
 await expect(page.locator('.activityStatus')).toContainText('基本完成');
 await saveTask(page,4,'帮助成功','提示');
 await saveTask(page,5,'独立正确');
 await saveTask(page,6,'独立正确');
 await expect(page.locator('.activityStatus')).toContainText('全部完成');
 await page.locator('.bottomNav').getByRole('button',{name:'记录'}).click();
 const card=page.locator('.page > .card').filter({has:page.getByRole('heading',{name:'动物餐厅'})});
 await expect(card).toContainText('成人介入');
 await expect(card).toContainText('抗拒尝试');
 await expect(card).toContainText('N01 一与许多');
 await expect(card).toContainText('O02 数量多少比较');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise<void>(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true}))});
 await context.setOffline(true);
 await page.reload();
 await expect(page.getByRole('heading',{name:'当前活动'})).toBeVisible();
 await page.locator('.bottomNav').getByRole('button',{name:'记录'}).click();
 await expect(page.getByRole('heading',{name:'动物餐厅'})).toBeVisible();
 await expect(page.locator('body')).toHaveJSProperty('scrollWidth',428);
});

test('完美通关不会自动点亮能力，数据清空需两次确认',async({page})=>{
 await page.goto('/');await page.locator('.currentFeature').click();
 for(let i=0;i<7;i++)await saveTask(page,i,'独立正确');
 await expect(page.locator('.activityStatus')).toContainText('完美通关');
 await page.locator('.bottomNav').getByRole('button',{name:'记录'}).click();
 await expect(page.getByText('独立完成')).toBeVisible();
 await page.locator('.bottomNav').getByRole('button',{name:'能力'}).click();
 await page.getByRole('button',{name:/N01 一与许多/}).click();
 await expect(page.locator('.titleRow .dot')).not.toHaveClass(/green/);
 await page.getByRole('button',{name:'打开菜单'}).click();
 let dialogs=0;
 page.on('dialog',async d=>{dialogs++;await d.accept()});
 await page.getByRole('button',{name:'数据清空 →'}).click();
 await expect.poll(()=>dialogs).toBe(2);
 await expect(page.getByRole('heading',{name:'当前活动'})).toBeVisible();
 await page.locator('.bottomNav').getByRole('button',{name:'记录'}).click();
 await expect(page.getByText('暂无实际活动记录')).toBeVisible();
});
