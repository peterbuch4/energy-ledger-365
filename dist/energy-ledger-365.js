/* Energy Ledger 365 • 1.0.0-rc.2 */
(()=>{
const name='energy-ledger-365', months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
if(customElements.get(name))return;
const valid=x=>typeof x==='number'&&Number.isFinite(x);
const num=x=>typeof x==='string'&&x.trim()?Number(x):valid(x)?x:NaN;
const day=(t,z)=>new Intl.DateTimeFormat('sv-SE',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'}).format(t);
const keys=['electricity','gas','export','income','net'];
function check(c){
 if(!c.net&&!c.electricity)return 'Choose an electricity cost or monthly net sensor.';
 if(c.net&&keys.slice(0,4).some(k=>c[k]?.length))return 'Use net mode alone to avoid double counting.';
 const ids=[c.net,c.electricity,c.gas,c.export,...(c.income||[])].filter(Boolean);
 if(new Set(ids).size!==ids.length)return 'Each financial sensor can only be used once.';
 for(const k of ['electricity','gas'])if(c[k]){
 const m=c[k+'_mode'];
 if(!['included','fixed','sensor'].includes(m))return 'Choose how to handle '+k+' standing charges.';
 if(m==='fixed'&&!(num(c[k+'_rate'])>=0))return 'Enter a daily charge in currency units.';
 if(m==='sensor'&&!c[k+'_daily'])return 'Choose a daily standing charge sensor.';
 }
 if(!/^[A-Z]{3}$/.test(c.currency||'GBP'))return 'Use a three-letter currency code.';
}
class Ledger extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});this.seq=0}
 static getConfigElement(){return document.createElement(name+'-editor')}
 static getStubConfig(){return {currency:'GBP'}}
 getCardSize(){return 7}
 setConfig(c){this.c=c;this.seq++;this.data=null;this.refresh(true)}
 connectedCallback(){this.refresh();this.timer=setInterval(()=>this.refresh(),60000)}
 disconnectedCallback(){clearInterval(this.timer)}
 set hass(h){this.h=h;this.refresh()}
 async refresh(force=false){
 const h=this.h,c=this.c;if(!h||!c||!this.isConnected)return;
 const z=h.config.time_zone,today=day(Date.now(),z),current=+today.slice(0,4),year=this.year||current;
 this.today=today;this.y=year;this.z=z;
 const problem=check(c);
 if(problem)return this.message(problem);
 const ids=[c.net,c.electricity,c.gas,c.export,...(c.income||[])].filter(Boolean);
 const rates=['electricity','gas'].filter(k=>c[k]&&c[k+'_mode']==='sensor').map(k=>c[k+'_daily']);
 const signature=[today,year,...[...ids,...rates,c.history].map(id=>h.states[id]?.state)].join('|');
 if(!force&&signature===this.sig&&Date.now()-this.last<300000)return;
 this.last=Date.now();this.sig=signature;
 const request=++this.seq;
 if(!this.data)this.message('Loading monthly statistics…');
 const get=(list,period,types)=>list.length?h.callWS({type:'recorder/statistics_during_period',statistic_ids:[...new Set(list)],start_time:new Date(Date.UTC(year-1,11,30)).toISOString(),end_time:new Date(Math.min(Date.now(),Date.UTC(year+1,0,2))).toISOString(),period,types}):{};
 try{
 const [money,ratesByDay]=await Promise.all([get(ids,'month',c.net?['state']:['change']),get(rates,'day',['mean'])]);
 if(request!==this.seq)return;
 this.data={money,ratesByDay};this.draw();
 }catch(e){if(request===this.seq){this.data=null;this.message('Cannot load statistics. Check Recorder and entity access. Retrying automatically.')}}
 }
 message(s){this.shadowRoot.innerHTML='<ha-card style="display:block;padding:20px">Energy Ledger 365 · '+s+'</ha-card>'}
 draw(){
 const {money,ratesByDay}=this.data,c=this.c,y=this.y,t=this.today,z=this.z;
 const live=t.slice(0,7),fmt=new Intl.NumberFormat('en-GB',{style:'currency',currency:c.currency||'GBP'});
 const cash=n=>valid(n)?fmt.format(n):'—';
 const colour=n=>!valid(n)||!n?'#b6c4dc':n>0?'#38d996':'#ff716e';
 const rows=months.map((label,i)=>{
 const key=y+'-'+String(i+1).padStart(2,'0');
 if(key>live)return {};
 const read=id=>{
 if(c.net&&key!==live&&c.history){
 try{
 const stored=JSON.parse(this.h.states[c.history]?.state);
 if(valid(num(stored[key])))return num(stored[key]);
 }catch{}
 }
 if(!id)return 0;
 const state=this.h.states[id];
 if(state?.attributes?.unit_of_measurement&&state.attributes.unit_of_measurement!==(c.currency||'GBP'))return NaN;
 if(key===live&&(c.net||c.monthly))return num(state?.state);
 const r=money[id]?.find(a=>day(a.start,z).startsWith(key));
 return num(c.net?r?.state:r?.change);
 };
 if(c.net)return {net:read(c.net)};
 const expense=k=>{
 if(!c[k])return 0;
 let v=read(c[k]);const mode=c[k+'_mode'];
 const days=key===live?+t.slice(-2):new Date(Date.UTC(y,i+1,0)).getUTCDate();
 if(mode==='fixed')v+=days*num(c[k+'_rate']);
 if(mode==='sensor'){
 const id=c[k+'_daily'],rates=new Map((ratesByDay[id]||[]).map(r=>[day(r.start,z),r.mean]));
 for(let j=1;j<=days;j++){
 const d=key+'-'+String(j).padStart(2,'0');
 v+=num(d===t?this.h.states[id]?.state:rates.get(d))/(c[k+'_minor']?100:1);
 }}
 return v;
 };
 const cost=expense('electricity')+expense('gas'),income=[c.export,...(c.income||[])].reduce((a,id)=>a+read(id),0);
 return {cost,income,net:income-cost};
 });
 const ok=rows.filter(r=>valid(r.net)),sum=k=>ok.length?ok.reduce((s,r)=>s+r[k],0):NaN;
 const scale=Math.ceil(Math.max(50,...ok.map(r=>Math.abs(r.net)))/50)*50;
 const axis=new Intl.NumberFormat('en-GB',{style:'currency',currency:c.currency||'GBP',maximumFractionDigits:0,minimumFractionDigits:0});
 const subtitle=c.net?'Monthly net balance · Recorded history':
 [c.export&&'Export',c.income?.length?'Extra earnings':'','Electricity',c.gas&&'Gas'].filter(Boolean).join(' · ')+' · Standing charges as configured';
 const tile=(s,v,col='white')=>`<div>${s}<strong style="color:${col}">${cash(v)}</strong></div>`;
 this.shadowRoot.innerHTML=`<ha-card><style>
 :host{display:block;min-width:0}ha-card{box-sizing:border-box;width:100%;box-shadow:0 0 16px #ef53501a,inset 0 0 26px #ef53500b;display:block;background:radial-gradient(ellipse at top left,#302133,#141a2e 40%,#080c18);color:#adbad1;border:1px solid #793c49;border-top:3px solid #d85d63;border-radius:18px;padding:14px 16px;font:12px system-ui;container-type:inline-size}
 header,footer,.stats,nav{display:flex;align-items:center;justify-content:space-between;gap:6px}
 b{color:#f6f8ff;font-size:clamp(16px,4cqw,23px);letter-spacing:-.5px}em{color:#ff817c;font-style:normal}
 button{background:#ffffff0b;color:white;border:0;border-radius:9px;font:inherit;cursor:pointer;padding:7px}button:disabled{opacity:.25}
 .stats{margin:10px 0 4px;padding:0;flex-wrap:wrap;font-size:clamp(10px,2.6cqw,13px)}
 strong{display:block;font-size:clamp(14px,4cqw,26px);margin-top:1px}
 strong:only-child{font-weight:800}.stats>div:only-child strong{font-size:29px}
 .sub{margin-top:3px}.plot{margin-top:8px;min-width:0}svg{width:100%;height:auto;display:block}
 footer{flex-wrap:wrap;justify-content:center;gap:clamp(10px,4cqw,24px);font-size:11px;margin-top:6px}
 @container(max-width:390px){.sub,footer{font-size:10px}nav{gap:3px}button{padding:6px}}
 </style><header><b>Energy Ledger <em>365</em></b><nav><button aria-label="Previous year">◀</button>${y}<button aria-label="Next year" ${y>=+t.slice(0,4)?'disabled':''}>▶</button></nav></header><div class="sub">${subtitle}</div>
 <div class="stats">${c.net?'':tile('Total income',sum('income'))+tile('Total costs',sum('cost'))}${tile('Net balance',sum('net'),colour(sum('net')))}</div>
 ${ok.length} of 12 months recorded · ${ok.length<rows.filter((_,i)=>y<+t.slice(0,4)||i<+t.slice(5,7)).length?'Missing months excluded':y===+t.slice(0,4)?c.net||c.monthly?'Current month live':'Through latest statistics':'Annual summary'}
 <div class="plot"><svg viewBox="0 0 776 266" role="img" aria-label="Monthly net balance">
 ${[-2,-1,0,1,2].map(i=>`<path d="M54 ${124+i*46}h720" stroke="white" opacity="${i?.09:.4}" stroke-dasharray="${i?'4 4':'none'}"/><text x="49" y="${128+i*46}" text-anchor="end" fill="#adbad1" font-size="12" ${axis.format(-i*scale/2).length>6?'textLength="46" lengthAdjust="spacingAndGlyphs"':''}>${axis.format(i===0?0:-i*scale/2)}</text>`).join('')}
 ${rows.map(({net:v,cost,income},i)=>{
 const active=y===+t.slice(0,4)&&i===+t.slice(5,7)-1;
 const label=(v>0?'+':'')+cash(v);
 const x=84+i*60,h=valid(v)?Math.abs(v)*92/scale:0,a=v>=0?124-h:124,col=colour(v);
 return `<g transform="translate(${x},0)" fill="${col}" font-size="12" font-weight="600" text-anchor="middle"><title>${months[i]} ${cash(v)} ${valid(cost)?'· Income '+cash(income)+' · Costs '+cash(cost):''}</title>
 <rect x="-18" y="${a}" width="36" height="${h}" rx="4" opacity="${active?0.74:1}"/>
 <text y="${v<0?140+h:a-8}" fill="${col}" ${label.length>=8?'textLength="56" lengthAdjust="spacingAndGlyphs"':''}>${label}</text>
 <text y="258" font-size="15" font-weight="${active?800:500}" fill="${active?'white':'#adbad1'}">${months[i]}</text></g>`
 }).join('')}</svg></div><footer><span style="color:#38d996">● Net profit</span><span style="color:#ff716e">● Net cost</span><span>— No data</span></footer></ha-card>`;
 this.shadowRoot.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{this.year=y+(i?1:-1);this.data=null;this.refresh(true)});
 }
}
class Editor extends HTMLElement{
 setConfig(c){this.c=c;this.render()}
 set hass(h){this.h=h;if(this.form)this.form.hass=h;else this.render()}
 render(){
 if(!this.h||!this.c)return;
 const c=this.c,schema=[],field=(name,label,selector)=>schema.push({name,label,selector});
 const sensor={entity:{domain:'sensor'}};
 field('currency','Currency code (GBP, EUR, USD…) ',{text:{}});
 if(!c.electricity&&!c.gas&&!c.export&&!c.income?.length)field('net','Optional standalone monthly net sensor',sensor);
 if(c.net)field('history','Optional saved monthly history',{entity:{domain:'input_text'}});
 if(!c.net){
 for(const [k,label] of [['electricity','Electricity'],['gas','Gas (optional)']]){
 field(k,label+' cost',sensor);
 if(!c[k])continue;
 field(k+'_mode',label+' standing charge',{select:{options:[{value:'included',label:'Already included or no charge'},{value:'fixed',label:'Fixed daily amount for all dates'},{value:'sensor',label:'Daily rate sensor'}]}});
 if(c[k+'_mode']==='fixed')field(k+'_rate','Daily amount in main currency units',{number:{min:0,step:0.000001,mode:'box'}});
 if(c[k+'_mode']==='sensor'){
 field(k+'_daily','Daily rate sensor',sensor);
 field(k+'_minor','Divide by 100 (pence or cents)',{boolean:{}});
 }}
 field('export','Export income (optional)',sensor);
 field('income','Extra earnings such as Axle (money only)',{entity:{domain:'sensor',multiple:true}});
 field('monthly','All money sensors reset monthly — use live values this month',{boolean:{}});
 }
 if(!this.form){
 this.form=document.createElement('ha-form');this.append(this.form);
 this.form.computeLabel=s=>s.label;
 this.form.addEventListener('value-changed',e=>{
 const config={...e.detail.value,type:'custom:'+name};
 this.dispatchEvent(new CustomEvent('config-changed',{detail:{config},bubbles:true,composed:true}));
 });
 }
 Object.assign(this.form,{hass:this.h,schema,data:c});
 }
}
customElements.define(name+'-editor',Editor);
customElements.define(name,Ledger);
(window.customCards ||= []).push({type:name,name:'Energy Ledger 365',description:'Monthly costs, earnings and net balance',preview:true});
})();
