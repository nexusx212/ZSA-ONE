const chapterList=[
 ['London', 'United Kingdom','Europe/London','GB'],['Dubai','United Arab Emirates','Asia/Dubai','AE'],
 ['Toronto','Canada','America/Toronto','CA'],['New York','United States','America/New_York','US'],
 ['Accra','Ghana','Africa/Accra','GH'],['Cairo','Egypt','Africa/Cairo','EG'],
 ['Jeddah','Saudi Arabia','Asia/Riyadh','SA'],['Kuala Lumpur','Malaysia','Asia/Kuala_Lumpur','MY']]
const localTime=(zone,date=new Date(),day=false)=>new Intl.DateTimeFormat('en-GB',{timeZone:zone,...(day?{day:'numeric',month:'short'}:{}),hour:'numeric',minute:'2-digit',hour12:true}).format(date)
function hubHero(key,title,desc,action,label){
 return '<section class="banktop hubhero"><h1>'+icon(key)+title+'</h1><p>'+desc+'</p>'+btn(action,icon('plus')+label,'white')+'</section>'
}
const roles=()=>[t('Attend gatherings','Halartar taro'),t('Offer mentorship','Ba da shawara'),t('Find a mentor','Nemo mai ba da shawara'),t('Volunteer','Aikin sa kai')]
function diasporaPage(){
 let saved=Object.keys(d.chapters||{}).map(Number)
 return hubHero('globe',menu()[12][1],t('Explore sample chapters and see online gatherings in your time zone.','Duba misalan rassa da lokutan taro na intanet a yankinka.'),'hub:join',t('Choose a chapter','Zaɓi reshe'))+
 (saved.length?panel(heading(t('My interests','Abubuwan da nake so'))+saved.map(i=>row('hub:join:'+i,chapterList[i][0],roles()[d.chapters[i]]+' · '+t('Private draft','Ajiye a nan'),tile('globe',0))).join('')):'')+
 heading(t('Chapter directory','Kundin rassa'))+'<small>'+t('Illustrative chapters only. Your selections stay on this device.','Misalan rassa kawai. Zaɓinka yana nan a na’urarka kawai.')+'</small><input id="chapterSearch" type="search" aria-label="Search chapters" placeholder="'+t('Search city or country','Nemo birni ko ƙasa')+'"><div id="chapters" class="grid">'+chapterRows('')+'</div>'+heading(t('Online gatherings','Taron intanet'))+panel(onlineRows(Intl.DateTimeFormat().resolvedOptions().timeZone||'Africa/Lagos'))
}
function chapterRows(query){
 return chapterList.map(([city,country,zone,code],i)=>norm(city+country+code).includes(norm(query))?row('hub:chapter:'+i,city,country+' · '+localTime(zone),'<span class="tile t'+i%6+'">'+code+'</span>','panel'):'').join('')||t('No chapters found','Ba a sami reshe ba')
}
function onlineRows(zone){
 return '<small class="zone">'+esc(zone.replaceAll('_',' '))+' · '+t('Sample events','Taron gwaji')+'</small>'+events().map(([day,m,x,place,time,stamp],i)=>{
 if(![0,2].includes(i))return ''
 let instant=new Date(stamp.replace(/(....)(..)(..)T(..)(..)(..)Z/,'$1-$2-$3T$4:$5:$6Z'))
 return row('event'+i,x,(d['r'+i]?'✓ ':'')+localTime(zone,instant,true),tile('events',2))
 }).join('')
}
function joinChapter(i){
 modal(t('Chapter interest','Zaɓin reshe'),'<form id="join"><small>'+t('A private note on this device. No membership request or contact details are sent.','A wannan na’ura kawai. Ba a aika da buƙata ko bayananka ba.')+'</small><label>'+t('Chapter','Reshe')+'<select name="chapter">'+chapterList.map(([x,y],j)=>'<option value="'+j+'" '+(j===i?'selected':'')+'>'+x+' · '+y+'</option>').join('')+'</select></label><label>'+t('How would you like to take part?','Ta yaya za ka shiga?')+'<select name="role">'+roles().map((x,j)=>'<option value="'+j+'">'+x+'</option>').join('')+'</select></label><button class="primary">'+t('Save interest','Ajiye zaɓi')+'</button></form><div id="unfollow"></div>')
 const form=$('#join'),select=form.elements.chapter
 function change(){let k=select.value;form.elements.role.value=d.chapters?.[k]??0;$('#unfollow').innerHTML=d.chapters?.[k]!=null?btn('hub:leave:'+k,t('Remove interest','Cire zaɓi'),'link'):''}
 select.onchange=change;change()
 form.onsubmit=e=>{e.preventDefault();(d.chapters??={})[select.value]=Number(form.elements.role.value);save();dlg.close();render()}
}
let dbPromise,mediaItems=[],category=0,objectURLs=[]
function mediaDB(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
 let req=indexedDB.open('zsa-private-library'+(window.familyProfile?.number||''),1)
 req.onupgradeneeded=()=>req.result.createObjectStore('media',{keyPath:'id',autoIncrement:true})
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
 return dbPromise
}
async function mediaOp(method,value){
 let db=await mediaDB()
 return new Promise((resolve,reject)=>{
 let tx=db.transaction('media',method==='getAll'?'readonly':'readwrite'),store=tx.objectStore('media'),request=value===undefined?store[method]():store[method](value)
 tx.oncomplete=()=>resolve(request.result);tx.onabort=()=>reject(tx.error)
 })
}
function releaseURLs(){objectURLs.forEach(u=>URL.revokeObjectURL(u));objectURLs=[]}
function clearMedia(){releaseURLs();mediaItems=[];mediaOp('clear').catch(()=>modal(t('Storage unavailable','Ba a samu ma’aji ba'),t('Clear browser site data to remove local media.','Share bayanan shafin a burauza don cire fayiloli.')))}
function mediaURL(file){let u=URL.createObjectURL(file);objectURLs.push(u);return u}
const formats=()=>[t('All','Duka'),t('Photos','Hotuna'),t('Stories','Labarai'),t('Audio','Sauti'),t('Videos','Bidiyo'),t('Documents','Takardu')]
const mediaSearch=()=>$('#mediaSearch')?.value||''
function libraryPage(){
 return hubHero('media',menu()[3][1],t('Keep photographs, family stories and oral histories together on this device.','Ajiye hotuna, labaran iyali da tarihin baka a wannan na’ura.'),'hub:add',t('Add media','Ƙara fayil'))+
 '<div class="title"><h2>'+t('Family collection','Tarin iyali')+'</h2>'+btn('storyAdd',icon('book')+t('Write a story','Rubuta labari'),'link')+'</div><input id="mediaSearch" type="search" aria-label="Search library" placeholder="'+t('Search titles, stories or sources','Nemo take, labari ko tushe')+'"><div class="wrap" id="filters">'+filters()+'</div><small id="storage"></small><div id="collection" class="grid">'+collection('')+'</div>'
}
function filters(){return formats().map((v,i)=>btn('hub:filter:'+i,v,category===i?'primary':'soft')).join('')}
function collection(q){
 let entries=[...mediaItems.map(r=>[r.type,r.title,r.source+' · '+r.era,'hub:item:'+r.id,r.type===1&&!d.low?mediaURL(r.file):'',r.caption]),
 ...(d.stories||[]).map((x,i)=>[2,x.name,t('Private draft','Daftari na sirri'),'stories'+i,'',x.body]),
 [1,t('Demo Gate','Demo Gate'),t('Palace gate','Ƙofar fada'),'hub:palace','demo-gate.jpg',''],
 ...stories().slice(2).map(([c,x,y,b],i)=>[2,x,c,'story'+(i+2),'pic'+(i+2)+'.webp',b])]
 return entries.filter(([k,title,source,a,u,body])=>(!category||category===k)&&(title+' '+source+' '+body).toLowerCase().includes(q.toLowerCase().trim())).map(([k,title,source,a,url])=>btn(a,(url&&!d.low?'<img src="'+url+'" alt="">':'<span class="cover">'+icon(['','media','book','pulse','media','news'][k])+'</span>')+'<span class="caption"><small class="tag">'+formats()[k]+'</small>'+esc(title)+'<small>'+esc(source)+'</small></span>','panel mediaCard')).join('')||'<p>'+t('No matching items. Try another filter or add media.','Babu abin da ya dace. Canja zaɓi ko ƙara fayil.')+'</p>'
}
function refreshMedia(){if(!$('#collection'))return;releaseURLs();$('#filters').innerHTML=filters();$('#collection').innerHTML=collection(mediaSearch())}
async function loadMedia(){
 try{mediaItems=(await mediaOp('getAll')).reverse();refreshMedia()}catch{if($('#storage'))$('#storage').textContent=t('Local media storage unavailable.','Ba a samun ma’ajin fayiloli.')}
}
const allowed={'image/jpeg':1,'image/png':1,'image/webp':1,'audio/mpeg':3,'audio/mp4':3,'audio/ogg':3,'audio/wav':3,'audio/webm':3,'video/mp4':4,'video/webm':4,'application/pdf':5}
function addMedia(){
 modal(t('Add media','Ƙara fayil'),'<form class="upload"><small>'+t('Stored in this browser only. Anyone with browser access can view it. Use non-sensitive material.','A wannan burauza kawai. Duk mai amfani da ita zai iya gani. Kada a saka bayanan sirri.')+'</small><label>'+t('Photo, audio, video or PDF · 25 MB max','Hoto, sauti, bidiyo ko PDF · 25 MB')+'<input required type="file" name="file" accept="'+Object.keys(allowed).join(',')+'"></label>'+[['title',t('Title','Take')],['source',t('Source or creator','Tushe ko mai ƙirƙira')],['era',t('Year or era','Shekara ko zamani')]].map(([key,label])=>'<label>'+label+'<input required pattern=".*\\S.*" maxlength="85" name="'+key+'"></label>').join('')+'<label>'+t('Description or transcript','Bayani ko rubutun sauti')+'<textarea name="caption" required maxlength="8000"></textarea></label><label><input type="checkbox" required> '+t('I have permission to save this material.','Ina da izinin ajiye wannan fayil.')+'</label><small role="alert"></small><button class="primary">'+t('Save on device','Ajiye a na’ura')+'</button></form>')
 const form=dlg.querySelector('form'),err=form.querySelector('[role=alert]')
 form.onsubmit=async e=>{e.preventDefault();let item=Object.fromEntries(new FormData(form));item.type=allowed[item.file.type]
 if(!item.type||!item.file.size||item.file.size>25000000){err.textContent=t('Choose a supported file up to 25 MB.','Zaɓi fayil mai dacewa har 25 MB.');return}
 form.querySelector('button').disabled=true
 try{await mediaOp('add',item);category=0;if(dlg.contains(form))dlg.close();if($('#mediaSearch'))$('#mediaSearch').value='';await loadMedia()}catch{form.querySelector('button').disabled=false;err.textContent=t('Could not save. Check free browser storage.','Ajiya ta gaza. Duba sararin ma’aji.')}
 }
}
async function hubAction(a){
 let [,key,n]=a.split(':'),i=Number(n)
 if(key==='chapter'){let [city,country,zone]=chapterList[i];return modal(city+' · '+country,onlineRows(zone)+go('hub:join:'+i,t('Choose interests','Zaɓi abin sha’awa')))}
 if(key==='join')return joinChapter(i)
 if(key==='leave'){delete d.chapters[i];save();dlg.close();render();return}
 if(key==='add')return addMedia()
 if(key==='filter'){category=i;refreshMedia();return}
 if(key==='palace')return modal('Demo Gate','<img class="fullPhoto" src="demo-gate.jpg" alt="'+t('Illustration of a gate','Zanen ƙofa')+'">')
 let r=mediaItems.find(x=>x.id===i);if(!r)return
 if(key==='item'){
 let src=mediaURL(r.file),tag=r.type===3?'audio':'video'
 let preview=r.type===1?'<img class="fullPhoto" src="'+src+'" alt="'+esc(r.caption)+'">':r.type===5?'<a href="'+src+'" download="archive.pdf">'+t('Download PDF','Sauke PDF')+'</a>':'<'+tag+' controls preload="metadata" src="'+src+'"></'+tag+'>'
 return modal(esc(r.title),preview+'<small>'+esc(r.source)+' · '+esc(r.era)+'</small><p style="white-space:pre-wrap">'+esc(r.caption)+'</p>'+btn('hub:delete:'+i,t('Delete file','Goge fayil'),'link'))
 }
 if(key==='delete')return modal(t('Delete local copy?','Goge fayil ɗin nan?'),esc(r.title)+'<div class="wrap">'+go('hub:confirm:'+i,t('Delete permanently','Goge gaba ɗaya'))+btn('close',t('Cancel','Soke'),'soft')+'</div>')
 if(key==='confirm'){try{await mediaOp('delete',i);dlg.close();await loadMedia()}catch{modal(t('Delete failed','An kasa gogewa'),esc(r.title))}}
}
document.addEventListener('input',e=>{if(e.target.id==='chapterSearch')$('#chapters').innerHTML=chapterRows(e.target.value);if(e.target.id==='mediaSearch')refreshMedia()})
document.addEventListener('close',e=>{if(e.target===dlg&&!dlg.open){dlg.querySelectorAll('video,audio').forEach(x=>x.pause());dlg.innerHTML=''}},true)
window.addEventListener('hashchange',()=>{if(location.hash!=='#archive'){releaseURLs();mediaItems=[]}})
