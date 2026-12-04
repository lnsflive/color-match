import {test,expect} from '@playwright/test';
async function setup(page){
 await page.clock.install({time:new Date('2026-12-04T00:00:00Z')});
 await page.addInitScript(()=>{Math.random=()=>0;});
 await page.goto('/');await page.clock.pauseAt(new Date('2026-12-04T01:00:00Z'));await page.getByRole('button',{name:'Sound on',exact:true}).click();
}
async function nextColor(page,predicate){
 for(let index=0;index<30;index++){
  if(await predicate(await page.locator('#current-color').textContent()))return;
  await page.clock.runFor(100);
 }
 throw new Error('Expected color did not arrive');
}
test('a complete nine-sector round wins, stops and restarts cleanly',async({page})=>{
 await setup(page);await page.getByRole('button',{name:'Start game',exact:true}).click();
 await page.getByRole('button',{name:'Lock this color',exact:true}).last().click();
 const target=await page.locator('#target-color').textContent();
 for(let count=1;count<9;count++){
  await nextColor(page,color=>color===target);
  await page.getByRole('button',{name:`Match ${target}`,exact:true}).last().click();
  await expect(page.locator('#progress')).toHaveText(`${count+1} / 9`);
 }
 await expect(page.locator('body')).toHaveAttribute('data-phase','won');
 await expect(page.getByRole('heading',{name:'Perfect match.'})).toBeVisible();
 await page.clock.runFor(60000);await expect(page.locator('#progress')).toHaveText('9 / 9');
 await page.getByRole('button',{name:'Play again',exact:true}).click();
 await expect(page.locator('#progress')).toHaveText('0 / 9');await expect(page.locator('body')).toHaveAttribute('data-phase','playing');
});
test('a wrong color ends the run',async({page})=>{
 await setup(page);await page.getByRole('button',{name:'Start game',exact:true}).click();
 await page.getByRole('button',{name:'Lock this color',exact:true}).last().click();
 const target=await page.locator('#target-color').textContent();
 await nextColor(page,color=>color!==target&&!color.includes('Waiting'));
 await page.getByRole('button',{name:`Match ${target}`,exact:true}).last().click();
 await expect(page.locator('body')).toHaveAttribute('data-phase','lost');await expect(page.locator('#progress')).toHaveText('1 / 9');
});
test('keyboard activation is single-shot and reduced motion removes wheel transitions',async({page})=>{
 await setup(page);await page.emulateMedia({reducedMotion:'reduce'});
 await page.locator('body').click({position:{x:1,y:1}});await page.keyboard.press('Space');
 await expect(page.locator('body')).toHaveAttribute('data-phase','playing');await page.keyboard.press('Space');
 await expect(page.locator('#progress')).toHaveText('1 / 9');
 await page.keyboard.press('p');await expect(page.locator('body')).toHaveAttribute('data-phase','playing');
 await expect(page.getByRole('button',{name:/pause|resume/i})).toHaveCount(0);
 expect(await page.locator('#sectors').evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');
});
for(const key of ['Enter','Space']){
 for(const control of ['action','wheel','restart','sound']){
  test(`holding ${key} activates the focused ${control} button only once`,async({page})=>{
   await setup(page);
   if(['wheel','restart'].includes(control))await page.locator('#action').click();
   const button=page.locator(`#${control}`);
   await button.evaluate(el=>{window.activationCount=0;el.addEventListener('click',()=>window.activationCount++);});
   await button.focus();
   await page.keyboard.down(key);await page.keyboard.down(key);await page.keyboard.down(key);await page.keyboard.up(key);
   expect(await page.evaluate(()=>window.activationCount)).toBe(1);
   await expect(page.locator('body')).toHaveAttribute('data-phase',control==='sound'?'idle':'playing');
   await expect(page.locator('#progress')).toHaveText(control==='wheel'?'1 / 9':'0 / 9');
  });
 }
}
test('a successful match preserves the pending color deadline',async({page})=>{
 await setup(page);await page.locator('#action').click();
 await page.clock.runFor(900);await page.locator('#action').click();
 await expect(page.locator('#progress')).toHaveText('1 / 9');
 await page.clock.runFor(99);await expect(page.locator('#current-color')).toHaveText('Waiting for next color');
 await page.clock.runFor(1);await expect(page.locator('#current-color')).not.toHaveText('Waiting for next color');
 await expect(page.locator('body')).toHaveAttribute('data-phase','playing');
});
test('phone gameplay fits the action and color labels without horizontal overflow or external requests',async({page})=>{
 const external=[];page.on('request',request=>{if(!request.url().startsWith('http://127.0.0.1:3191'))external.push(request.url());});
 await page.setViewportSize({width:390,height:844});await setup(page);
 await page.getByRole('button',{name:'Start game',exact:true}).click();
 await expect(page.locator('#wheel')).toBeInViewport();await expect(page.locator('#action')).toBeInViewport();await expect(page.locator('#target-color')).toBeInViewport();await expect(page.locator('#current-color')).toBeInViewport();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);expect(external).toEqual([]);
 expect(await page.locator('img,canvas,iframe').count()).toBe(0);expect(await page.evaluate(()=>localStorage.length)).toBe(0);
});

test('hiding a live round ends it and returning cannot resume a frozen color',async({page})=>{
 await setup(page);await page.locator('#action').click();await page.locator('#wheel').click();
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(page.locator('body')).toHaveAttribute('data-phase','interrupted');await expect(page.locator('#result-title')).toHaveText('Round interrupted.');
 await page.clock.runFor(60000);await expect(page.locator('#progress')).toHaveText('1 / 9');
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(page.locator('body')).toHaveAttribute('data-phase','interrupted');await expect(page.locator('#wheel')).toBeDisabled();
 await page.locator('#action').click();await expect(page.locator('body')).toHaveAttribute('data-phase','playing');await expect(page.locator('#progress')).toHaveText('0 / 9');await expect(page.locator('#target-color')).toHaveText('Pick on first tap');
});
test('visibility changes do not disturb idle or completed rounds',async({page})=>{
 await setup(page);
 await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
 await expect(page.locator('body')).toHaveAttribute('data-phase','idle');
 await page.locator('#action').click();await page.locator('#wheel').click();await page.locator('#wheel').click();await expect(page.locator('body')).toHaveAttribute('data-phase','lost');
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await expect(page.locator('body')).toHaveAttribute('data-phase','lost');
});
