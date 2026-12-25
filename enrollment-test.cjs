const fs=require('fs'),vm=require('vm'),assert=require('assert')
const div={style:{},focus(){},elements:{status:{value:'Employed'},profession:{parentNode:{firstChild:{}}}}}
const ctx={assert,document:{getElementById:()=>div,documentElement:{},querySelector:()=>div,querySelectorAll:()=>[]},localStorage:{getItem:()=>null},window:{addEventListener(){}},navigator:{},scrollTo(){},location:{hash:''},finishLaunch(){},fetch:async()=>({ok:true,json:async()=>({state:'new'})})}
const s=fs.readFileSync('public/fields.js','utf8')+'\n'+fs.readFileSync('public/access.js','utf8').replace('load().finally(finishLaunch)','')
vm.runInNewContext(s+`
for(ha of [true,false]){
 account={state:'new',email:'test@example.com'}
 welcome();assert(root.innerHTML.includes('data-go="signup"'));assert(root.innerHTML.includes('data-go="login"'))
 values={first:'Amina',last:'Example',birth:'1998-12-20',house:'House',branch:'Mother',father:'Parent A',mother:'Parent B',grandparent:'Example',relative:'Grandma',relation:'Grandmother',country:'Nigeria',city:'Kano',language:'Hausa',status:'Student',profession:'Accounting',career:'<test>'}
 assert.equal(enrollmentIssue(values),null)
 for(step=0;step<5;step++){
  signup()
  assert(root.innerHTML.includes(l(...enrollmentSteps[step])))
  if(step<4)for(let [k] of enrollmentFields[step])assert(root.innerHTML.includes('name="'+k+'"'))
  else assert(root.innerHTML.includes('&lt;test&gt;')&&root.innerHTML.includes('name="consent"'))
 }
 queue=[{state:'pending',profile:values,matches:1}]
 reviewPage();assert(root.innerHTML.includes('name="checked"'))
 account={state:'pending',profile:values}
 welcome();assert(!root.innerHTML.includes('data-go="signup"'))
}`,ctx)
console.log('English and Hausa signup screens passed')
const store=new Map(),destinations=[]
Object.assign(ctx,{AbortSignal,history:{replaceState(){}},sessionStorage:{setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k),removeItem:k=>store.delete(k)}})
ctx.location.assign=x=>destinations.push(x)
ctx.location.replace=ctx.location.assign
ctx.document.querySelector=k=>k==='#apply'?null:div
div.querySelectorAll=()=>[]
const family=fs.readFileSync('public/family.html','utf8')
const entry=family.match(/<script>([^]*?)<\/script>/)[1]
assert(!family.includes('id="launch"'))
assert(fs.readFileSync('public/index.html','utf8').includes('id="launch"'))
;(async()=>{
 const click=go=>div.onclick({target:{closest:()=>({dataset:{go}})}})
 for(const state of ['new','pending','changes','suspended','approved']){
  ctx.fetch=async()=>({ok:true,json:async()=>({state,email:'member@example.com'})})
  await vm.runInNewContext('load()',ctx)
  assert(div.innerHTML.includes('Continue with Google'))
  if(state==='pending')assert(div.innerHTML.includes('Application received'))
  if(state!=='changes')await click('login')
  assert.equal(destinations.length,state==='approved'?1:0)
 }
 assert.equal(destinations[0],'/family.html#Home')
 vm.runInNewContext(entry,{location:ctx.location,sessionStorage:ctx.sessionStorage})
 assert.equal(destinations.length,1)
 vm.runInNewContext(entry,{location:ctx.location,sessionStorage:ctx.sessionStorage})
 assert.equal(destinations[1],'/')
 console.log('Entry, pending review, approval and restart passed')
})().catch(e=>{console.error(e);process.exitCode=1})
