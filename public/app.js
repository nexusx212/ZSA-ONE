const $=s=>document.querySelector(s)
const activeKey=window.familyProfile?'zsa-'+window.familyProfile.number:'zsaOne'
let d=JSON.parse(localStorage.getItem(activeKey)||'{}'),save=()=>localStorage.setItem(activeKey,JSON.stringify(d)),t=(a,b)=>d.ha?b:a,esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),dlg=$('dialog'),promptInstall
const tabs=['Home','Family','Explore','bank','Community'],labels=()=>d.ha?['Gida','Iyali','Bincika','ZSA Bank','Al’umma']:['Home','Family','Explore','ZSA Bank','Community']
const btn=(a,v,c='')=>'<button class="'+c+'" data-a="'+a+'">'+v+'</button>',go=(a,v)=>btn(a,v,'primary'),heading=(v,a,l)=>'<div class="title"><h2>'+v+'</h2>'+(a?btn(a,l||t('View all','Duba duka'),'link'):'')+'</div>',page=(a,b='')=>'<div class="page"><h1>'+a+'</h1><p>'+b+'</p></div>',panel=x=>'<section class="panel">'+x+'</section>',grid=x=>'<div class="grid">'+x+'</div>',tile=(k,i)=>'<span class="tile t'+i%6+'">'+icon(k)+'</span>',row=(a,x,y,z='',c='')=>btn(a,z+'<span>'+x+'<small>'+y+'</small></span>'+icon('next'),'row '+c)
const communityPrograms=[9,11,10]
const menu=()=>[
['tree',t('Family Tree','Bishiyar Zuri’a'),'tree'],['directory',t('Directory','Kundin Iyali'),'Family'],['events',t('Events','Taro'),'events'],['archive',t('Media Library','Kundin Kafafe'),'media'],['welfare',t('Welfare','Tallafi'),'heart'],['games',t('Games','Wasanni'),'games'],['goals',t('Family Futures','Makomar Iyali'),'goal'],['news',t('Family Updates','Labaran Iyali'),'news'],['id',t('My Family ID','Katin Shaida'),'id'],['learn',t('Education','Ilimi'),'study'],['biz',t('Entrepreneurship','Harkokin kasuwanci'),'biz'],['health',t('Health & Drug Abuse Prevention','Lafiya da rigakafin shan ƙwayoyi'),'pulse'],['diaspora',t('Diaspora Connect','Zumuncin Waje'),'globe'],['gov',t('Governance','Gudanarwa'),'shield'],['register',(window.familyProfile?t('Membership','Zama memba'):t('Registration','Rajista')),'register'],['bank','ZSA Bank','bank']]
const cards=ids=>'<div class="quick">'+ids.map(i=>{let [a,x,k]=menu()[i];return btn(a,tile(k,i)+x,'card')}).join('')+'</div>'
const stories=()=>[
[t('Announcement','Sanarwa'),t('Annual Family Reunion 2027','Taron Iyali na Shekara 2027'),t('2 hours ago','Sa’o’i 2 da suka wuce'),t('Join us in Kano on 16 January for a morning of family introductions, stories from our elders and a shared lunch. Choose Events to save your RSVP on this device.','Za mu haɗu a Kano ranar 16 ga Janairu domin zumunci, sauraron labaran dattawa da cin abinci. Zaɓi Taro don nuna niyyar halarta.')],
[t('Education','Ilimi'),t('ZSA Scholarship Programme opens for applications','An buɗe shirin tallafin karatu na ZSA'),t('Yesterday','Jiya'),t('In this sample programme, students prepare a short statement of their learning goals and identify a mentor. Start a study plan in Family Futures.','A wannan misali, ɗalibai su bayyana manufofin karatunsu kuma su zaɓi mai ba da shawara. Fara shiri a Makomar Iyali.')],
[t('Heritage','Tarihi'),t('The art of Hausa weaving','Fasahar saƙar Hausa'),t('3 days ago','Kwana 3 da suka wuce'),t('Look closely at a woven mat. Which colours repeat? Ask a craftsperson in your family who taught them and what their favourite pattern means.','Dubi tabarma sosai. Waɗanne launuka ke maimaituwa? Tambayi masaƙi a iyalinku wanda ya koya masa da ma’anar zanen da ya fi so.')],
[t('Oral history','Tarihin baka'),t('Recording an elder’s story','Rubuta labarin dattijo'),t('Last week','Makon jiya'),t('Ask permission first. Begin with a memory of a family gathering. Note the storyteller, place and year, then let the storyteller review the account before sharing.','Nemi izini tukuna. Fara da tunanin wani taron iyali. Rubuta mai ba da labari, wuri da shekara sannan a duba kafin a raba.')]]
const events=()=>[
['26',t('Dec','Dis'),t('Youth Forum Meeting','Taron Matasa'),t('Online','Ta intanet'),'4:00 PM','20261226T150000Z'],
['16',t('Jan','Jan'),t('Annual Family Reunion','Taron Iyali na Shekara'),t('Kano, Nigeria','Kano, Najeriya'),'10:00 AM','20270116T090000Z'],
['24','Jan',t('Heritage Quiz Night','Gasar Tarihi'),t('Online','Ta intanet'),'7:00 PM','20270124T180000Z'],
['13',t('Feb','Fab'),t('Mentorship Circle','Taron Shawarwari'),'Kano','11:00 AM','20270213T100000Z']]
const news=(start=0,end=4)=>stories().map(([cat,x,y],i)=>i<start||i>=end?'':btn('story'+i,'<img src="pic'+i+'.webp" alt=""><span><span class="tag">'+cat+'</span>'+x+'<small>'+y+'</small></span>','row')).join('')
const agenda=(n=4)=>events().slice(0,n).map(([day,m,x,y,time],i)=>row('event'+i,x,(d['r'+i]?'✓ ':'')+y+' &nbsp; • &nbsp; '+time,'<span class="date"><b>'+m.toUpperCase()+'</b>'+day+'</span>')).join('')
const intro=()=>'<section class="hero"><div class="art" role="img" aria-label="Demo Gate"></div><div class="eyebrow flex">ZSA Demo Family</div><h1>Assalamu Alaikum,<br>'+esc(window.familyProfile?.name.split(" ")[0]||"Amina")+'</h1><p>'+t('One Family. Every Generation.','Iyali ɗaya. Kowane zamani.')+'</p>'+compactID()+'</section><div class="motto" lang="ha">zumunci, mutumci Da taimakon Al-umma</div>'
function home(){return intro()+heading(t('Quick Access','Hanyoyi Masu Sauƙi'),'Explore',labels()[2])+cards([0,1,2,3,12,5])+'<div class="cols">'+panel(heading(menu()[7][1],'news')+news(0,3))+panel(heading(t('Upcoming Events','Taro Masu Zuwa'),'events')+agenda(3))+'</div>'}
const code=i=>'ZSA-H'+String(i+1).padStart(3,'0'),norm=s=>s.toLowerCase().replace(/ɗ/g,'d').replace(/ƙ/g,'k').replace(/ɓ/g,'b').replace(/[^a-z0-9]/g,'')
function results(q=''){return houses.map(([x,y],i)=>norm(x+y+code(i)+(i>=26?'ZSA-D'+String(i-25).padStart(3,'0'):'')).includes(norm(q))?row('house'+i,esc(x),code(i)+(houseTotals[i+1]?' · '+houseTotals[i+1]+' '+t('approved','an tantance'):''),tile('tree',0),'panel'):'').join('')||t('No matching Houses','Babu gidan da ya dace')}
function family(tree){return page(tree?t('Family Tree','Bishiyar Zuri’a'):t('House Directory','Kundin Gidaje'),t('61 equal founding Houses · Awaiting verification by elders','Gidaje 61 masu matsayi ɗaya · Ana jiran tabbatarwar dattawa'))+(tree?'<div class="root"><small>G0</small>Demo Founder</div><center>G1 · '+t('26 sons and 35 daughters','’Ya’ya maza 26 da mata 35')+'</center>':'')+(window.familyProfile||window.zsaOwner?btn('house'+primaryMember.house,icon('tree')+t('My House','Gidana')+' · '+esc(houses[primaryMember.house][0]),'soft myHouse'):'')+'<input type="search" id="find" aria-label="Search" placeholder="'+t('Search by founder, House ID or legacy reference','Nemo suna ko lambar gida')+'"><div class="grid" id="results">'+results()+'</div>'}
function account(){return page(t('Account','Asusu'))+pass()+'<div class="wrap">'+btn('id',menu()[8][1],'soft')+btn('register',menu()[14][1],'soft')+btn('install',t('Install app','Saka manhaja'),'soft')+'</div>'+panel((window.zsaOwner?row('reviewAccounts',t('Membership review','Tantance membobi'),t('Review applications and access','Duba buƙatu da izini')):'')+row('bank','ZSA Bank',t('Family finance','Kuɗin iyali'),tile('bank',0))+row('lang','English / Hausa',d.ha?'Hausa':'English')+row('low',t('Low data mode','Rage amfani da intanet'),d.low?t('On','Kunnawa'):t('Off','Kashe'))+row('privacy',t('Privacy & local data','Sirri da bayanai'),t('Review or clear device data','Duba ko share bayanan na’ura'))+row('exitPortal',t('Sign out','Fita'),t('End this session','Rufe zaman shiga'),icon('exit'),'exitRow'))}

