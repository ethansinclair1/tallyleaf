export function estimate(income, expenses, allowance=false, paid=0) {
  const deduction=allowance?Math.min(income,100000):expenses
  const profit=Math.max(0,income-deduction)
  const personal=Math.max(0,1257000-Math.floor(Math.max(0,profit-10000000)/2))
  const taxable=Math.max(0,profit-personal)
  const basic=Math.round(Math.min(taxable,3770000)*.2)
  const higher=Math.round(Math.max(0,Math.min(taxable,12514000)-3770000)*.4)
  const additional=Math.round(Math.max(0,taxable-12514000)*.45)
  const tax=basic+higher+additional
  const ni=Math.round(Math.max(0,Math.min(profit,5027000)-1257000)*.06+Math.max(0,profit-5027000)*.02)
  const total=tax+ni
  const advance=total>=100000?Math.floor(total/2):0
  const balance=total-paid
  return {income,expenses,profit,personal,taxable,deduction,basic,higher,additional,tax,ni,total,advance,balance,january:Math.max(0,balance+advance),net:income-expenses-total}
}

export const period=y=>[y+'-04-06',(+y+1)+'-04-05']
export function validDate(s,y){
  const [a,b]=period(y)
  return typeof s==='string'&&s>=a&&s<=b&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
}
export function totals(rows){
  const t={income:0,expense:0,allowed:0}
  for(const r of rows){
    t[r.kind]+=r.amount
    if(r.kind==='expense') t.allowed+=Math.round(r.amount*r.percent/100)
  }
  return t
}
export function months(rows,y){
  return Array.from({length:12},(_,i)=>{
    const start=new Date(Date.UTC(+y,i+3,6)),end=new Date(Date.UTC(+y,i+4,6))
    const match=rows.filter(r=>Date.parse(r.date)>=start&&Date.parse(r.date)<end)
    return {...totals(match),label:start.toLocaleString('en-GB',{month:'short',timeZone:'UTC'})}
  })
}
