'use strict';
const CATS=['Housing','Food & Groceries','Transport','Utilities','Health','Education','Entertainment','Shopping','Travel','Income / Salary','Other'];
const COLORS=['#6c4bd8','#0e9f6e','#f59e0b','#2563eb','#dc2626','#0891b2','#db2777','#65a30d','#7c3aed','#475467','#b45309'];
const KEY='homeledger.v1';
const $=id=>document.getElementById(id);
let state=load();
function seed(){
  const now=new Date(), y=now.getFullYear(), m=now.getMonth();
  const d=(mm,dd)=>new Date(y,mm,dd).toISOString().slice(0,10);
  const tx=[
    {id:crypto.randomUUID?crypto.randomUUID():'s1',type:'income',amount:5200,date:d(m,1),category:'Income / Salary',note:'Monthly salary'},
    {id:'s2',type:'income',amount:350,date:d(m,12),category:'Other',note:'Freelance design'},
    {id:'s3',type:'expense',amount:1450,date:d(m,2),category:'Housing',note:'Rent'},
    {id:'s4',type:'expense',amount:186.4,date:d(m,5),category:'Food & Groceries',note:'Weekly groceries'},
    {id:'s5',type:'expense',amount:92.1,date:d(m,8),category:'Utilities',note:'Electricity & water'},
    {id:'s6',type:'expense',amount:64,date:d(m,9),category:'Transport',note:'Transit pass'},
    {id:'s7',type:'expense',amount:48.9,date:d(m,14),category:'Entertainment',note:'Cinema & books'},
    {id:'s8',type:'expense',amount:120,date:d(m-1,3),category:'Food & Groceries',note:'Groceries (last month)'},
    {id:'s9',type:'income',amount:5200,date:d(m-1,1),category:'Income / Salary',note:'Salary (last month)'},
    {id:'s10',type:'expense',amount:1450,date:d(m-1,2),category:'Housing',note:'Rent (last month)'}];
  return {tx,budgets:{'Housing':1600,'Food & Groceries':500,'Transport':200,'Utilities':250,'Entertainment':150},currency:'USD',seeded:true};
}
function load(){try{const raw=localStorage.getItem(KEY);if(raw)return JSON.parse(raw);}catch(e){}const s=seed();localStorage.setItem(KEY,JSON.stringify(s));return s;}
function save(){localStorage.setItem(KEY,JSON.stringify(state));}
function fmt(n){const cur=state.currency||'USD';try{return new Intl.NumberFormat(undefined,{style:'currency',currency:cur}).format(n);}catch(e){return cur+' '+n.toFixed(2);}}
function monthKey(dateStr){return dateStr.slice(0,7);}
function currentMonth(){return $('monthPicker').value;}
function monthTx(){const mk=currentMonth();return state.tx.filter(t=>monthKey(t.date)===mk);}

