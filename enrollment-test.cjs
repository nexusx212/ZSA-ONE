const fs=require('fs'),vm=require('vm'),assert=require('assert')
const div={style:{},focus(){},elements:{branch:{},status:{value:'Employed'},profession:{parentNode:{firstChild:{}}}}}
const parentsBox={}
const ctx={assert,parentsBox,document:{getElementById:id=>id==='parents'?parentsBox:div,documentElement:{},querySelector:()=>div,querySelectorAll:()=>[]},localStorage:{getItem:()=>null},window:{addEventListener(){}},navigator:{},scrollTo(){},location:{hash:''},finishLaunch(){},fetch:async()=>({ok:true,json:async()=>({state:'new'})})}
const s=fs.readFileSync('public/fields.js','utf8')+'\n'+fs.readFileSync('public/access.js','utf8').replace('load().finally(finishLaunch)','')
vm.runInNewContext(s+`
for(ha of [true,false]){
 account={state:'approved',admin:true,email:'admin@example.com'}
 welcome();assert(!root.innerHTML.includes('data-go="reviews"'));assert(root.innerHTML.includes('data-go="login"'))
 account={state:'new',email:'test@example.com',houseNames:Array.from({length:61},(_,i)=>'House '+(i+1))}
 welcome();assert(root.innerHTML.includes('data-go="signup"'));assert(root.innerHTML.includes('data-go="login"'))
 values={first:'Amina',last:'Example',birth:'1998-12-20',house:'House 6 · ZSA-H006',branch:'Both parents',father:'Parent A',mother:'Parent B',grandparent:'Example',relative:'Grandma',relation:'Grandmother',country:'Nigeria',city:'Kano',language:'Hausa',status:'Student',profession:'Accounting',career:'<test>'}
 assert.equal(enrollmentIssue(values,account.houseNames),null)
 const initial={...values}
 step=1
 values.house='ZSA-H006'
 values.branch=''
 signup()
 assert.equal((root.innerHTML.match(/<option value="House /g)||[]).length,61)
 assert(root.innerHTML.includes('value="House 6 · ZSA-H006" selected'))
 assert(!root.innerHTML.includes('name="mother"')&&!root.innerHTML.includes('name="father"'))
 const controls=root.elements
 for(const [branch,father,mother] of [['Father',true,false],['Both parents',true,true],['Mother',false,true],['Father',true,false],['',false,false]]){
  controls.branch.value=branch
  controls.branch.onchange()
  assert.equal(parentsBox.innerHTML.includes('name="father" required'),father)
  assert.equal(parentsBox.innerHTML.includes('name="mother" required'),mother)
  assert.equal(enrollmentIssue({...initial,branch,father:father?'Parent A':'',mother:mother?'Parent B':''},account.houseNames),branch?null:'branch')
 }
 values=initial
 for(step=0;step<5;step++){
  signup()
  assert(root.innerHTML.includes(l(...enrollmentSteps[step])))
  if(step<4)for(let [k] of enrollmentFields[step])assert(root.innerHTML.includes('name="'+k+'"'))
  else assert(root.innerHTML.includes('&lt;test&gt;')&&root.innerHTML.includes('name="consent"'))
 }
 assert(root.innerHTML.includes('name="shareTree"'))
 assert(reviewHouse(values).includes('value="6" selected'))
 queue=[{id:1,state:'approved',profile:values,house:6,generation:3},{id:2,state:'approved',profile:values,house:6,generation:2},{id:3,state:'approved',profile:values,house:61,generation:2}]
 const parentHTML=parentEditor(queue[0])
 assert(parentHTML.includes('value="2"')&&!parentHTML.includes('value="3"'))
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
