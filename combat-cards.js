/* Read-only attack reference for the L29/rank-10 campaign checkpoint.
   Never rolls dice, consumes a resource, modifies a sheet or sends a chat. */
(function(root){
'use strict';
const baseline={
 vara:{name:'Vara Blackthorn',weapon:'Dominion’s End',attack:64,flat:47,str:35,iteratives:[0,-5,-10,-15],threat:'17–20/×2'},
 syl:{name:'Sylrissa Vhaen',weapon:'Last Whisper',attack:56,flat:19,iteratives:[0,-5,-10],threat:'19–20/×2'}
};
const signed=n=>(n>=0?'+':'−')+Math.abs(n);
const sum=rows=>rows.reduce((n,[,v])=>n+v,0);
const strengthMod=n=>Math.floor((n-10)/2);
const bounded=(n,hi)=>Math.max(0,Math.min(hi,Math.trunc(Number(n)||0)));
const clampSize=n=>bounded(n,4);
const neutral=kind=>kind==='vara'?{charge:true,size:0,pa:0,heedless:false}:{feet:30};
function vara(o={}){
 const b=baseline.vara,charge=!!o.charge,pa=bounded(o.pa,20),shift=charge&&pa>=5&&!!o.heedless;
 const size=clampSize(o.size),rm=!!o.might&&size===0;
 const category=rm?1:size,names=['Medium','Large','Huge','Gargantuan','Colossal'];
 const str=b.str+(o.rage?4:0)+(o.godslayer?12:0)+(rm?4:size*8);
 const strBonus=strengthMod(str)-strengthMod(b.str);
 const strDamage=Math.floor(strengthMod(str)*1.5)-Math.floor(strengthMod(b.str)*1.5);
 const sizeAttack=[0,-1,-2,-4,-8][category];
 const attack=[['Rank-10 equipped weapon',b.attack],['Strength above equipped baseline',strBonus],['Size',sizeAttack],['Power of Luck (luck)',o.luck?10:0],['Charge',charge?2:0],['Haste',o.haste?1:0],['Unseen attacker',o.unseen?2:0],['Power Attack'+(shift?' (shifted to AC)':''),shift?0:-pa],['Matching Banestrike',o.bane?4:0]];
 const damage=[['Recorded rank-10 weapon damage',b.flat],['Extra two-handed Strength',strDamage],['Two-handed Power Attack',2*pa],['Leading the Charge (stance)',charge&&o.leading?18:0],['Armbands of Might',pa>=2?2:0],['Battle Cunning (insight)',o.cunning?3:0]];
 const ac=[['Size',sizeAttack],['Charge',charge?-2:0],['Heedless Charge',shift?-pa:0],['Rage',o.rage?-2:0],['Haste (dodge)',o.haste?1:0]];
 const rolls=(o.haste?[0,...b.iteratives]:b.iteratives).map(n=>sum(attack)+n),sup=Number(o.supremacy)||0;
 if(Number.isInteger(sup)&&sup>1&&sup<=rolls.length)rolls[sup-1]+=5;
 const mult=charge?2:1;
 // Size progression for a Medium 2d6 greatsword: 3d6, 4d6, 6d6, 8d6.
 const dice=[2,3,4,6,8][category],flat=sum(damage),extra=o.bane?' + 4d6 Banestrike (not multiplied)':'';
 const d=m=>dice*m+'d6'+signed(flat*m)+extra;
 const flags=[names[category],str+' STR',charge?'pounce':'full attack',pa?'Power Attack '+pa:null,shift?'Heedless Charge':null,o.haste?'Haste':null,o.luck?'Power of Luck':null,o.rage?'rage':null,o.godslayer?'Godslayer':null,o.unseen?'unseen attacker':null,o.cunning?'flanked or flat-footed target':null,o.leading&&charge?'Leading the Charge':null,o.bane?'Banestrike: '+o.bane:null,Number.isInteger(sup)&&sup>1&&sup<=rolls.length?'Weapon Supremacy on attack '+sup:null].filter(Boolean);
 return {kind:'vara',b,rolls,attack,damage,ac,acTotal:sum(ac),chargeAC:charge?-2-(shift?pa:0):0,flags,dmg:d(mult),crit:d(mult+1),confirm:rolls.map(n=>n+3),
   note:'Irresistible Blows: touch AC when applicable. Critical confirmation includes +3 Battle Ardor. AC shift is relative to equipped baseline and excludes other active effects (including Righteous Might’s armour/DR). Leap Attack, gore, weapon rerolls, DR and special effects are not assumed.'};
}
function syl(o={}){
 const b=baseline.syl,match=!!o.flat,feet=o.feet===''?null:Math.max(0,Math.min(10000,Number(o.feet??30))),unseen=!!o.unseen;
 const sneak=!!o.sneak&&feet!=null&&feet<=60;
 const attack=[['Rank-10 equipped weapon',b.attack],['Power of Luck (luck)',o.luck?10:0],['Haste',o.haste?1:0],['Rapid Shot',o.rapid?-2:0],['Unseen attacker',unseen?2:0],['Bracers of Murder (profane, flat-footed)',match?2:0]];
 const shotOffsets=[...(o.haste?[0]:[]),...(o.rapid?[0]:[]),...b.iteratives],shots=shotOffsets.map(n=>sum(attack)+n);
 const rolls=shots.flatMap(n=>[n,n]);
 const damage=[['Recorded rank-10 weapon damage',b.flat],['Bracers of Murder (profane, flat-footed)',match?2:0]];
 const flat=sum(damage),extra=sneak?' + '+(o.assassin?18:16)+'d6 sneak attack (campaign pool; not multiplied)':'';
 const flags=[feet===null?'range unknown':feet+' ft',o.haste?'Haste':null,o.rapid?'Rapid Shot':null,o.luck?'Power of Luck':null,unseen?'unseen attacker':null,match?'flat-footed target':null,sneak?(o.assassin?'sneak attack with Assassin’s Stance':'sneak attack without Assassin’s Stance'):null].filter(Boolean);
 return {kind:'syl',b,rolls,shots,attack,damage,flags,
  dmg:'1d8'+signed(flat)+extra,crit:'2d8'+signed(2*flat)+extra,
  note:(o.sneak&&!sneak?'Sneak attack not applied: enter a distance within 60 ft. ':'')+
   'Each physical bolt splits into two separately rolled projectiles against the same target. Confirm each target’s eligibility (including concealment, precision immunity and range); hit-and-run, range penalties, other feat bonuses, DR and extra actions are not assumed. The 18d6 Assassin’s Stance pool is recorded at this table, not independently derived RAW; subtract 2d6 without the stance. Bracers can reroll eligible sneak-attack 1s once.'};
}
function campaignLink(input){
 try{
  const u=new URL(input.trim());
  if(u.origin!=='https://chatgpt.com'||u.username||u.password||!/^\/c\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/?$/i.test(u.pathname))return '';
  return u.origin+u.pathname.replace(/\/$/,'');
 }catch{return '';}
}
function packet(r){
 const seq=r.rolls.map(signed).join(' / ');
 const shots=r.shots?' ('+r.shots.length+' physical bolts, two projectiles per bolt)':'';
 const extra=r.confirm?'\nCritical confirmation modifiers: '+r.confirm.map(signed).join(' / ')+'; AC shift '+signed(r.acTotal)+' from listed effects (charge/Heedless Charge '+signed(r.chargeAC)+').':'';
 return r.b.name+' · L29 / divine rank 10 · '+r.b.weapon+'\n'+r.flags.join(' · ')+'\nAttack modifiers: '+seq+shots+extra+'\nDamage per hit before DR: '+r.dmg+'; confirmed crit ('+r.b.threat+'): '+r.crit+'.\n'+r.note+'\nNo dice rolled. Please wait for my rolls and my signal before moving to the next turn.';
}
const api={baseline,signed,neutral,vara,syl,campaignLink,packet};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
root.ASHEN_COMBAT_CARDS=api;
})(typeof window==='undefined'?globalThis:window);
