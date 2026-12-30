import {estimate,validDate,totals,months,period} from './tax.mjs'
const $=q=>document.querySelector(q)
const fmt=(p,d=2)=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:d,maximumFractionDigits:d}).format(p/100)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const dateText=s=>new Date(s+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const paths={
 overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 transactions:'M3 7h17l-4-4M21 17H4l4 4',
 tax:'M5 2h14v20H5zM8 6h8M9 11h.2M15 11h.2M9 15h.2M15 15h.2M9 19h.2M15 19h.2',
 savings:'M3 6l14-3v4M3 6v14h18V7H3M21 11h-6v5h6',
 reports:'M4 20V10m8 10V3m8 17V7',
 settings:'M4 6h8m4 0h4M4 18h4m4 0h8M12 3h4v6h-4zM8 15h4v6H8z',
 guide:'M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zM12 6v15',
 income:'M18 6 6 18M6 7v11h11',expense:'M6 18 18 6M18 17V6H7',profit:'M2 18l7-7 4 4 9-11M15 4h7v7'
}
const icon=k=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const pages={overview:'Overview',transactions:'Transactions',tax:'Tax breakdown',savings:'Tax savings',reports:'Reports',settings:'Your data',guide:'Tax guide'}
const categories={income:['Client work','Product sales','Commission','Other income'],expense:['Software','Travel','Office costs','Marketing','Insurance','Professional fees','Stock','Equipment','Other costs']}
const empty=()=>({rows:[],saved:0,paid:0,allowance:false})
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London'}).format(new Date())
function sample(y){
 const b=empty(),clients=['Studio North','Harbour & Co','Larch Creative','Oakwell Design','Fieldwork Studio','Forma Digital']
 const add=(date,kind,name,category,amount)=>b.rows.push({date,kind,name,category,amount:amount*100,percent:100,id:crypto.randomUUID()})
 ;[3250,4820,3850,6510,5220,7390,5780,8150,6480,7400,6050,8290].forEach((n,i)=>{
   const date=d=>new Date(Date.UTC(+y,3+i,d)).toISOString().slice(0,10)
   if(date(8)>today)return
   const cost=[820,1250,690,1620,915,1970,1180,2100,1450,1350,1520,1960][i]
   add(date(8),'income',clients[i%6],'Client work',n-1250)
   add(date(10),'expense','Creative Cloud','Software',57)
   add(date(14),'expense','Workshop Studios','Office costs',cost-142)
   add(date(18),'expense','Northern Rail','Travel',85)
   add(date(21),'income',clients[(i+2)%6],'Client work',1250)
 })
 b.rows=b.rows.filter(r=>r.date<=today)
 b.saved=y==='2026'?535000:910000
 return b
}
let y=localStorage.getItem('tl-year')==='2025'?'2025':'2026',demo=localStorage.getItem('tl-mode')!=='personal',b,t,a,view,timer
const key=()=>`tallyleaf-1-${demo?'sample':'personal'}-${y}`
function load(){
 b=JSON.parse(localStorage.getItem(key())||'null')||(demo?sample(y):empty())
 if(demo&&!localStorage.getItem(key()))localStorage.setItem(key(),JSON.stringify(b))
}
function save(msg){
 try{localStorage.setItem(key(),JSON.stringify(b))}catch{load();throw Error('Storage full. Export a backup before adding more records.')}
 $('dialog').close()
 render()
 toast(msg)
}
function toast(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',3500)}
const row=(l,v)=>`<div class="line row"><span>${l}</span><strong>${v}</strong></div>`
const heading=(label,href,title)=>`<div class="line"><h2>${label}</h2><a class="link" href="#${href}">${title} →</a></div>`
const metric=(title,p,k,desc,c='')=>`<div class="panel metric"><label><span class="symbol ${c}">${icon(k)}</span>${title}</label><div class="big">${fmt(p)}</div><small>${desc}</small></div>`
const top=()=>`<div class="three">${metric('Total income',t.income,'income',`${b.rows.filter(r=>r.kind==='income').length} payments received`)}${metric('Expenses',t.expense,'expense',fmt(t.allowed)+' allowable','orange')}${metric('Net profit',t.income-t.expense,'profit',t.income?((1-t.expense/t.income)*100).toFixed(1)+'% profit margin':'Before tax','blue')}</div>`
function chart(){
 const data=months(b.rows,y)
 const peak=Math.max(100000,...data.flatMap(m=>[m.income,m.expense]))
 const step=Math.pow(10,Math.floor(Math.log10(peak/4)))
 const max=2*step*Math.ceil(peak/2/step)
 const amount=n=>n>=100000?'£'+Number((n/100000).toFixed(1))+'k':fmt(n,0)
 return `<section class="panel"><div class="line"><h2>Cash flow</h2><small><i class="dot"></i>Income <i class="dot light"></i>Expenses</small></div><div class="chart"><div class="gridlines">${[0,1,2,3,4].map(i=>`<div style="bottom:${i*25}%"><span>${amount(max*i/4)}</span></div>`).join('')}</div>${data.map((m,i)=>`<button class="group" data-month="${i}" aria-label="${m.label} income ${fmt(m.income)}, expenses ${fmt(m.expense)}"><i style="height:${m.income/max*100}%"></i><i style="height:${m.expense/max*100}%"></i><span>${m.label}</span></button>`).join('')}</div><small id="hover">Select a month to see its totals · 6th to 5th</small></section>`
}
const target=()=>Math.max(a.balance,0)
function pot(){
 const pct=target()?Math.min(100,Math.floor(100*b.saved/target())):100
 return `<section class="panel dark"><div class="line"><h2>Tax pot</h2>${icon('savings')}</div><div class="ring" style="--pct:${pct}%"><div><strong>${target()?pct+'%':'£0'}</strong><small>${target()?'set aside':'due'}</small></div></div><div class="line"><small>Saved</small><b>${fmt(b.saved)}</b></div><div class="line"><small>Estimated balance</small><b>${fmt(target())}</b></div><button data-act="pot">Update savings ${icon('income')}</button></section>`
}
const sorted=()=>[...b.rows].sort((l,r)=>r.date.localeCompare(l.date))
function entries(rows){
 return rows.map(r=>`<button class="entry" data-id="${r.id}"><span class="name"><i class="symbol ${r.kind==='expense'?'orange':''}">${icon(r.kind)}</i><span>${esc(r.name)}<small>${r.category} · ${dateText(r.date)}</small></span></span><span class="date">${r.kind==='expense'?r.percent+'% business':'Income'}</span><b class="${r.kind==='income'?'plus':''}">${r.kind==='income'?'+':'−'}${fmt(r.amount)}</b></button>`).join('')||'<p class="sub">No entries here yet. Add a transaction or change your filters.</p>'
}
function dates(){
 const year=+y+2
 return `<section class="panel"><h2>Tax calendar</h2>${[['05','Apr',year-1,'Tax year ends'],['31','Jan',year,'Online return & payment'],['31','Jul',year,'Second advance if required']].map(([d,m,z,l])=>`<div class="deadline"><div class="stamp"><strong>${d}</strong>${m}</div><div><b>${l}</b><br><small>${d} ${m} ${z}</small></div></div>`).join('')}</section>`
}
function overview(){
 return top()+`<div class="two">${chart()}${pot()}</div><div class="two"><section class="panel">${heading('Recent transactions','transactions','View all')}<div class="entries">${entries(sorted().slice(0,5))}</div></section>${dates()}</div>`
}
const options=values=>values.map(v=>`<option>${v}</option>`).join('')
function transactions(){
 return `<section class="panel"><div class="line"><h2>Cash book</h2><button data-act="csv">Export CSV ↓</button></div><div class="filter"><input id="query" type="search" placeholder="Search name or category" aria-label="Search transactions"><select id="type" aria-label="Transaction type"><option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option></select><select id="month" aria-label="Tax month"><option value="">All months</option>${months([],y).map((m,i)=>`<option value="${i}">${m.label} 6th – 5th</option>`).join('')}</select></div><div id="ledger"></div></section>`
}
function filtered(){
 const q=$('#query').value.toLowerCase(),k=$('#type').value,m=$('#month').value
 return sorted().filter(r=>(!k||r.kind===k)&&(r.name+' '+r.category).toLowerCase().includes(q)&&(m===''||Date.parse(r.date)>=Date.UTC(+y,3+Number(m),6)&&Date.parse(r.date)<Date.UTC(+y,4+Number(m),6)))
}
function ledger(){
 const rows=filtered(),v=totals(rows)
 $('#ledger').innerHTML=`<p class="sub">${rows.length} records · Net ${fmt(v.income-v.expense)}</p>`+entries(rows)
}
function tax(){
 const alt=estimate(t.income,t.allowed,!b.allowance)
 return `<div class="three">${metric('Income Tax',a.tax,'tax','After Personal Allowance')}${metric('Class 4 NI',a.ni,'expense','On self-employed profits','orange')}${metric('Estimated total',a.total,'savings','Before HMRC payments','blue')}</div><div class="pair"><section class="panel"><h2>How it adds up</h2>${[['Turnover',a.income],[b.allowance?'Trading allowance':'Allowable expenses',a.deduction],['Trading profit (minimum £0)',a.profit],['Personal Allowance',a.personal],['Taxable income',a.taxable],['Basic rate · 20%',a.basic],['Higher rate · 40%',a.higher],['Additional rate · 45%',a.additional],['Class 4 · 6% / 2%',a.ni],['Estimated tax and NI',a.total]].map(([l,n])=>row(l,fmt(n))).join('')}</section><div><section class="panel"><h2>Expense method</h2><p class="sub">Choose one method for this year. Check eligibility before using the trading allowance.</p>${row('Current',b.allowance?'Trading allowance':'Actual expenses')}${row('Alternative estimate',fmt(alt.total))}<p class="sub">Switching would ${alt.total===a.total?'leave your estimate unchanged':(alt.total>a.total?'raise':'lower')+' your estimate by '+fmt(Math.abs(alt.total-a.total))}.</p><button data-act="method">Use ${b.allowance?'actual expenses':'£1,000 trading allowance'}</button></section><br><section class="panel">${heading('Take-home income','guide','Method')}<div class="big">${fmt(a.net)}</div><small>Cash received minus all costs, Income Tax and Class 4 NI. Based only on entered amounts.</small></section></div></div>`
}
function savings(){
 const yr=+y+2
 return `<div class="pair">${pot()}<section class="panel"><h2>Funding plan</h2>${row('Estimated tax and NI',fmt(a.total))}${row('Paid towards this year',fmt(b.paid))}${row('Still to save for this year',fmt(Math.max(0,a.balance-b.saved)))}${row('January funding gap including advance',fmt(Math.max(0,a.january-b.saved)))}<p class="sub">Your pot tracks money still in savings. Update it separately after paying HMRC.</p><button data-act="pot">Edit savings and payments</button></section></div><section class="panel"><h2>Estimated Self Assessment schedule</h2>${row('31 January '+yr+' · Balance before offsets',fmt(a.balance))}${row('31 January '+yr+' · First advance for next year',fmt(a.advance))}${row('January cash due after offsets',fmt(a.january))}${row('31 July '+yr+' · Second advance',fmt(a.advance))}<p class="sub">Assumes no deductions at source. Negative balances represent potential credit. Check your HMRC statement for the amount actually due.</p></section>`
}
function reports(){
 const costs=categories.expense.map(c=>[c,totals(b.rows.filter(r=>r.category===c)).expense]).filter(x=>x[1]).sort((x,z)=>z[1]-x[1])
 return `<div class="line panel"><div><h2>Annual statement</h2><small>6 April ${y} to 5 April ${+y+1}</small></div><div class="actions"><button data-act="csv">CSV ↓</button><button data-act="print">Print / PDF</button></div></div><br>${top()}<div class="pair"><section class="panel"><h2>Monthly profit</h2>${months(b.rows,y).map(m=>row(m.label+' 6th onwards',fmt(m.income-m.expense))).join('')}</section><section class="panel"><h2>Expense categories</h2><br>${costs.map(([c,p])=>`<div class="line">${c}<b>${fmt(p)}</b></div><div class="bar"><i style="width:${100*p/t.expense}%"></i></div>`).join('')||'No expenses entered.'}${row('Allowable costs',fmt(t.allowed))}${row('Private share',fmt(t.expense-t.allowed))}${row('Estimated tax and NI',fmt(a.total))}${row('Net after tax',fmt(a.net))}</section></div>`
}
function settings(){
 return `<div class="pair"><section class="panel copy"><h2>${demo?'Example business':'Personal workspace'}</h2><p>${demo?'Explore with editable fictional transactions. Your own records are separate.':'You are working in your own local cash book.'}</p><button data-act="switch" class="primary">${demo?'Use my own data':'View example business'}</button><p>Data is stored unencrypted in this browser, on this device. Other sites on the same GitHub Pages origin can access it. Use sample or anonymised entries only. Clearing site data removes your records.</p></section><section class="panel copy"><h2>Backups · ${y}/${+y+1}</h2><p>Save this workspace and tax year as a JSON file. Keep it private. Restoring replaces only the selected year in this workspace after confirmation.</p><div class="actions"><button data-act="backup">Save backup</button><button data-act="restore">Restore file</button></div><input hidden type="file" id="file" accept=".json"><p>For a spreadsheet of transactions, use CSV export.</p><button data-act="csv">Download CSV</button></section></div>`
}
function guide(){
 return `<section class="panel copy"><h2>Who this covers</h2><p>One UK sole trader, resident in England, Wales or Northern Ireland, with one trade and no other income. Assumes cash accounting, a full tax year and standard Class 4 eligibility. Use the date money was received or paid. The estimate uses your entries, without extrapolating future earnings.</p><h2>How the estimate works</h2><p>For 2025/26 and 2026/27 the standard Personal Allowance is £12,570. It falls by £1 for each £2 above £100,000. After allowances, the first £37,700 is taxed at 20%, then 40% up to £125,140 of taxable income and 45% above that.</p><p>Class 4 National Insurance is 6% on trading profits between £12,570 and £50,270 and 2% above. No voluntary Class 2 contributions are included.</p><p>Enter only the allowable business share of an expense. Use 0% for non-deductible spending. If eligible, you can model up to £1,000 of trading allowance instead of actual costs. Cash profit always reflects the full costs you recorded.</p><h2>Planning ahead</h2><p>At an estimated bill of £1,000 or more, this model includes two advances of half the bill for the next year. It assumes no tax already deducted at source. Payments on account usually do not apply if more than 80% was collected outside Self Assessment.</p><p>Figures are estimates rounded to pennies. No loss relief, pensions, benefits, student loans, VAT, capital allowances, PAYE, Scottish rates or tax credits are modelled. This tool does not file returns, connect to HMRC or support Making Tax Digital submissions.</p><h2>Check the official guidance</h2><ul>${[['income-tax-rates','Income Tax bands'],['self-employed-national-insurance-rates','Class 4 National Insurance'],['expenses-if-youre-self-employed','Allowable expenses'],['guidance/tax-free-allowances-on-property-and-trading-income','Trading allowance eligibility'],['understand-self-assessment-bill/payments-on-account','Payments on account'],['self-assessment-tax-returns/deadlines','Self Assessment deadlines']].map(([url,name])=>`<li><a href="https://www.gov.uk/${url}" target="_blank" rel="noreferrer">${name} ↗</a></li>`).join('')}</ul></section>`
}
function render(){
 view=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'overview'
 t=totals(b.rows)
 a=estimate(t.income,t.allowed,b.allowance,b.paid)
 $('nav').innerHTML=Object.entries(pages).map(([k,v])=>`<a href="#${k}" class="${k===view?'on':''}">${icon(k)}${v}</a>`).join('')
 $('#book').textContent=demo?'Use my own data':'View sample data'
 $('#crumb').textContent=demo?'SAMPLE BUSINESS  /  UK SOLE TRADER':'MY BUSINESS  /  UK SOLE TRADER'
 $('h1').textContent=pages[view]
 $('#year').value=y
 $('#page').innerHTML=({overview,transactions,tax,savings,reports,settings,guide})[view]()
 if(view==='transactions'){
  ledger()
  for(const id of ['query','month','type'])$('#'+id).oninput=ledger
 }
 if(view==='settings')$('#file').onchange=restore
}
function modal(title,html,submit,fn){
 const d=$('dialog')
 $('dialog section').innerHTML=`<h2>${title}</h2><form>${html}<button class="primary">${submit}</button></form>`
 $('[role=alert]').textContent=''
 $('dialog form').onsubmit=e=>{
  e.preventDefault()
  try{fn(Object.fromEntries(new FormData(e.target)))}catch(err){$('[role=alert]').textContent=err.message}
 }
 d.showModal()
 $('dialog input')?.focus()
}
function confirmAction(title,text,label,fn){modal(title,`<p class="sub">${text}</p>`,label,()=>{ $('dialog').close();fn()})}
const amountInput=(label,k,p,min=0)=>`<label>${label} (£)<input required type="number" name="${k}" step=".01" min="${min}" max="9999999.99" inputmode="decimal" value="${p===undefined?'':(p/100).toFixed(2)}"></label>`
function edit(id){
 const r=b.rows.find(r=>r.id===id),[start,end]=period(y)
 const when=today>end?end:today<start?start:today
 modal(r?'Edit transaction':'Add transaction',`<div class="pair"><label>Type<select name="kind"><option value="income">Income</option><option value="expense">Expense</option></select></label><label>Date<input type="date" required name="date" min="${start}" max="${end}" value="${r?.date||when}"></label></div><label>Description<input name="name" maxlength="90" required placeholder="Client or supplier" value="${esc(r?.name||'')}"></label>${amountInput('Amount','amount',r?.amount,.01)}<label>Category<select name="category"></select></label><label id="share">Allowable business share (%)<input name="percent" type="number" min="0" max="100" required value="${r?.percent??100}"></label>${r?'<button type="button" data-act="remove" class="danger">Delete entry</button>':''}`,r?'Save changes':'Save transaction',v=>{
   if(!v.name.trim())throw Error('Add a description.')
   if(!r&&b.rows.length>=10000)throw Error('10,000 entry limit for this year.')
   const next={...v,id:r?.id||crypto.randomUUID(),name:v.name.trim(),amount:Math.round(Number(v.amount)*100),percent:v.kind==='income'?100:Number(v.percent)}
   if(r)Object.assign(r,next)
   else b.rows.push(next)
   save('Transaction saved')
 })
 const kind=$('[name=kind]'),cat=$('[name=category]')
 kind.value=r?.kind||'income'
 kind.onchange=()=>{cat.innerHTML=options(categories[kind.value]);$('#share').hidden=kind.value==='income'}
 kind.onchange()
 if(r){
   cat.value=r.category
   $('[data-act=remove]').onclick=()=>confirmAction('Delete transaction?',esc(r.name)+' · '+fmt(r.amount),'Delete',()=>{b.rows=b.rows.filter(x=>x.id!==id);save('Entry removed')})
 }
}
function download(ext,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:ext==='csv'?'text/csv;charset=utf-8':'application/json'}))
 a.download='Tallyleaf-'+(demo?'sample-':'')+y+'-'+(+y+1)+'.'+ext
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function csv(){
 const cell=s=>'"'+(/^[\s]*[=+\-@]/.test(s)?"'":'')+String(s).replaceAll('"','""')+'"'
 const rows=view==='transactions'?filtered():sorted()
 download('csv','\ufeff'+[['Date','Type','Description','Category','Amount GBP','Business %','Allowable GBP'],...rows.map(r=>[r.date,r.kind,r.name,r.category,(r.amount/100).toFixed(2),r.percent,(totals([r]).allowed/100).toFixed(2)])].map(x=>x.map(cell).join(',')).join('\r\n'))
}
async function restore(e){
 const file=e.target.files[0],dest=key()
 if(!file)return
 e.target.value=''
 try{
  if(file.size>6000000)throw Error()
  const data=JSON.parse(await file.text()),v=data.book
  const ok=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999
  if(dest!==key()||data.year!==y||!ok(v.saved)||!ok(v.paid)||typeof v.allowance!=='boolean'||!Array.isArray(v.rows)||v.rows.length>10000)throw Error()
  const ids=new Set()
  for(const r of v.rows){
   if(typeof r.id!=='string'||!/^[a-f0-9-]{36}$/.test(r.id)||ids.has(r.id)||!validDate(r.date,y)||!ok(r.amount)||!r.amount||typeof r.name!=='string'||!r.name.trim()||r.name.length>90||!Object.hasOwn(categories,r.kind)||!categories[r.kind].includes(r.category)||!Number.isInteger(r.percent)||r.percent<0||r.percent>100)throw Error()
   ids.add(r.id)
  }
  confirmAction('Replace this year?',`Replace ${b.rows.length} entries with ${v.rows.length} entries and the savings settings in this backup?`,'Restore',()=>{b=v;save('Backup restored')})
 }catch{toast('Choose a valid Tallyleaf backup for the selected year.')}
}
function switchBook(){
 demo=!demo
 localStorage.setItem('tl-mode',demo?'sample':'personal')
 load()
 location.hash='overview'
 render()
 toast(demo?'Sample data loaded':'Your personal workspace')
}
const actions={
 add:()=>edit(),switch:switchBook,csv,print:()=>window.print(),
 backup:()=>download('json',JSON.stringify({year:y,book:b},null,2)),restore:()=>$('#file').click(),
 method:()=>{b.allowance=!b.allowance;save('Tax method updated')},
 pot:()=>modal('Update tax pot',`<p class="sub">For ${y}/${+y+1}. Enter current totals, not changes. This does not move money.</p>`+amountInput('Currently saved','saved',b.saved)+amountInput('Paid to HMRC for this year','paid',b.paid),'Update balance',v=>{b.saved=Math.round(v.saved*100);b.paid=Math.round(v.paid*100);save('Tax pot updated')})
}
$('main').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const {act,id,month}=btn.dataset
 if(act)actions[act]()
 if(id)edit(id)
 if(month!==undefined){
  const m=months(b.rows,y)[month]
  $('#hover').textContent=`${m.label} · In ${fmt(m.income)} · Out ${fmt(m.expense)} · Net ${fmt(m.income-m.expense)}`
 }
}
$('.close').onclick=()=>$('dialog').close()
$('#book').onclick=switchBook
$('#year').onchange=e=>{y=e.target.value;localStorage.setItem('tl-year',y);load();render()}
window.onhashchange=()=>{render();window.scrollTo(0,0)}
window.onstorage=e=>{if(e.key===key()){$('dialog').close();load();render();toast('Updated from another tab')}}
load()
render()
