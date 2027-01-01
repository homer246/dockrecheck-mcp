import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const files = {currency:'USD',asOf:'2026-12-14',days:30}
for (const name of ['invoice','rates','orders','credits']) {
  files[name] = readFileSync(new URL('./examples/'+name+'.csv',import.meta.url),'utf8')
}
const messages = [
  {id:1,method:'initialize',params:{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'smoke',version:'1'}}},
  {method:'notifications/initialized'},
  {id:2,method:'tools/list'},
  {id:3,method:'tools/call',params:{name:'audit_sample',arguments:{}}},
  {id:4,method:'tools/call',params:{name:'audit_invoice',arguments:files}},
  {id:5,method:'tools/call',params:{name:'list_audits',arguments:{}}}
]
const run = spawnSync(process.execPath,[fileURLToPath(new URL('./server/index.js',import.meta.url))],{
  input:messages.map(m=>JSON.stringify({jsonrpc:'2.0',...m})).join('\n')+'\n',
  encoding:'utf8',timeout:10000
})
assert.equal(run.status,0,run.error?.message||run.stderr)
const replies = run.stdout.trim().split('\n').map(line=>JSON.parse(line))
assert.deepEqual(replies.map(r=>r.id),[1,2,3,4,5])
assert.equal(replies[0].result.serverInfo.name,'dockrecheck')
assert.equal(replies[1].result.tools.length,8)
assert.ok(replies[1].result.tools.every(tool=>tool.annotations.readOnlyHint))
const [builtIn,report,history] = replies.slice(2).map(({result})=>JSON.parse(result.content[0].text))
const {sample,...expected} = builtIn
assert.equal(sample,true)
assert.deepEqual(report,expected)
assert.deepEqual([report.total,report.disputed,report.pendingCredit,report.needsReview],[12480,696,280,1])
assert.deepEqual(report.rows.filter(r=>r.status==='dispute').map(r=>r.diff),[360,240,96])
assert.equal(report.credits.find(c=>c.status==='overdue').balance,200)
assert.equal(history.count,0)
console.log('Sample verified. USD 696 to review, USD 280 outstanding, USD 200 overdue.')

// Fictional gross receiving charges. The billing period determines the allowance.
assert.equal(replies[0].result.serverInfo.version,'1.2.0')
const receipt = (ref,date,qty) => ({invoice:ref,date,fee:'Receiving',qty,amount:qty*30})
const pair = [receipt('A','2026-12-01',4),receipt('A','2026-12-02',8)]
const month = 'fee,rate,free,scope\nReceiving,30,3,month'
const cases = [
  [pair,month,90,0],
  [pair,month.replace('month','invoice'),90,0],
  [pair,month.replace('month','line'),180,0],
  [pair,'fee,rate,monthly included hours\nReceiving,30,3',90,0],
  [[pair[0],receipt('B','2027-01-01',8)],month,180,0],
  [[pair[0],receipt('B','2027-12-01',8)],month,180,0],
  [[pair[0],receipt('B','2026-12-02',8)],month,90,0],
  [[pair[0],receipt('B','2026-12-02',8)],month.replace('month','invoice'),180,0],
  [pair,'fee,rate,included hours\nReceiving,30,3',0,2],
  [[pair[0],{...pair[1],date:''}],month,0,2],
  [[pair[0],{...pair[1],amount:150}],month,0,2],
  [[pair[0],pair[0]],month,0,2]
]
const requests = cases.map(([invoice,rates],id)=>({id:id+10,method:'tools/call',params:{name:'audit_invoice',arguments:{invoice,rates}}}))
const child = spawnSync(process.execPath,[fileURLToPath(new URL('./server/index.js',import.meta.url))],{
  input:[...messages.slice(0,2),...requests].map(m=>JSON.stringify({jsonrpc:'2.0',...m})).join('\n')+'\n',
  encoding:'utf8',timeout:10000
})
assert.equal(child.status,0,child.error?.message||child.stderr)
const results = child.stdout.trim().split('\n').map(line=>JSON.parse(line)).slice(1)
assert.equal(results.length,cases.length)
for(const [i,r] of results.entries()){
  assert.equal(r.id,10+i)
  assert.ok(!r.result.isError)
  const data=JSON.parse(r.result.content[0].text)
  assert.deepEqual([data.disputed,data.needsReview],cases[i].slice(2))
}
console.log('Shared hours verified. 12 synthetic checks passed for billing periods, missing evidence and duplicates.')
