const assert=require('node:assert/strict');
global.window=global;
global.HTMLElement=class{
 isConnected=true;
 attachShadow(){return this.shadowRoot={querySelectorAll:()=>this.buttons=[{},{}]}}
};
const registry={};
global.customElements={get:k=>registry[k],define:(k,v)=>registry[k]=v};
Date.now=()=>Date.UTC(2026,11,21,12);
require('./dist/energy-ledger-365.js');
const card=new registry['energy-ledger-365']();
const c={electricity:'power',gas:'gas',export:'solar',income:['axle'],gas_mode:'included',electricity_mode:'included'};
const values={power:50,gas:40,solar:100,axle:10};
const tick=()=>new Promise(r=>setImmediate(r));
const html=()=>card.shadowRoot.innerHTML;
async function test(){
 card.hass={config:{time_zone:'Europe/London'},states:{rate:{state:'50'},net:{state:'-5'},history:{state:'{"2026-01":20}'}},callWS:async q=>Object.fromEntries(q.statistic_ids.map(id=>[id,Array.from({length:id==='rate'?355:12},(_,i)=>({start:id==='rate'?Date.UTC(2026,0,i+1,12):Date.UTC(2026,i,1,12),change:values[id],mean:50,state:10}))]))};
 const run=async(config,expected)=>{card.setConfig(config);await tick();assert(html().includes(expected),html().slice(0,2100))};
 await run(c,'£240.00');
 card.buttons[0].onclick();await tick();assert.equal(card.y,2025);
 card.buttons[1].onclick();await tick();assert.equal(card.y,2026);
 await run({...c,electricity_mode:'fixed',electricity_rate:.5},'£62.50');
 await run({...c,electricity_mode:'sensor',electricity_daily:'rate',electricity_minor:true},'£62.50');
 await run({...c,gas:'absent'},'0 of 12');
 await run({...c,gas_mode:null},'Choose how');
 await run({...c,income:['solar']},'only be used once');
 await run({net:'net',history:'history'},'£115.00');
 console.log('PASS');
}
test();
