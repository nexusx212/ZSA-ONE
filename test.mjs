import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import worker from './dist/server/index.js'
const sql=new DatabaseSync(':memory:')
sql.exec(fs.readFileSync('drizzle/0000_country_chat.sql','utf8'))
const DB={prepare(s){let p=sql.prepare(s),a=[];return {bind(...v){a=v;return this},first(){return p.get(...a)},all(){return {results:p.all(...a)}},run(){return {meta:p.run(...a)}}}}}
sql.exec(fs.readFileSync('drizzle/0001_membership.sql','utf8'))
const ownerEmail='owner@example.test'
assert(ownerEmail)
async function route(path,user='one',payload,expect=200){
 const headers=user?{'oai-authenticated-user-id':user,'oai-authenticated-user-email':user==='owner'?ownerEmail:user+'@example.org'}:{}
 const req=new Request('https://example.test/'+path,{headers:{...headers,'content-type':'application/json','x-zsa-request':'1'},...(payload?{method:'POST',body:JSON.stringify(payload)}:{})})
 const r=await worker.fetch(req,{DB,ZSA_OWNER_EMAIL:ownerEmail});assert.equal(r.status,expect,path+' '+user+' '+r.status)
 return r
}
assert.equal((await (await route('api/access','owner')).json()).admin,true)
for(let path of ['houses.js','identity.js','api/chat','api/reviews','member.js','member-placeholder.svg','ZSA-Bank-Sample-2026-Q3-en.pdf']){
 await route(path,null,null,401);await route(path,'one',null,403)
}
await route('family.html','one',null,302)
const names=(await (await route('api/access','one')).json()).houseNames
assert.equal(names.length,61)
assert.equal(new Set(names).size,61)
assert(names.every(n=>typeof n==='string'&&n.length>0))
const profile={first:'Test',last:'Member',birth:'1999-02-12',house:names[5]+' · ZSA-H006',branch:'Mother',father:'Test Parent',mother:'Test Mother',grandparent:'Example Elder',relative:'Another Relative',relation:'Aunt',country:'Nigeria',city:'Kano',language:'Hausa',status:'Employed',profession:'Engineer'}
for(const changes of [{house:'invented'},{house:names[0]+' · ZSA-H061'},{branch:''},{mother:''},{branch:'Father',father:''},{branch:'Both parents',mother:''},{branch:'Both parents',father:''},{birth:'2020-01-01'},{birth:'2000-02-31'},{profession:''},{relative:''},{phone:'abc'}])await route('api/access','one',{profile:{...profile,...changes},consent:true},422)
await route('api/access','one',{profile,consent:false},403)
for(let user of ['one','two','both']){
 profile.branch=user==='one'?'Mother':user==='two'?'Father':'Both parents'
 await route('api/access',user,{profile,consent:true,admin:true,state:'approved'})
 await route('api/access',user,{profile,consent:true},409)
 await route('api/chat',user,null,403)
 let {caseId,state,profile:saved,houseNames}=await (await route('api/access',user)).json()
 assert.equal(houseNames,undefined)
 assert.equal(saved.house,profile.house)
 assert.equal(saved.father,user==='one'?undefined:'Test Parent')
 assert.equal(saved.mother,user==='two'?undefined:'Test Mother')
 assert.equal(state,'pending')
 let decision={id:caseId,revision:1,state:'approved',house:6,generation:3,evidence:'Verified independently for test',checked:true}
 await route('api/reviews',user,decision,403)
 await route('api/reviews','owner',{...decision,checked:false},422)
 await route('api/reviews','owner',{...decision,state:'changes',note:'Check your names'})
 assert.deepEqual((await (await route('api/access',user)).json()).houseNames,names)
 await route('api/access',user,{profile:saved,consent:true,revision:2})
 await route('api/reviews','owner',decision,409)
 await route('api/reviews','owner',{...decision,revision:3})
 await route('family.html',user)
 await route('member-placeholder.svg',user,null,403)
 const memberScript=await (await route('member.js',user)).text()
 assert(memberScript.includes('Test Member'))
 assert(memberScript.includes(user==='one'?'"mother":"Test Mother"':'"father":"Test Parent"'))
}
assert.equal((await (await route('api/reviews','owner')).json())[0].matches,2)
async function api(country='',body,user='one',status=200){
let r=await worker.fetch(new Request('https://example.test/api/chat?country='+country,{headers:{'x-zsa-chat':'1','content-type':'application/json',...(user?{'oai-authenticated-user-id':user}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})}),{DB})
assert.equal(r.status,status);return r.json()}
await api('',null,null,401)
await api('ZZ',{action:'create'},'one',400)
for(let i=0;i<2;i++)await api('JP',{action:'create'})
assert.equal((await api()).rooms.filter(c=>c==='JP').length,1)
let send={action:'send',body:'hello',nonce:crypto.randomUUID()}
await api('JP',send);await api('JP',send)
let b=await api('JP',null,'two')
assert.equal(b.items.length,1);assert.equal(b.items[0].mine,0)
assert.equal((await api('GB')).items.length,0)
await api('GB',{...send,reply:1},'two',409)
await api('JP',{...send,body:'reply',reply:1},'two')
assert.equal((await api('JP')).items[1].quote,'hello')
await api('JP',{action:'delete',id:1},'two',404)
await api('JP',{action:'delete',id:1})
assert.equal((await api('JP')).items[0].quote,null)
for(let f of fs.readdirSync('public')){
let r=await worker.fetch(new Request('https://example.test/'+f,{headers:{"oai-authenticated-user-id":"owner"}}),{DB})
if(f.endsWith('.pdf')){assert.equal(r.headers.get('Content-Type'),'application/pdf');assert.ok(r.headers.get('Content-Disposition').includes(f))}
assert.deepEqual(Buffer.from(await r.arrayBuffer()),fs.readFileSync('public/'+f))}
console.log('All chat and asset checks passed')
await route('api/reviews','owner',{id:1,state:'suspended',revision:4,note:'Test suspension'})
await route('api/chat','one',null,403)
await route('houses.js','one',null,403)
console.log('Membership checks passed')

