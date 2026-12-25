const fs=require('fs'),assert=require('assert'),vm=require('vm')
let els={},el=x=>els[x]??={classList:{remove(){},add(){},toggle(){}},value:'',close(){},showModal(){},querySelector:el,focus(){}}
let ctx={document:{querySelector:el,addEventListener(){},documentElement:{},body:el('body')},window:{addEventListener(){}},location:{hash:'#diaspora'},navigator:{},localStorage:{getItem(){},setItem(){}},assert,clearInterval,setInterval:()=>{},scrollTo(){},crypto,AbortSignal,fetch:async()=>({ok:true,json:async()=>({rooms:['GB','AE'],items:[{mine:1,id:1,sent:1,content:'<test>'}]})})}
vm.runInNewContext(['houses','bank','loans','icons','hubs','countries','chat','member','identity','tree','app'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n')+`
;(async()=>{for(let ha of [true,false]){
d.ha=ha;render()
assert(housePage(60).includes('ZSA-H061'))
assert(renderBranch([]).includes(t('No approved members yet','Ba a tantance kowa ba tukuna')))
const branch=renderBranch([{id:21,name:'Member A',generation:3,branch:'Father'},{id:24,name:'<test>',mine:true,generation:4,branch:'Both parents',father:{id:21},mother:{name:'<name>'}}])
assert(branch.includes('relative:21')&&branch.includes('relative:24')&&branch.includes('&lt;test&gt;')&&branch.includes('&lt;name&gt;'))
assert(branch.includes(t('Mother','Uwa'))&&branch.includes(t('Children','’Ya’ya')))
for(const screen of [account(),branch,renderBranch([])])assert(!screen.includes('reviewAccounts')&&!screen.includes(t('Review applications','Tantance buƙatu')))
act('house5');assert.equal(location.hash,'house-6')
location.hash='#diaspora'
assert($('header').innerHTML.includes('aria-label="'+t('Sign out','Fita')+'"'))
assert(account().includes('data-a="exitPortal"'))
act('exitPortal')
assert(dlg.innerHTML.includes('href="/signout-with-chatgpt?return_to=%2F" target="_top"'))
assert(dlg.innerHTML.includes(t('Cancel','Soke')))
act('close')
for(quarter of [3,4]){act("fin4");assert(dlg.innerHTML.includes('download="ZSA-Bank-Sample-2026-Q'+quarter+"-"+(ha?"ha":"en")+".pdf"));assert(dlg.innerHTML.includes("finCSV"))}quarter=4;
d.ha=ha
const quickActions=bankPage().split('<div class="bankActions">')[1].split('</div>')[0]
assert(quickActions.includes('data-a="finDeposit"'))
assert(quickActions.includes('</button><button class="loanButton" data-a="loan:new">'))
assert(quickActions.includes(t('Loan','Rance')+'</button>'))
act('loan:new')
assert(dlg.innerHTML.includes(t('Loan details','Bayanin rance')) && dlg.innerHTML.includes('name="amount"'))
act('close')
let form=document.querySelector("#depositForm");form.elements={amount:{value:"5000"},purpose:{value:"0"}};form.reportValidity=()=>true;let ledger=JSON.stringify(sampleLedger);act("finDeposit");form.elements.purpose.value="1";form.elements.purpose.onchange();assert.equal(form.elements.amount.value,"1000");form.elements.purpose.value="0";form.elements.purpose.onchange();form.onsubmit({preventDefault(){}});assert.equal(d.finance[0].amount,5000);assert.equal(d.finance[0].type,6);act("finDraft0");assert(dlg.innerHTML.includes("5,000"));act("finDelete0");assert.equal(d.finance.length,0);assert.equal(JSON.stringify(sampleLedger),ledger);
d.ha=ha;act("goldPreview");assert.equal(dlg.innerHTML.split("goldID").length,3);assert(dlg.innerHTML.includes("Musa"));assert(!/member-placeholder.svg|1996|ZSA-DEMO01|Amina Musa Demo/.test(dlg.innerHTML));assert(!pass().includes("goldID"));assert(!backID(parentPreview).includes("Demo House 06"));for(let house=0;house<61;house++){assert(frontID({...parentPreview,house}).includes("goldID"))}
assert(backID().includes("emblem512.png"));assert(pass().includes("flipTarget"));assert(pass().includes("reverseID"));assert(!frontID().includes("reverseID"));let face={},wallet={classList:{toggle:(k,v)=>face[k]=v},querySelector:s=>({setAttribute:(k,v)=>face[s+k]=v})};for(let back of [true,false]){setFace(wallet,back);assert.equal(face.turned,back);assert.equal(face[".reararia-hidden"],String(!back))}
assert.equal(ageOn(profileBirth,"2026-12-20"),30);assert(pass().includes("1996"));
assert.equal(ageOn("2000-06-20","2026-06-19"),25);assert.equal(ageOn("2000-06-20","2026-06-20"),26);assert(pass().includes("member-placeholder.svg"));d.birth="2000-06-20";assert(pass().includes("2000"));delete d.birth;act("id");assert(dlg.innerHTML.includes("printID"));
d.ha=ha;assert(home().includes("compactID"));act("id");for(let field of ["Amina Musa Demo","Demo House 06","ZSA-H006","ZSA-DEMO01","<b>3</b>","Musa"])assert(dlg.innerHTML.includes(field));act("ancestry");assert(dlg.innerHTML.includes("Demo Founder"));assert(!/G[0-3]/.test(dlg.innerHTML));assert(!/lineagePath|reverseHeritage|Demo House 06|Amina|Musa|ZSA-H006/.test(backID()));assert(backID().includes("zumunci"));d.portrait="data:image/jpeg;base64,AA==";assert(pass().includes("memberPhoto"));delete d.portrait;
d.ha=ha;assert(home().includes("zumunci, mutumci Da taimakon Al-umma"))
d.ha=ha;for(let route of ["Community","Explore"]){location.hash="#"+route;render();for(let key of ["learn","health","biz"]){assert.equal($("main").innerHTML.includes('data-a="'+key+'"'),route==="Community");act(key);assert(dlg.innerHTML.includes(menu().find(x=>x[0]===key)[1]))}}
d.ha=ha;assert(home().includes("zumunci, mutumci Da taimakon Al-umma"))
d.ha=ha;location.hash='#diaspora';render();assert($('main').innerHTML.includes('chat:add'));chatAction('chat:add');assert(dlg.innerHTML.includes('Japan'));assert(countryRows('UK').includes('United Kingdom'))
location.hash='#diaspora-GB';render();await syncChat();assert($('#thread').innerHTML.includes('&lt;test&gt;'));assert($('main').innerHTML.includes('sendForm'));chatAction('chat:reply:1');assert.equal(quoteId,1);$('#message').value='new';await sendMessage({preventDefault(){}});assert.equal($('#message').value,'')
}})()`,ctx)