function render(){
  $('currency').value=state.currency||'USD';
  const tx=monthTx(), inc=tx.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0), exp=tx.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0);
  $('sumIncome').textContent=fmt(inc);$('sumExpense').textContent=fmt(exp);
  $('sumBalance').textContent=fmt(inc-exp);$('sumBalance').style.color=(inc-exp)>=0?'var(--pos)':'var(--bad)';
  $('sumRate').textContent=inc?Math.round((inc-exp)/inc*100)+'%':'—';
  $('sumIncomeNote').textContent=tx.filter(t=>t.type==='income').length+' income entries';
  $('sumExpenseNote').textContent=tx.filter(t=>t.type==='expense').length+' expense entries';
  $('printSummary').textContent=`${currentMonth()}: Income ${fmt(inc)}, Expenses ${fmt(exp)}, Balance ${fmt(inc-exp)}, Savings rate ${inc?Math.round((inc-exp)/inc*100)+'%':'—'}`;
  renderBudgets(exp,tx);renderDonut(tx);renderTrend();renderTable();renderBreakdown(tx);
}
function renderBudgets(totalExp,tx){
  const wrap=$('budgetList');wrap.innerHTML='';
  Object.entries(state.budgets||{}).forEach(([cat,limit])=>{
    const spent=tx.filter(t=>t.type==='expense'&&t.category===cat).reduce((a,t)=>a+t.amount,0);
    const pct=limit?Math.min(100,spent/limit*100):0, over=spent>limit, warn=!over&&pct>=80;
    const div=document.createElement('div');div.className='budget-row';
    div.innerHTML=`<header><span>${escapeHtml(cat)}</span><span class="${over?'over-text':''}">${fmt(spent)} / ${fmt(limit)}${over?' — OVER BUDGET':warn?' — near limit':''}</span></header><div class="bar ${over?'over':warn?'warn':''}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(cat)} budget"><i style="width:${pct}%"></i></div>`;
    const del=document.createElement('button');del.textContent='Remove';del.type='button';del.style.cssText='padding:4px 8px;font-size:12px;background:#475467;margin-top:4px';
    del.onclick=()=>{delete state.budgets[cat];save();render();};div.appendChild(del);wrap.appendChild(div);
  });
  if(!Object.keys(state.budgets||{}).length)wrap.innerHTML='<p class="hint">No budgets yet. Set one below.</p>';
}
function renderDonut(tx){
  const by={};tx.filter(t=>t.type==='expense').forEach(t=>by[t.category]=(by[t.category]||0)+t.amount);
  const entries=Object.entries(by).sort((a,b)=>b[1]-a[1]), total=entries.reduce((a,e)=>a+e[1],0);
  const svg=$('donut'),legend=$('legend');svg.innerHTML='';legend.innerHTML='';
  if(!total){svg.innerHTML='<text x="100" y="105" text-anchor="middle" fill="#667085" font-size="13">No expenses</text>';return;}
  let angle=-90;const cx=100,cy=100,r=78,ir=48,mid=(r+ir)/2,circ=2*Math.PI*mid;let markup='';
  entries.forEach(([cat,val],i)=>{
    const frac=val/total, col=COLORS[CATS.indexOf(cat)>=0?CATS.indexOf(cat):i%COLORS.length];
    markup+=`<circle cx="${cx}" cy="${cy}" r="${mid}" fill="none" stroke="${col}" stroke-width="${r-ir}" stroke-dasharray="${frac*circ} ${circ}" transform="rotate(${angle} ${cx} ${cy})"></circle>`;
    angle+=frac*360;
    const li=document.createElement('li');li.innerHTML=`<span class="sw" style="background:${col}"></span>${escapeHtml(cat)} — ${fmt(val)} (${Math.round(frac*100)}%)`;legend.appendChild(li);
  });
  markup+=`<text x="100" y="105" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">${escapeHtml(fmt(total))}</text>`;
  svg.innerHTML=markup;
}
function renderTrend(){
  const c=$('trend'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
  const base=new Date(currentMonth()+'-01T00:00:00');const months=[];
  for(let i=5;i>=0;i--){const d=new Date(base.getFullYear(),base.getMonth()-i,1);const mk=d.toISOString().slice(0,7);const tx=state.tx.filter(t=>monthKey(t.date)===mk);months.push({label:d.toLocaleString(undefined,{month:'short'}),inc:tx.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0),exp:tx.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0)});}
  const max=Math.max(1,...months.flatMap(m=>[m.inc,m.exp]));const W=c.width,H=c.height,pad=36,bw=(W-pad*2)/months.length;
  ctx.font='12px system-ui';months.forEach((m,i)=>{const x=pad+i*bw+bw*0.18,w=bw*0.28;
    ctx.fillStyle='#0e9f6e';const ih=m.inc/max*(H-60);ctx.fillRect(x,H-24-ih,w,ih);
    ctx.fillStyle='#dc2626';const eh=m.exp/max*(H-60);ctx.fillRect(x+w+4,H-24-eh,w,eh);
    ctx.fillStyle='#667085';ctx.fillText(m.label,x,H-6);});
  ctx.fillStyle='#0e9f6e';ctx.fillText('■ Income',pad,16);ctx.fillStyle='#dc2626';ctx.fillText('■ Expenses',pad+80,16);
}
function filteredTx(){
  const q=($('search').value||'').toLowerCase(),tf=$('typeFilter').value,cf=$('catFilter').value;
  return monthTx().filter(t=>(tf==='all'||t.type===tf)&&(cf==='all'||t.category===cf)&&(!q||(t.note+' '+t.category).toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date));
}
function renderTable(){
  const body=$('txBody');body.innerHTML='';const list=filteredTx();$('emptyMsg').hidden=list.length>0;
  list.forEach(t=>{const tr=document.createElement('tr');
    tr.innerHTML=`<td>${t.date}</td><td><span class="pill">${escapeHtml(t.category)}</span></td><td>${escapeHtml(t.note||'')}</td><td class="r" style="color:${t.type==='income'?'var(--pos)':'var(--bad)'}">${t.type==='income'?'+':'−'}${fmt(t.amount)}</td>`;
    const td=document.createElement('td');td.className='actions';
    const e=document.createElement('button');e.textContent='Edit';e.onclick=()=>editTx(t.id);
    const del=document.createElement('button');del.textContent='Delete';del.className='del';del.onclick=()=>{if(confirm('Delete this transaction?')){state.tx=state.tx.filter(x=>x.id!==t.id);save();render();}};
    td.append(e,del);tr.appendChild(td);body.appendChild(tr);});
}
function renderBreakdown(tx){
  const by={};tx.forEach(t=>{by[t.category]=(by[t.category]||0)+(t.type==='income'?t.amount:-t.amount);});
  $('breakdown').innerHTML=Object.entries(by).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).map(([k,v])=>`<span class="chip">${escapeHtml(k)}: ${fmt(v)}</span>`).join('')||'<span class="hint">No breakdown yet.</span>';
}
function editTx(id){const t=state.tx.find(x=>x.id===id);if(!t)return;$('txId').value=t.id;$('txType').value=t.type;$('txAmount').value=t.amount;$('txDate').value=t.date;$('txCategory').value=t.category;$('txNote').value=t.note||'';$('cancelEdit').hidden=false;$('txFormH').textContent='Edit transaction';window.scrollTo({top:0,behavior:'smooth'});}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function toCSV(rows){const esc=v=>`"${String(v??'').replace(/"/g,'""')}"`;return ['date,type,category,note,amount',...rows.map(t=>[t.date,t.type,t.category,t.note||'',t.amount.toFixed(2)].map(esc).join(','))].join('\n');}