await route('api/tree',null,null,401)
await route('api/tree?house=6','one',null,403)
await route('api/tree?house=62','owner',null,400)
await route('api/tree?house=6','owner',{},405)
const tree=async n=>(await (await route('api/tree?house='+n,'two')).json()).members
const counts=async ()=>(await (await route('api/tree','owner')).json()).counts
assert.equal((await counts())[6],2)
assert.equal((await tree(6)).filter(m=>m.mine).length,1)
assert.deepEqual(await tree(61),[])
assert(!(await tree(6)).some(m=>m.father||m.mother))
async function enroll(user,house,generation,share=true){
 const record={...profile,first:user,house:names[house-1]+' · ZSA-H'+String(house).padStart(3,'0'),branch:'Both parents',links:{father:1},phone:'+2340000000000'}
 await route('api/access',user,{profile:record,consent:true,treeConsent:share})
 const {caseId:id}=await (await route('api/access',user)).json()
 await route('api/tree',user,null,403)
 assert(!(await tree(house)).some(m=>m.id===id))
 const decision={id,revision:1,state:'approved',house,generation,evidence:'Checked with test elder',checked:true}
 await route('api/reviews','owner',{...decision,house:1},422)
 await route('api/reviews','owner',decision)
 return id
}
const existing=await tree(6)
const dad=existing.find(m=>m.mine).id,mom=existing.find(m=>!m.mine).id
const child=await enroll('Child',6,4)
const other=await enroll('Other',61,3)
const before=(await tree(6)).find(m=>m.id===child)
assert.deepEqual(before.father,{name:'Test Parent'})
assert.deepEqual(before.mother,{name:'Test Mother'})
assert.equal(before.grandparent,'Example Elder')
assert(!/email|Example ElderX|Another Relative|234000|Engineer|1999|fingerprint|account|evidence|Other Member/.test(JSON.stringify(await tree(6))))
const req={id:child,state:'links',revision:2,links:{father:dad,mother:mom},checked:true}
await route('api/reviews','two',req,403)
for(const links of [{father:1},{father:other},{father:child},{father:dad,mother:dad},{father:999},{other:3}])await route('api/reviews','owner',{...req,links},422)
await route('api/reviews','owner',req)
await route('api/reviews','owner',req,409)
const linked=(await tree(6)).find(m=>m.id===child)
assert.deepEqual(linked.father,{id:dad})
assert.deepEqual(linked.mother,{id:mom})
assert.equal((await counts())[61],1)
await route('api/reviews','owner',{id:mom,state:'suspended',revision:4,note:'Test suspension'})
const after=await tree(6)
assert.equal(after.length,2)
assert(!after.find(m=>m.id===child).mother)
assert(!after.some(m=>m.id===mom))
console.log('House tree privacy, approval, parent links and suspension passed')
