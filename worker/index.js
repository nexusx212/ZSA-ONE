const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=status=>json({error:status},status)
async function chat(req,url,db){
 const user=req.headers.get('oai-authenticated-user-id')
 if(!user)return fail(401)
 if(!db)return fail(503)
 const post=req.method==='POST'
 if(!post&&req.method!=='GET')return fail(405)
 if(post&&(!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('x-zsa-chat')!=='1'||req.headers.get('sec-fetch-site')==='cross-site'))return fail(403)
 const input=post?await req.json().catch(()=>null):{}
 if(!input||typeof input!=='object')return fail(400)
 const code=url.searchParams.get('country')
 if(!code&&!post){
 const rows=(await db.prepare('SELECT code,created FROM rooms ORDER BY created DESC').all()).results
 return json({rooms:[...new Set([...rows.map(r=>r.code),...baseRooms])]})
 }
 if(!countries.includes(code))return fail(400)
 const now=Date.now()
 if(post&&input.action==='create'){
 await db.prepare('INSERT OR IGNORE INTO rooms(code,created) VALUES (?,?)').bind(code,now).run()
 return json({code})
 }
 if(!baseRooms.includes(code)&&!await db.prepare('SELECT code FROM rooms WHERE code=?').bind(code).first())return fail(404)
 if(post){
 if(input.action==='delete'){
 if(!Number.isSafeInteger(input.id))return fail(400)
 let result=await db.prepare('DELETE FROM messages WHERE id=? AND sender=? AND country=?').bind(input.id,user,code).run()
 return result.meta.changes?json({ok:true}):fail(404)
 }
 const body=typeof input.body==='string'?input.body.trim():''
 if(input.action!=='send'||!body||body.length>2000||typeof input.nonce!=='string'||!/^[a-zA-Z0-9-]{12,60}$/.test(input.nonce))return fail(400)
 if(input.reply!=null&&(!Number.isSafeInteger(input.reply)||!await db.prepare('SELECT id FROM messages WHERE id=? AND country=?').bind(input.reply,code).first()))return fail(409)
 let name=req.headers.get('oai-authenticated-user-full-name')||''
 if(req.headers.get('oai-authenticated-user-full-name-encoding')==='percent-encoded-utf-8')try{name=decodeURIComponent(name)}catch{name=''}
 const label=(name.includes('@')?'':name.trim().split(/\s/)[0].slice(0,30))||'Member'
 const token=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(user))
 const suffix=Array.from(new Uint8Array(token).slice(0,3),v=>v.toString(16).padStart(2,'0')).join('')
 if((await db.prepare('SELECT count(*) AS n FROM messages WHERE sender=? AND sent>?').bind(user,now-60000).first()).n>=30)return fail(429)
 await db.prepare('INSERT OR IGNORE INTO messages(country,sender,label,content,sent,nonce,reply) VALUES(?,?,?,?,?,?,?)').bind(code,user,label+' · '+suffix,body,now,input.nonce,input.reply??null).run()
 return json({ok:true})
 }
 const before=Number(url.searchParams.get('before')||Number.MAX_SAFE_INTEGER)
 if(!Number.isSafeInteger(before))return fail(400)
 const rows=(await db.prepare('SELECT m.id,m.label,m.content,m.sent,m.sender=? AS mine,q.content AS quote,q.label AS author FROM messages m LEFT JOIN messages q ON q.id=m.reply AND q.country=m.country WHERE m.country=? AND m.id<? ORDER BY m.id DESC LIMIT 61').bind(user,code,before).all()).results
 return json({more:rows.length>60,items:rows.slice(0,60).reverse()})
}
export default {async fetch(request,env){
 const url=new URL(request.url)

 const path=url.pathname,user=request.headers.get('oai-authenticated-user-id'),email=(request.headers.get('oai-authenticated-user-email')||'').trim().toLowerCase()
 const ownerEmail=!!user&&!!email&&email===env.ZSA_OWNER_EMAIL?.trim().toLowerCase()
 try{
 let admin=false
 if(user&&!openFiles.has(path)){
   if(ownerEmail)await env.DB.prepare("INSERT OR IGNORE INTO association_owner(slot,account) VALUES(1,?)").bind(user).run()
   admin=(await env.DB.prepare("SELECT account FROM association_owner WHERE slot=1").first())?.account===user
 }
 if(path==='/api/access'||path==='/api/reviews')return await access(request,env.DB,user,email,admin,path)
 if(!openFiles.has(path)){
  if(!user)return fail(401)
  if(!admin){
   const row=await env.DB.prepare("SELECT id,details,house,generation FROM membership WHERE account=? AND state='approved'").bind(user).first()
   if(!row)return path==='/family.html'?Response.redirect(url.origin+'/',302):fail(403)
   if(path==='/member-placeholder.svg'||path.endsWith('.pdf'))return fail(403)
   if(path==='/member.js'){
     const p=JSON.parse(row.details)
     const member={name:[p.first,p.middle,p.last].filter(Boolean).join(' '),...(p.branch==='Mother'?{mother:p.mother}:{father:p.father}),house:row.house-1,generation:row.generation,number:'ZSA-'+String(100000+row.id).padStart(6,'0'),birth:p.birth}
     return new Response('window.familyProfile='+JSON.stringify(member)+';window.memberBirth=window.familyProfile.birth',{headers:{'Content-Type':'application/javascript','Cache-Control':'private, no-store'}})
   }
  }
 }
 if(path==='/api/tree')return await readTree(request,env.DB,url,user)
 }catch{return fail(503)}
 if(url.pathname==='/api/chat'){
 try{return await chat(request,url,env.DB)}catch{return fail(503)}
 }
 const file=assets[url.pathname==='/'?'/index.html':url.pathname]
 if(!Array.isArray(file))return new Response('Not found',{status:404})
 return new Response(Uint8Array.from(atob(file[1]),c=>c.charCodeAt(0)),{headers:{'Content-Type':file[0],...(file[0]==='application/pdf'?{'Content-Disposition':'attachment; filename="'+url.pathname.slice(1)+'"'}:{}),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
}}
