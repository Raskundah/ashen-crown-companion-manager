const assert=require('node:assert/strict');
const test=require('node:test');
const {vara,syl,packet,campaignLink}=require('../combat-cards');
test('reproduces corrected Round 2 pounce without rolling',()=>{
 const r=vara({charge:true,pa:20,heedless:true,haste:true,luck:true,rage:true,godslayer:true,size:3,might:true,leading:true,cunning:true});
 assert.deepEqual(r.rolls,[93,93,88,83,78]);
 assert.deepEqual(r.confirm,[96,96,91,86,81]);
 assert.equal(r.chargeAC,-22);
 assert.equal(r.acTotal,-27); // −22 charge/Power Attack, −4 size, −2 rage, +1 Haste
 assert.equal(r.dmg,'12d6+280'); assert.equal(r.crit,'18d6+420');
 assert.equal(vara({charge:true,pa:20,heedless:false}).rolls[0],46);
 assert.equal(vara({charge:false,pa:20,heedless:true}).rolls[0],44);
 assert.equal(vara({charge:true,pa:4,heedless:true}).rolls[0],62);
 assert.match(packet(r),/wait for my rolls/);
});
test('weapon extra dice are not multiplied and size buffs cannot double count',()=>{
 const o={charge:true,bane:'dragon',size:1};
 assert.equal(vara({...o,might:true}).dmg,vara(o).dmg);
 assert.match(vara(o).crit,/ \+ 4d6 Banestrike/);
 assert.deepEqual(vara({supremacy:5}).rolls,[64,59,54,49]);
});
test('splitting volley uses paired projectiles, flat-footed status and 60-foot limit',()=>{
 const o={haste:true,rapid:true,luck:true,unseen:true,flat:true,assassin:true,sneak:true};
 const r=syl({...o,feet:55});
 assert.deepEqual(r.shots,[69,69,69,64,59]);
 assert.deepEqual(r.rolls,[69,69,69,69,69,69,64,64,59,59]);
 assert.equal(r.dmg,'1d8+21 + 18d6 sneak attack (campaign pool; not multiplied)');
 assert.match(syl({...o,feet:60}).dmg,/18d6/);
 assert.doesNotMatch(syl({...o,feet:61}).dmg,/18d6/);
 assert.doesNotMatch(syl({...o,feet:''}).dmg,/18d6/);
 assert.match(syl({...o,feet:55,assassin:false}).dmg,/16d6/);
 assert.equal(syl({}).rolls.length,6);
});
test('campaign URL is canonical and never carries private packet content',()=>{
 const canonical='https://chatgpt.com/c/11111111-2222-3333-4444-555555555555';
 assert.equal(campaignLink(canonical+'?input=private#data'),canonical);
 assert.equal(campaignLink(canonical.replace('/c/','/share/')),'');
 assert.equal(campaignLink(canonical.replace('chatgpt.com','chatgpt.com.bad.example')),'');
 assert.equal(campaignLink(canonical.replace('https:','http:')),'');
});
