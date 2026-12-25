const openFiles=new Set(['/','/index.html','/fields.js','/access.js','/access.css','/main.css','/sw.js','/pattern.svg','/emblem192.png','/emblem512.png','/emblem64.png','/demo-gate.jpg','/app.webmanifest'])
// Expose only the founding names for selection, never the directory's other fields.
const houseNames=houses.map(([name])=>name)
async function digest(value){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('')
}
async function access(req,db,user,email,admin,path){
 const get=req.method==='GET'
 if(!user)return fail(401)
 if(get&&path==='/api/access'){
  if(admin)return json({admin:true,state:'approved',email,houseNames})
  const row=await db.prepare('SELECT id,state,note,details,revision FROM membership WHERE account=?').bind(user).first()
  return json({email,houseNames:!row||row.state==='changes'?houseNames:undefined,state:row?.state||'new',caseId:row?.id,note:row?.note,revision:row?.revision,profile:row?JSON.parse(row.details):null})
 }
 if(get&&path==='/api/reviews'){
  if(!admin)return fail(403)
  const rows=await db.prepare("SELECT a.id,a.state,a.updated,a.note,a.revision,a.details,a.email,a.house,a.generation,(SELECT count(*) FROM membership b WHERE a.fingerprint=b.fingerprint AND a.id<>b.id) AS matches FROM membership a ORDER BY a.updated DESC").all()
  return json(rows.results.map(({details,...v})=>({...v,profile:JSON.parse(details)})))
 }
 if(req.method!=='POST'||req.headers.get('x-zsa-request')!=='1'||!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return fail(403)
 const raw=await req.text()
 if(raw.length>12000)return fail(413)
 let body
 try{body=JSON.parse(raw)}catch{return fail(400)}
 if(!body||typeof body!=='object')return fail(400)
 const now=Date.now()
 if(path==='/api/access'){
  if(admin||!email||body.consent!==true)return fail(403)
  const issue=enrollmentIssue(body.profile,houseNames)
  if(issue)return json({issue},422)
  const p=Object.fromEntries(enrollmentFields.flat().filter(([key])=>parentApplies(key,body.profile.branch)).map(([key])=>[key,(body.profile[key]||'').trim()]))
  const fingerprint=await digest([p.first,p.last,p.birth].join('').toLowerCase().replace(/[^\p{L}0-9]/gu,''))
  const details=JSON.stringify(p)
  const result=await db.prepare(`INSERT INTO membership(account,email,state,details,fingerprint,revision,updated)
  VALUES(?,?,'pending',?,?,1,?) ON CONFLICT(account) DO UPDATE SET state='pending',email=excluded.email,details=excluded.details,fingerprint=excluded.fingerprint,revision=membership.revision+1,updated=excluded.updated,note='' WHERE membership.state='changes' AND membership.revision=?`).bind(user,email,details,fingerprint,now,Number(body.revision)||0).run()
  return result.meta.changes?json({state:'pending'}):fail(409)
 }
 if(!admin)return fail(403)
 const {id,revision,state,house,generation}=body
 if(!Number.isSafeInteger(id)||!Number.isSafeInteger(revision)||!['approved','changes','suspended'].includes(state))return fail(400)
 const note=String(body.note||'').trim().slice(0,400),evidence=String(body.evidence||'').trim().slice(0,400)
 const approve=state==='approved'
 if(approve&&(body.checked!==true||evidence.length<8||!Number.isInteger(house)||house<1||house>61||!Number.isInteger(generation)||generation<2||generation>20))return fail(422)
 if(!approve&&note.length<5)return fail(422)
 const res=await db.prepare(`UPDATE membership SET state=?,revision=revision+1,updated=?,note=?,reviewed_by=?,house=?,generation=?,evidence=? WHERE id=? AND revision=? AND account<>? AND state IN (?,?)`).bind(state,now,note,user,approve?house:null,approve?generation:null,evidence,id,revision,user,state==='suspended'?'approved':'pending',state==='suspended'?'approved':'suspended').run()
 return res.meta.changes?json({ok:true}):fail(409)
}