const sample=()=>t('Private preview · Sample activity · Changes stay on this device','Gwaji na sirri · Misalai ne · Ana ajiye canje-canje a nan kawai')
function render(){
stopChat();treeRequest++;let a=location.hash.slice(1)||'Home';if(/^diaspora-[A-Z][A-Z]$/.test(a)&&countries.includes(a.slice(-2))){room=a.slice(-2);a='diaspora'}let tab=({diaspora:'Community',loans:'bank',tree:'Family',directory:'Family',archive:'Family',events:'Community',news:'Community',goals:'Explore'})[a]||a
const houseNo=/^house-[1-9]\d?$/.test(a)?Number(a.slice(6)):0
if(houseNo&&houseNo<=houses.length){tab='Family';a='houseView'}
const isFamily=['Family','tree','directory','houseView'].includes(a)
document.documentElement.lang=d.ha?'ha':'en';document.body.classList.toggle('low',!!d.low)
$('header').innerHTML='<div class="bar">'+btn('Home','<img src="emblem192.png" alt="">ZSA <span>One</span>','brand')+'<nav>'+tabs.map((k,i)=>btn(k,icon(k)+labels()[i],tab===k?'active':'')).join('')+'</nav><div class="actions">'+btn('bell',icon('bell'),'bell '+(d.read?'':'dot'))+btn('Account',window.familyProfile?esc(window.familyProfile.name.slice(0,2).toUpperCase()):'AD','avatar')+'<button class="exitButton" data-a="exitPortal" aria-haspopup="dialog" aria-label="'+t('Sign out','Fita')+'" title="'+t('Sign out','Fita')+'">'+icon('exit')+'<span>'+t('Sign out','Fita')+'</span></button></div></div>'
$('.bell').ariaLabel=t('Notifications','Sanarwa');$('.avatar').ariaLabel=t('Account','Asusu')
let views={houseView:()=>housePage(houseNo-1),loans:loanPage,bank:bankPage,Home:home,Family:()=>page(labels()[1])+cards([8,0,1,3,14,6])+family(true),tree:()=>family(true),directory:()=>family(false),Explore:()=>page(labels()[2])+cards(menu().map((_,i)=>i).filter(i=>!communityPrograms.includes(i))),Community:()=>page(labels()[tabs.indexOf('Community')])+'<section class="programs">'+cards(communityPrograms)+'</section>'+cards([7,2,5,12,13,4])+'<div class="cols">'+panel(heading(menu()[7][1])+news())+panel(heading(menu()[2][1])+agenda())+'</div>',Account:account,news:()=>page(menu()[7][1],sample())+panel(news()),archive:libraryPage,diaspora:chatPage,events:()=>page(menu()[2][1],sample())+panel(agenda()),goals:()=>page(menu()[6][1],t('Track personal goals on this device.','Bibiyar manufofinka a nan.'))+go('addGoal','+ '+t('New goal','Sabuwar manufa'))+list('goals')}
$('main').innerHTML=(views[a]||home)()+'<footer>'+(isFamily?t('Private family tree · Approved members only','Bishiyar iyali · Membobin da aka tantance kawai'):a==='diaspora'?t('Private site · Country chats are shared','Shafi na sirri · Tattaunawa ta kowa ce'):sample())+'<br>ZSA Demo Association<div class="partners"><span>Powered by</span><strong>ZSA Youth Forum</strong> <i>and</i> <strong>Demo Studio</strong></div></footer>'
if(isFamily)loadFamily(houseNo);if(a==='diaspora')startChat();if(a==='archive')loadMedia();if($('#find'))$('#find').oninput=e=>$('#results').innerHTML=results(e.target.value)
}
function list(k){return grid((d[k]||[]).map((x,i)=>row(k+i,(x.done?'✓ ':'')+esc(x.name),esc(x.body),tile(k==='goals'?'goal':'book',i),'panel')).join(''))}
function modal(x,y){dlg.innerHTML=heading(x,'close',icon('close'))+y;dlg.querySelector('button').ariaLabel=t('Close','Rufe');dlg.showModal();dlg.scrollTop=0}
function form(k,x,body){modal(x,'<form><small>'+sample()+'</small>'+body+ '<button class="primary">'+t('Save draft','Ajiye')+'</button></form>');$('form').onsubmit=e=>{e.preventDefault();let obj=Object.fromEntries(new FormData(e.target));if(k==='request')d.request=obj;else(d[k]??=[]).push(obj);save();dlg.close();render();if(k==='request')act('register')}}
function act(a){let i=Number(a.match(/\d+$/)?.[0]),m=menu().find(v=>v[0]===a)
if(a==='close')return dlg.close()
if(a.startsWith('chat:'))return chatAction(a);if(a.startsWith('hub:'))return hubAction(a);if(a.startsWith('loan:'))return loanAction(a);if(a.startsWith('fin'))return finance(a);if(a==='welfare')return finance('fin2');if(['diaspora','loans','Account',...tabs,'archive','tree','directory','goals','events','news'].includes(a)){dlg.close();location.hash=a;scrollTo(0,0);return}
if(a==='reviewAccounts'){location.assign('/#review');return}
if(a==='exitPortal')return modal(t('Sign out of ZSA One?','A fita daga ZSA One?'),
 '<p>'+t('This ends your session on this device. Saved drafts and settings will stay here.','Za a rufe zaman shiga a wannan na’ura. Bayanan da ka adana da saituna za su kasance a nan.')+'</p>'+
 '<div class="exitActions">'+btn('close',t('Cancel','Soke'),'soft')+'<a href="/signout-with-chatgpt?return_to=%2F" target="_top">'+icon('exit')+t('Sign out','Fita')+'</a></div>')
if(a==='register'){location.assign('/#signup');return}
if(a==='goldPreview')return showGoldCard()
if(a==='printGold')return printMemberID(parentPreview)
if(a==='printID')return printMemberID()
if(a==='editBirth')return editBirth()
if(a==='id')return showID()
if(a==='ancestry')return showAncestry()
if(a==='portrait')return editPortrait()
if(a==='removePhoto')return modal(t('Remove this photo?','A cire hoton?'),go('confirmRemovePhoto',t('Remove','Cire'))+btn('id',t('Cancel','Soke'),'soft'))
if(a==='confirmRemovePhoto')return savePortrait(null)
if(a.startsWith('house')){dlg.close();location.hash='house-'+(i+1);return}
if(a==='refreshHouse')return render()
if(a.startsWith('relative:')){
 const target=$('#member-'+i)
 if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'center'})}
 return
}
if(a.startsWith('apply')&&d.request)return modal(menu()[14][1],esc(d.request.house)+btn("remove",t("Discard draft","Goge rubutu"),"soft"));if(a.startsWith('apply'))return form('request',menu()[14][1],'<label>'+t('Display name (use sample data)','Sunan gwaji')+'<input name="name" required maxlength="65"></label><label>'+t('Founding House','Gidan asali')+'<select name="house">'+houses.map(([x],j)=>'<option '+(j===i?'selected':'')+'>'+code(j)+' · '+x+'</option>').join('')+'</select></label><label><input style="width:auto" type="checkbox" required> '+t('I agree to save this draft locally','Na amince a ajiye a nan')+'</label>')
if(a==='remove'){delete d.request;save();dlg.close();return}
if(a==='bell'){d.read=true;save();render();return modal(t('Notifications','Sanarwa'),news(0,2)+agenda(1))}
if(/^story\d/.test(a)){let [c,x,y,b]=stories()[i];return modal(c,(d.low?'':'<img src="pic'+i+'.webp" alt="">')+'<h3>'+x+'</h3><p>'+b+'</p>'+go(['events','goals','archive','archive'][i],menu()[[2,6,3,3][i]][1]))}
if(a.startsWith('event')){let [day,mo,x,place,time,stamp]=events()[i];return modal(x,'<b>'+day+' '+mo+' '+stamp.slice(0,4)+' · '+time+' WAT</b><p>'+place+'</p><small>'+sample()+'</small>'+go('rsvp'+i,d['r'+i]?t('Cancel RSVP','Soke halarta'):t('RSVP · Going','Zan halarta')))}
if(a.startsWith('rsvp')){d['r'+i]=!d['r'+i];save();render();return act('event'+i)}
if(a==='lang'||a==='low'||a==='reset'){if(a==='reset'){clearMedia();d={}}else{let k=a==='lang'?'ha':'low';d[k]=!d[k];if(k==='ha')localStorage.setItem('gateLang',d.ha?'ha':'en')}save();dlg.close();render();return}
if(a==='privacy')return modal(t('Privacy','Sirri'),t('This demo stores preferences and drafts in this browser. Use sample information only. Clearing data removes all drafts, saved media and preferences.','Ana ajiye bayanai a wannan burauza. Yi amfani da misalai kawai. Za a share duk rubuce-rubuce, fayiloli da saituna.')+'<br>'+go('reset',t('Clear all local data','Share duk bayanai')))
if(a==='install'){if(promptInstall){promptInstall.prompt();promptInstall=null;return}return modal('ZSA One',t('Open this link in your phone browser. On iPhone, use Share → Add to Home Screen. On Android, use the browser menu → Install app or Add to Home screen, if available.','Buɗe a burauzar waya. A iPhone zaɓi Share → Add to Home Screen. A Android zaɓi Install app ko Add to Home screen idan akwai.'))}
if(a==='storyAdd')category=0;if(a==='storyAdd'||a==='addGoal')return form(a==='storyAdd'?'stories':'goals',a==='storyAdd'?t('Story draft','Rubuta labari'):t('New goal','Sabuwar manufa'),'<label>'+t('Title','Take')+'<input name="name" required maxlength="80"></label><label>'+t('Details','Bayani')+'<textarea name="body" required maxlength="1500"></textarea></label>')
if(/^(goals|stories)/.test(a)){let k=a.startsWith('goals')?'goals':'stories',v=d[k][i];return modal(esc(v.name),'<p style="white-space:pre-wrap">'+esc(v.body)+'</p><div class="wrap">'+(k==='goals'?go('done'+i,v.done?t('Reopen','Sake buɗewa'):t('Complete','An gama')):'')+btn('delete'+k+i,t('Delete','Goge'),'soft')+'</div>')}
if(/^(done|delete)/.test(a)){if(a.startsWith('done'))d.goals[i].done=!d.goals[i].done;else d[a.includes('stories')?'stories':'goals'].splice(i,1);save();dlg.close();render();return}
if(a==='games')return quiz(0,0)
if(m){let info={welfare:t('Welfare requests, contributions and loans require association review. No financial services are active.','Tallafi da rance na buƙatar izini. Ba a kunna biyan kuɗi ba.'),health:t('This section covers family health and drug abuse prevention. Clinical services are disabled. No health records are collected.','Wannan sashe ya shafi lafiyar iyali da rigakafin shan ƙwayoyi. Ba a kunna ayyukan asibiti ba. Ba a karɓar bayanan lafiya.'),learn:t('Prepare a learning goal or review the sample scholarship notice.','Shirya manufar karatu ko duba sanarwar tallafin karatu.'),biz:t('Create a development goal for farming, crafts or your business.','Rubuta manufar bunƙasa noma, sana’a ko kasuwanci.'),diaspora:t('Find online family gatherings. All times are in West Africa Time.','Nemo taron iyali ta intanet. Lokaci na Yammacin Afirka ne.'),gov:t('All 61 Houses have equal eligibility for representation. Founding records require elder review.','Gidaje 61 suna da damar wakilci iri ɗaya. Dattawa za su tabbatar da bayanai.')};let n={learn:1,biz:6,diaspora:2,gov:0}[a];modal(m[1],info[a]+(n===undefined?'':'<br>'+go(a==='learn'?'story1':menu()[n][0],a==='learn'?stories()[1][0]:menu()[n][1])))}}
function quiz(i,s){let q=[[t('How many founding Houses are recorded?','Gidajen asali nawa ne?'),['26','61','35'],1],[t('What does “zumunci” mean?','Mene ne zumunci?'),[t('Kinship','Dangantaka'),t('Market','Kasuwa'),t('Rain','Ruwa')],0],[t('Which generation is Demo Founder?','Wane zamani ne na Demo Founder?'),['G1','G2','G0'],2]][i];if(!q)return modal(t('Quiz complete','An kammala'),'<h1>'+s+' / 3</h1>'+go('games',t('Play again','Sake wasa')));modal(t('Family Quiz','Gasar Iyali')+' · '+(i+1)+'/3',q[0]+'<div class="wrap">'+q[1].map(x=>'<button class="soft">'+x+'</button>').join('')+'</div>');dlg.querySelectorAll('.soft').forEach((el,j)=>el.onclick=()=>quiz(i+1,s+(j===q[2])))}
document.onclick=e=>{let b=e.target.closest('[data-a]');if(b)act(b.dataset.a);else if(e.target===dlg&&e.clientY<dlg.getBoundingClientRect().top)dlg.close()}
if(typeof window.zsaOwner==='undefined'&&!window.familyProfile&&typeof document.createElement==='function')throw new Error('Member profile unavailable')
if(localStorage.getItem('gateLang'))d.ha=localStorage.getItem('gateLang')==='ha'
onhashchange=()=>{dlg.close();render();scrollTo(0,0)}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e})
render()
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)
window.addEventListener('pageshow',e=>{if(e.persisted)location.replace('/')})
async function recheckAccess(){
 try{const r=await fetch('/api/access',{cache:'no-store'}),v=await r.json()
 if(!r.ok||v.state!=='approved'||!!v.admin!==!!window.zsaOwner||(!v.admin&&window.familyProfile?.number!=='ZSA-'+String(100000+v.caseId).padStart(6,'0')))location.replace('/')
 }catch{location.replace('/')}
}
setInterval(recheckAccess,60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)recheckAccess()})
