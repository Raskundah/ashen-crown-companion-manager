// Start a local server from the repository, then run this script with its base URL.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const ctx=await b.newContext({viewport:{width:393,height:740},isMobile:true,hasTouch:true,permissions:['clipboard-read','clipboard-write']});
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  const base=process.argv[2]||'http://127.0.0.1:8774/';
  await p.goto(base);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await p.locator('#combat-cards > summary').click();
  assert.match(await p.locator('#combat-results').textContent(),/\+66 \/ \+61 \/ \+56 \/ \+51/);
  await p.getByRole('button',{name:'Shock Trooper setup'}).click();
  await p.getByLabel('Alter Size:').selectOption('3');
  for(const label of ['Haste','Power of Luck (+10)','Rage (+4 STR)','Godslayer (+12 profane STR)','Righteous Might if no Alter Size','Leading the Charge stance','Target flanked or flat-footed (Battle Cunning)'])await p.getByLabel(label,{exact:true}).check();
  assert.match(await p.locator('#combat-results').textContent(),/\+93 \/ \+93 \/ \+88 \/ \+83 \/ \+78/);
  assert.match(await p.locator('#combat-results').textContent(),/12d6\+280/);
  await p.getByRole('button',{name:'Copy for ChatGPT'}).click();
  assert.match(await p.evaluate(()=>navigator.clipboard.readText()),/Vara Blackthorn.*[\s\S]*No dice rolled/);
  assert.equal(await p.evaluate(()=>localStorage.getItem('ashen-companions-v1')),null);
  await p.getByRole('button',{name:'Sylrissa · Volley'}).click();
  await p.getByRole('button',{name:'Hasted volley setup'}).click();
  await p.getByLabel('Target distance (ft)').fill('55');
  for(const label of ['Power of Luck (+10)','Unseen attacker (+2)','Flat-footed target (Bracers of Murder)','Target qualifies for sneak attack','Assassin’s Stance (+2d6)'])await p.getByLabel(label,{exact:true}).check();
  assert.match(await p.locator('#combat-results').textContent(),/5 physical bolts · 10 rolls/);
  assert.match(await p.locator('#combat-results').textContent(),/\+69 \/ \+69 \/ \+69 \/ \+69 \/ \+69 \/ \+69 \/ \+64 \/ \+64 \/ \+59 \/ \+59/);
  await p.locator('#campaign-link-settings > summary').click();
  const dummy='https://chatgpt.com/c/11111111-2222-3333-4444-555555555555';
  await p.getByLabel('Private ChatGPT conversation URL').fill(dummy+'?input=example');
  await p.getByRole('button',{name:'Save shortcut'}).click();
  assert.equal(await p.getByRole('link',{name:'Open campaign chat'}).getAttribute('href'),dummy);
  await ctx.setOffline(true);await p.reload();
  await p.locator('#combat-cards > summary').click();
  assert.equal(await p.getByRole('link',{name:'Open campaign chat'}).getAttribute('href'),dummy);
  assert.match(await p.locator('#combat-results').textContent(),/\+66 \/ \+61 \/ \+56 \/ \+51/);
  assert.ok(await p.evaluate(async()=> (await caches.keys()).includes('ashen-companion-shell-v19a')));
  assert.deepEqual(errors,[]);
  console.log('Mobile copy, local-only chat shortcut, both combat cards and offline reload passed.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