// Init selects
CATS.forEach(cat=>{['txCategory','budgetCategory','catFilter'].forEach(id=>{if(id==='catFilter'&&cat==='__skip')return;const o=document.createElement('option');o.value=cat;o.textContent=cat;$(id).appendChild(o);});});
const today=new Date();$('monthPicker').value=today.toISOString().slice(0,7);$('txDate').value=today.toISOString().slice(0,10);
$('monthPicker').addEventListener('change',render);$('currency').addEventListener('change',e=>{state.currency=e.target.value;save();render();});
['search','typeFilter','catFilter'].forEach(id=>$(id).addEventListener('input',renderTable));
$('txForm').addEventListener('submit',e=>{e.preventDefault();const id=$('txId').value;const data={type:$('txType').value,amount:parseFloat($('txAmount').value),date:$('txDate').value,category:$('txCategory').value,note:$('txNote').value.trim()};
  if(!(data.amount>0)||!data.date)return alert('Please enter a valid amount and date.');
  if(id){Object.assign(state.tx.find(t=>t.id===id),data);}else{state.tx.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),...data});}
  e.target.reset();$('txId').value='';$('txDate').value=new Date().toISOString().slice(0,10);$('cancelEdit').hidden=true;$('txFormH').textContent='Add / edit transaction';save();render();});
$('cancelEdit').addEventListener('click',()=>{$('txForm').reset();$('txId').value='';$('cancelEdit').hidden=true;$('txDate').value=new Date().toISOString().slice(0,10);});
$('budgetForm').addEventListener('submit',e=>{e.preventDefault();const amt=parseFloat($('budgetAmount').value);if(!(amt>=0))return;state.budgets[$('budgetCategory').value]=amt;save();render();e.target.reset();});
$('exportBtn').addEventListener('click',()=>{const blob=new Blob([toCSV([...state.tx].sort((a,b)=>a.date.localeCompare(b.date)))],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='homeledger-transactions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);});
$('printBtn').addEventListener('click',()=>window.print());
$('seedBtn').addEventListener('click',()=>{if(confirm('Replace current data with sample data?')){state=seed();save();render();}});
$('clearBtn').addEventListener('click',()=>{if(confirm('Clear ALL transactions and budgets? This cannot be undone.')){state={tx:[],budgets:{},currency:state.currency,seeded:true};save();render();}});
render();
