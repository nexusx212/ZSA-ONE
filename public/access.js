'use strict'
const root=document.getElementById('gate')
let ha=localStorage.getItem('gateLang')==='ha',account={},values={},step=0,view='welcome',busy=false,queue=[]
const l=(en,hu)=>ha?hu:en,escapeText=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(id,title,style='link')=>'<button type="button" data-go="'+id+'" class="'+style+'">'+title+'</button>'
const message=()=>'<div id="problem" role="alert" tabindex="-1"></div>'
const topbar=()=>'<div class="gateNav">'+button('home','ZSA One')+button('lang',ha?'English':'Hausa')+'</div>'
const actions=(content)=>'<div class="accessActions">'+content+'</div>'
function warn(text){const element=document.querySelector('#problem');if(element){element.textContent=text;element.focus()}}
function pageForm(html){root.innerHTML='<section class="gateForm"><div class="gateContent">'+topbar()+html+'</div></section>';scrollTo(0,0)}
async function call(path,body){
 const res=await fetch('/api/'+path,{cache:'no-store',signal:AbortSignal.timeout(16000),...(body?{method:'POST',headers:{'content-type':'application/json','x-zsa-request':'1'},body:JSON.stringify(body)}:{})})
 if(!res.ok)throw Error(String(res.status))
 return res.json()
}
function welcome(){
 view='welcome'
 const approved=account.state==='approved'
 const status=account.state==='pending'?l('Pending family review','Ana jiran tantancewa'):account.state==='changes'?l('Corrections requested','Akwai gyara'):account.state==='suspended'?l('Access suspended','An dakatar da shiga'):''
 const apply=account.state==='new'||account.admin
 const pending=account.state==='pending'
 const heading=pending?l('Application received','An karɓi buƙatarka'):status||l('Welcome to ZSA One','Barka da zuwa ZSA One')
 const intro=pending?l('Your House and family connection are being verified. Check back here to enter once approved.','Ana tantance gidanka da dangantakarka. Ka dawo nan bayan amincewa.'):status?escapeText(account.note):approved?l('Log in to open your family dashboard.','Shiga don buɗe shafin iyalinka.'):l('Log in as a member or sign up for family verification.','Shiga a matsayin memba ko yi rajista don tantancewa.')
 root.innerHTML='<div class="gateShell"><section class="gateBrand"><img src="emblem512.png" alt="ZSA Demo Association"><h1>ZSA <em>One</em></h1><p>'+l('One Family. Every Generation.','Iyali ɗaya. Kowane zamani.')+'</p></section><section class="gateContent"><div class="gateNav"><span>ZSA Demo Association</span>'+button('lang',ha?'English':'Hausa')+'</div><h2>'+heading+'</h2><p>'+intro+'</p>'+
 (status?'<small>'+l('Application','Buƙata')+' #'+escapeText(account.caseId)+'</small>':'')+
 '<div class="identityRow"><span aria-hidden="true">'+escapeText(account.email?.[0]?.toUpperCase()||'•')+'</span><div><small>'+l('ChatGPT account','Asusun ChatGPT')+'</small>'+escapeText(account.email)+'</div><a href="/signout-with-chatgpt?return_to=%2F" target="_top">'+l('Sign out','Fita')+'</a></div>'+
 (account.state==='changes'?button('signup',l('Correct application','Gyara bayanai'),'primary wide'):button('login',(status?l('Check status','Duba matsayi'):l('Log in','Shiga'))+' <span aria-hidden="true">→</span>','primary wide'))+
 (apply?button('signup',l('Sign up','Yi rajista'),'soft wide'):account.profile&&account.state!=='changes'?button('profile',l('View my details','Duba bayanaina'),'soft wide'):'')+
 message()+
 '<details class="googleHelp"><summary>'+l('Google sign-in via ChatGPT','Shiga da Google ta ChatGPT')+'</summary><p>'+l('Sign out here, then choose “Continue with Google” on the ChatGPT sign-in screen. Use the account linked to your invitation.','Fita daga nan, sannan zaɓi “Continue with Google” a shafin shiga na ChatGPT. Yi amfani da asusun da aka gayyata.')+'</p><a href="/signout-with-chatgpt?return_to=%2F" target="_top">'+l('Sign out and switch accounts','Fita don sauya asusu')+' ↗</a></details>'+
 (account.admin?button('reviews',l('Review applications','Tantance buƙatu'),'link wide'):'')+'</section></div>'
}
function enterPlatform(){
 try{sessionStorage.setItem('zsaEntry',String(Date.now()+60000))}catch{}
 location.assign('/family.html'+(/^#[a-zA-Z0-9-]+$/.test(location.hash)&&!['#review','#signup'].includes(location.hash)?location.hash:'#Home'))
}
const tips=()=>[
 l('Self-registration is for adults aged 18 or older. A guardian should contact the association for a child.','Rajistar kai ga masu shekaru 18 ko fiye ce. Waliyyi ya tuntuɓi ƙungiya don yaro.'),
 l('Trace your link through either parent. Give a relative’s name with permission. Do not include ID documents or phone numbers here.','Bayyana dangantaka ta uba ko uwa. Ka nemi izinin danginka kafin rubuta sunansa. Kada ka saka takardu ko lambar waya a nan.'),
 l('Your account email is used for contact. A phone number is optional. No street address is needed.','Za a yi amfani da imel ɗinka. Ba dole sai ka saka waya ko adireshin gida ba.'),
 l('Choose the option that fits you today. Students and apprentices can enter a subject or trade.','Zaɓi abin da ya dace da kai yanzu. Ɗalibai su rubuta fannin karatu ko sana’a.'),
 l('Check spelling, dates and family connections before sending.','Duba rubutu da kwanakin wata da dangantaka kafin aikawa.')]
function parentInputs(){
 return enrollmentFields[1].filter(([key])=>['father','mother'].includes(key)&&parentApplies(key,values.branch)).map(field).join('')
}
function signupField(def){
 if(def[0]==='father')return '<div id="parents" class="span2" aria-live="polite">'+parentInputs()+'</div>'
 if(def[0]==='mother')return ''
 return field(def)
}
function field([key,en,hu,type,required]){
 if(type==='house'){
  const saved=String(values.house||'').trim().toLowerCase()
  const options=account.houseNames.map((name,i)=>{
   const label=houseOption(name,i)
   const match=[label,name,label.slice(-8)].some(v=>v.toLowerCase()===saved)
   return '<option value="'+escapeText(label)+'"'+(match?' selected':'')+'>'+escapeText(label)+'</option>'
  })
  return '<label class="span2">'+l(en,hu)+' *<select name="house" required><option value="">'+l('Select a founding House','Zaɓi gidan asali')+'</option>'+options.join('')+'</select></label>'
 }
 const val=escapeText(values[key]),attrs=' name="'+key+'" '+(required?'required ':'')+' maxlength="'+(type==='textarea'?400:100)+'"'
 const auto={first:'given-name',last:'family-name',middle:'additional-name',birth:'bday',country:'country-name',state:'address-level1',city:'address-level2',phone:'tel',employer:'organization'}
 const control=Array.isArray(type)?'<select'+attrs+'><option value="">'+l('Select…','Zaɓi…')+'</option>'+type.map(pair=>'<option value="'+escapeText(pair[0])+'" '+(values[key]===pair[0]?'selected':'')+'>'+l(...pair)+'</option>').join('')+'</select>':type==='textarea'?'<textarea'+attrs+'>'+val+'</textarea>':'<input type="'+type+'"'+attrs+' value="'+val+'" autocomplete="'+(auto[key]||'off')+'" '+(key==='birth'?'min="1900-01-01" max="'+new Date().toISOString().slice(0,10)+'"':key==='phone'?'placeholder="+234 …"':'')+'>'
 return '<label class="'+(type==='textarea'||key==='branch'?'span2':'')+'">'+l(en,hu)+(required?' *':'')+control+'</label>'
}
function summary(data,edit=false){
 return enrollmentFields.map((group,i)=>'<div class="reviewTitle"><h3>'+l(...enrollmentSteps[i])+'</h3>'+(edit?button('edit'+i,l('Edit','Gyara')):'')+'</div><div class="reviewGrid">'+group.filter(([key])=>data[key]&&parentApplies(key,data.branch)).map(([key,en,hu,type])=>{
 const choice=Array.isArray(type)&&type.find(a=>a[0]===data[key])
 return '<div><small>'+l(en,hu)+'</small>'+escapeText(choice?l(...choice):data[key])+'</div>'
 }).join('')+'</div>').join('')
}
function checkBox(name,label){return '<label class="accept"><input type="checkbox" required name="'+name+'">'+label+'</label>'}
function signup(){
 view='signup'
 const preview=account.admin
 pageForm('<progress max="5" value="'+(step+1)+'"></progress><small>'+l('Sign up','Rajista')+' · '+(step+1)+' / 5'+(preview?l(' · Admin preview',' · Gwajin mai gudanarwa'):'')+'</small><h2>'+l(...enrollmentSteps[step])+'</h2><p>'+tips()[step]+'</p><form id="apply">'+
 (step<4?'<small>'+l('* Required','* Dole ne a cika')+'</small>'+(step===2?'<p>'+escapeText(account.email)+'</p>':'')+'<div class="fieldset">'+enrollmentFields[step].map(signupField).join('')+'</div>':
 summary(values,true)+treePreview(values)+'<p>'+l('After approval, members can see your name, House, generation and family connections in the tree.','Bayan amincewa, membobi za su ga sunanka, gidanka, zamaninka da dangantakarka a bishiyar zuri’a.')+'</p><label class="accept"><input type="checkbox" name="shareTree">'+l('I have permission to show the names of my parents and grandparent to members.','An ba ni izinin nuna sunayen iyayena da kakana ga membobi.')+'</label><p>'+l('The association administrator will check your family link with House representatives and elders. This application is stored for membership review. Your contact and work details are not posted to the directory.','Mai gudanarwa zai tabbatar da dangantaka tare da wakilan gida da dattawa. Ana ajiye bayanan don tantancewa. Ba za a wallafa bayanan aiki ko tuntuɓa a kundin iyali ba.')+'</p>'+checkBox('consent',l('I confirm these details are accurate and consent to storage and family verification.','Na tabbatar bayanan gaskiya ne kuma na amince a adana su don tantancewa.')))+message()+actions(button('prev',step?l('Back','Baya'):l('Cancel','Soke'),'soft')+'<button class="primary">'+(step<4?l('Continue','Ci gaba'):preview?l('Finish preview','Gama gwaji'):l('Submit for review','Aika don tantancewa'))+'</button>')+'</form>')
 const form=document.querySelector('#apply')
 if(step===1){
  form.elements.branch.onchange=()=>{
   values.branch=form.elements.branch.value
   for(const key of ['father','mother']){
    if(!parentApplies(key,values.branch))delete values[key]
    else if(form.elements[key])values[key]=form.elements[key].value
   }
   document.getElementById('parents').innerHTML=parentInputs()
  }
 }
 if(step===3){
 const update=()=>{const required=['Employed','Self-employed','Business owner','Student','Apprentice'].includes(form.elements.status.value);form.elements.profession.required=required;form.elements.profession.parentNode.firstChild.textContent=l('Profession, trade or field of study','Aiki, sana’a ko fannin karatu')+(required?' *':'')}
 form.elements.status.onchange=update;update()
 }
 form.onsubmit=async e=>{
 e.preventDefault();if(busy)return
 capture()
 const key=enrollmentIssue(values,account.houseNames)
 if(key&&enrollmentFields[step]?.some(x=>x[0]===key)){
 warn(key==='birth'?l('Enter a valid birth date. Applicants must be 18 or older.','Shigar da ranar haihuwa. Shekaru 18 ko fiye kawai.'):l('Please check this field.','Duba wannan filin.'));form.elements[key].focus();return
 }
 if(step<4){step++;signup();return}
 if(preview){values={};welcome();return}
 await run(async()=>{await call('access',{profile:values,treeConsent:form.elements.shareTree.checked,consent:form.elements.consent.checked,revision:account.revision});values={};history.replaceState(null,"","/");await load(true)})
 }
}
function capture(){
 const f=document.querySelector('#apply')
 if(f&&step<4){
  for(const [k,v] of new FormData(f))values[k]=v.trim()
  for(const key of ['father','mother'])if(!parentApplies(key,values.branch))delete values[key]
 }
}
async function run(fn){
 if(busy)return;busy=true
 root.querySelectorAll('button').forEach(b=>b.disabled=true)
 try{await fn()}catch(err){warn(err.message==='409'?l('The record changed. Reload before continuing.','An canja bayanai. Sake buɗe shafin.'):l('Could not complete this request. Check the details and connection, then try again.','An kasa kammalawa. Duba bayanan da intanet sannan a sake gwadawa.'))}
 finally{busy=false;root.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
function treePreview(p){
 const line=(label,name)=>'<div><small>'+label+'</small><b>'+escapeText(name)+'</b></div>'
 return '<section class="treePreview"><h3>'+l('Your House tree','Bishiyar gidanka')+'</h3>'+
 line(l('House','Gida'),p.house)+
 (p.grandparent?line(l('Grandparent','Kaka'),p.grandparent):'')+
 ['father','mother'].filter(k=>parentApplies(k,p.branch)&&p[k]).map(k=>line(k==='father'?l('Father','Uba'):l('Mother','Uwa'),p[k])).join('')+
 line(l('You','Kai'),[p.first,p.middle,p.last].filter(Boolean).join(' '))+'</section>'
}
function reviewHouse(p){
 const names=account.houseNames||[]
 const options=names.map((name,i)=>{
  const label=houseOption(name,i)
  return '<option value="'+(i+1)+'" '+(p.house===label?'selected':'')+'>'+escapeText(label)+'</option>'
 })
 return '<label>'+l('Confirm founding House','Tabbatar da gidan asali')+'<select name="house" required><option value="">'+l('Select…','Zaɓi…')+'</option>'+options.join('')+'</select></label>'
}
function parentEditor(item){
 const candidates=queue.filter(q=>q.state==='approved'&&q.house===item.house&&q.generation===item.generation-1)
 const p=item.profile
 const info='<p>'+escapeText(account.houseNames[item.house-1])+' · G'+item.generation+'</p>'
 if(!candidates.length&&!Object.keys(p.links||{}).length)return info
 return info+'<div class="treePreview"><h3>'+l('Link approved parents','Haɗa iyayen da aka tantance')+'</h3><small>'+l('Choose only verified matches. Leave unregistered relatives unlinked.','Zaɓi waɗanda aka tabbatar kawai. Kada a haɗa wanda bai yi rajista ba.')+'</small>'+
 ['father','mother'].filter(k=>parentApplies(k,p.branch)).map(k=>{
  const options=candidates.map(c=>'<option value="'+c.id+'" '+(p.links?.[k]===c.id?'selected':'')+'>'+escapeText([c.profile.first,c.profile.middle,c.profile.last].filter(Boolean).join(' '))+' · #'+c.id+'</option>')
  return '<label>'+(k==='father'?l('Father','Uba'):l('Mother','Uwa'))+' · '+escapeText(p[k])+'<select name="'+k+'"><option value="">'+l('No account linked','Babu asusun da aka haɗa')+'</option>'+options.join('')+'</select></label>'
 }).join('')+checkBox('checked',l('I verified these family connections.','Na tabbatar da wannan dangantaka.'))+
 '<button class="soft" value="links">'+l('Save tree links','Ajiye haɗin zuri’a')+'</button></div>'
}

function reviewPage(){
 view='reviews'
 pageForm('<h2>'+l('Membership review','Tantance membobi')+'</h2><p>'+l('Confirm each relationship independently through a known representative and an elder. Record their confirmation before granting access.','Tuntuɓi sanannen wakili da dattijo don tabbatar da dangantaka kafin ba da izini.')+'</p>'+message()+
 (queue.length?queue.map((item,i)=>{
 const p=item.profile,active=item.state==='approved'
 return '<details><summary>'+escapeText(p.first+' '+p.last)+' · #'+item.id+'<small>'+escapeText(item.email)+' · '+escapeText(item.state)+'</small></summary>'+
 (item.matches?'<p class="warn">'+l('Possible duplicate. Check existing records first.','Akwai yiwuwar maimaitawa. Duba bayanai tukuna.')+'</p>':'')+
 summary(p)+'<form class="decision" data-index="'+i+'">'+
 (active?parentEditor(item):'<div class="fieldset">'+reviewHouse(p)+'<label>'+l('Generation (2–20)','Zamani (2–20)')+'<input type="number" min="2" max="20" name="generation" required></label></div><label>'+l('Private verification record','Bayanin tabbatarwa na sirri')+'<textarea name="evidence" required minlength="8" maxlength="400"></textarea></label>'+checkBox('checked',l('I confirmed the House, lineage and identity independently and checked for duplicates.','Na tabbatar da gida, zuri’a da mutum ta wata hanya kuma na duba maimaitawa.')))+
 '<label>'+l('Message to applicant','Saƙo ga mai nema')+'<input name="note" maxlength="400"></label>'+actions((active?'':'<button class="primary" value="approved">'+l('Approve','Amince')+'</button>')+'<button class="soft" formnovalidate value="'+(active?'suspended':'changes')+'">'+(active?l('Suspend access','Dakatar da shiga'):l('Request corrections','Nemi gyara'))+'</button>')+'<p role="alert"></p></form></details>'
 }).join(''):'<p>'+l('No applications yet.','Babu buƙatu tukuna.')+'</p>')+button('home',l('Back to login','Koma shafin shiga')))
 document.querySelectorAll('.decision').forEach(f=>f.onsubmit=ev=>{
 ev.preventDefault()
 const item=queue[Number(f.dataset.index)],state=ev.submitter.value,fields=Object.fromEntries(new FormData(f))
 if(state==='links'){
  const links={}
  for(const key of ['father','mother'])if(fields[key])links[key]=Number(fields[key])
  if(links.father&&links.father===links.mother){f.querySelector('[role=alert]').textContent=l('Select different parent accounts.','Zaɓi asusu daban ga kowane mahaifi.');return}
  return run(async()=>{await call('reviews',{state,id:item.id,revision:item.revision,links,checked:fields.checked==='on'});queue=await call('reviews');reviewPage();warn(l('Family links saved.','An ajiye haɗin zuri’a.'))})
 }
 if(state==='approved'&&account.houseNames.some((n,i)=>houseOption(n,i)===item.profile.house)&&houseOption(account.houseNames[fields.house-1],fields.house-1)!==item.profile.house){f.querySelector('[role=alert]').textContent=l('Request a correction if the selected House is wrong.','Nemi gyara idan ba a zaɓi gidan da ya dace ba.');return}
 if(state!=='approved'&&fields.note.trim().length<5){f.querySelector('[role=alert]').textContent=l('Enter a reason for the applicant.','Bayyana dalili ga mai nema.');return}
 run(async()=>{await call('reviews',{id:item.id,revision:item.revision,state,note:fields.note,house:Number(fields.house),generation:Number(fields.generation),checked:fields.checked==='on',evidence:fields.evidence});queue=await call('reviews');reviewPage();if(state==='approved')document.getElementById('problem').innerHTML=button('openHouse'+Number(fields.house),l('Approved · Open House tree','An amince · Buɗe bishiyar gida'),'soft')})
 })
}
function profile(){view='profile';pageForm('<h2>'+l('My application','Buƙatata')+'</h2>'+summary(account.profile)+button('home',l('Return','Komawa'),'primary'))}
root.onclick=e=>{
 const a=e.target.closest('[data-go]')?.dataset.go;if(!a||busy)return
 capture()
 if(a==='lang'){ha=!ha;document.documentElement.lang=ha?'ha':'en';localStorage.setItem('gateLang',ha?'ha':'en');return ({signup,profile,reviews:reviewPage,welcome})[view]()}
 if(a==='login')return run(async()=>{
 e.target.closest('[data-go]').textContent=l('Checking membership…','Ana tantancewa…')
 try{
 account=await call('access')
 }catch(err){welcome();throw err}
 if(account.state==='approved')return enterPlatform()
 welcome()
 if(account.state==='new')warn(l('Select Sign up to apply for family access.','Zaɓi Yi rajista don neman shiga.'))
 else warn(l('Status checked.','An duba matsayi.'))
 })
 if(a.startsWith('openHouse')&&account.admin){
  history.replaceState(null,'','/#house-'+Number(a.slice(9)))
  return enterPlatform()
 }
 if(a==='reviews')return run(async()=>{queue=await call('reviews');reviewPage()})
 if(a==='profile')return profile()
 if(a==='signup'){values={...account.profile};step=0;return signup()}
 if(a.startsWith('edit')){step=Number(a.slice(4));return signup()}
 if(a==='prev'&&step>0){step--;return signup()}
 values={};queue=[];history.replaceState(null,'','/');welcome()
}
async function load(submitted=false){
 document.documentElement.lang=ha?'ha':'en'
 try{
 account=await call('access');if(submitted&&account.state==='approved')return enterPlatform();welcome()
 if(location.hash==='#review'&&account.admin){queue=await call('reviews');reviewPage()}
 if(location.hash==='#signup'&&(account.admin||['changes','new'].includes(account.state))){step=0;values={...account.profile};signup()}
 }catch{pageForm('<h2>ZSA One</h2><p>'+l('Please sign in to verify access or reconnect and reload.','Shiga don tabbatar da izini ko sake buɗe shafin.')+'</p><a href="/signin-with-chatgpt?return_to=%2F" target="_top">'+l('Sign in','Shiga')+'</a> · <a href="/">Reload</a>')}
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
load().finally(finishLaunch)
