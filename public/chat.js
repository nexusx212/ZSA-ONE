let room='',roomCodes=[...baseRooms],timer,epoch=0,chatHistory=[],quoteId=null,chatTab=0,prev='',sending=false,older=false,latest=0
const drafts={},retries={}
const regionNames=new Intl.DisplayNames(['en'],{type:'region'})
const countryName=k=>regionNames.of(k)
const flag=k=>'<span class="flag">'+String.fromCodePoint(...Array.from(k,c=>127397+c.charCodeAt(0)))+'</span>'
const chatTitle=()=>t('Country chats','Tattaunawar ƙasashe')
const chatList=()=>btn('chat:list',chatTitle(),chatTab?'soft':'primary')+btn('chat:chapters',t('Chapters','Rassa'),chatTab?'primary':'soft')
function stopChat(){
 clearInterval(timer);epoch++;room='';quoteId=null;chatHistory=[];prev='';older=false;latest=0;sending=false
 document.body.classList.remove('inChat')
}
function chatPage(){
 if(room)return '<section class="chatShell"><div class="chatHeader">'+btn('chat:back',icon('next')+'<span>'+t('Rooms','Ɗakuna')+'</span>','chatBack')+flag(room)+'<div><h2>'+esc(countryName(room))+'</h2><small id="chatStatus" role="status">'+t('Connecting…','Ana haɗawa…')+'</small></div></div><small class="notice">'+t('All signed-in site members can read this chat. Your first name and member tag appear with your messages.','Duk masu shiga shafin suna iya karantawa. Za a nuna sunanka na farko da lambar memba.')+'</small><div id="thread" role="log" aria-label="'+chatTitle()+'"></div><div class="composer"><div id="quote"></div><form id="sendForm"><textarea rows="1" required maxlength="2000" id="message" placeholder="'+t('Type a message','Rubuta saƙo')+'" aria-label="'+t('Message','Saƙo')+'">'+esc(drafts[room]||'')+'</textarea><button id="sendMsg" aria-label="'+t('Send','Aika')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="m3 3 19 9-19 9 3-9zM6 12h16"/></svg></button></form></div></section>'
 const switcher='<div class="wrap">'+chatList()+'</div>'
 if(chatTab)return switcher+diasporaPage()
 return hubHero('globe',menu()[12][1],t('Find a country chat or start one for your community.','Nemo ɗakin tattaunawa ko buɗe wa jama’arka sabo.'),'chat:add',t('Add country','Ƙara ƙasa'))+switcher+'<input type="search" id="roomQuery" aria-label="'+chatTitle()+'" placeholder="'+t('Search country or country code','Nemo ƙasa ko lambarta')+'"><small id="chatStatus" role="status"></small><div class="grid" id="rooms">'+countryRows('')+'</div>'
}
const matchesCountry=(c,q)=>norm(countryName(c)+' '+c+' '+({US:'USA America',GB:'UK Britain',AE:'UAE'}[c]||'')).includes(norm(q))
function countryRows(q,pick=false){
 return (pick?countries.filter(c=>!roomCodes.includes(c)).sort((a,b)=>countryName(a).localeCompare(countryName(b))):roomCodes).filter(c=>matchesCountry(c,q)).map(c=>row('chat:'+(pick?'select:':'open:')+c,esc(countryName(c)),pick?c:t('Open group chat','Buɗe tattaunawa'),flag(c),pick?'':'panel')).join('')||'<p>'+t('No matching countries.','Ba a sami ƙasa ba.')+'</p>'
}
async function chatApi(code,body,before){
 const response=await fetch('/api/chat?country='+code+(before?'&before='+before:''),{cache:'no-store',signal:AbortSignal.timeout(15000),...(body?{method:'POST',headers:{'Content-Type':'application/json','X-ZSA-Chat':'1'},body:JSON.stringify(body)}:{})})
 if(!response.ok)throw Error(response.status)
 return response.json()
}
function chatStatus(msg){if($('#chatStatus'))$('#chatStatus').textContent=msg}
function startChat(){
 if(!room&&chatTab)return
 if(room){
 document.body.classList.add('inChat')
 const input=$('#message')
 input.oninput=()=>{drafts[room]=input.value;input.style.height='auto';input.style.height=Math.min(115,input.scrollHeight)+'px'}
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();$('#sendForm').requestSubmit()}}
 $('#sendForm').onsubmit=sendMessage
 }else $('#roomQuery').oninput=e=>$('#rooms').innerHTML=countryRows(e.target.value)
 syncChat();timer=setInterval(()=>{if(!document.hidden&&!sending)syncChat()},room?4000:18000)
}
async function syncChat(past=false,force=false){
 const e=epoch,seq=++latest
 try{
 const data=await chatApi(room,null,past?chatHistory[0]?.id:null)
 if(e!==epoch||seq!==latest)return
 if(!room){
 roomCodes=data.rooms
 $('#rooms').innerHTML=countryRows($('#roomQuery').value)
 chatStatus(roomCodes.length+' '+t('country rooms','ɗakunan tattaunawa'));return
 }
 const first=data.items[0]?.id||0
 if(past){chatHistory=[...data.items,...chatHistory];older=data.more}
 else{
 const old=chatHistory.filter(x=>x.id<first)
 if(!old.length||!data.more){chatHistory=data.items;older=data.more}
 else chatHistory=[...old,...data.items]
 }
 chatStatus(t('Country group','Rukunin ƙasa'))
 if(!sending)$('#sendMsg').disabled=false
 drawMessages(past,force)
 }catch(err){if(e===epoch&&seq===latest)chatStatus(t('Unable to connect. Retrying…','Ba a haɗu ba. Ana sake gwadawa…'))}
}
function drawMessages(past,force){
 const area=$('#thread'),near=area.scrollHeight-area.scrollTop-area.clientHeight<80,oldHeight=area.scrollHeight,initial=!prev
 const stamp=JSON.stringify([chatHistory,older]);if(prev===stamp&&!force)return;prev=stamp
 let day=''
 area.innerHTML=(older?btn('chat:older',t('Earlier messages','Saƙonnin baya'),'soft earlier'):'')+chatHistory.map(item=>{
 const date=new Date(item.sent),key=date.toLocaleDateString(d.ha?'ha':'en-GB',{dateStyle:'medium'})
 const sep=day===key?'':'<div class="day">'+key+'</div>';day=key
 return sep+'<article class="bubble '+(item.mine?'mine':'')+'"><b>'+esc(item.mine?t('You','Kai'):item.label)+'</b>'+(item.quote?'<blockquote>'+esc(item.author)+'<br>'+esc(item.quote.slice(0,100))+'</blockquote>':'')+'<p dir="auto">'+esc(item.content)+'</p><div class="bubbleTools"><time>'+date.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'</time>'+btn('chat:reply:'+item.id,t('Reply','Amsa'))+(item.mine?btn('chat:remove:'+item.id,t('Delete','Goge')):'')+'</div></article>'
 }).join('')+(!chatHistory.length?'<div class="chatEmpty">'+icon('Community')+'<h3>'+t('Start the conversation','Fara tattaunawa')+'</h3>'+t('Be the first to say hello in ','Fara gaisuwa a ')+esc(countryName(room))+'.</div>':'')
 if(past)area.scrollTop+=area.scrollHeight-oldHeight
 else if(initial||near||force)area.scrollTop=area.scrollHeight
}
async function sendMessage(event){
 event.preventDefault()
 const input=$('#message'),body=input.value.trim(),e=epoch
 if(!body||sending)return
 const prior=retries[room],payload=prior&&prior.body===body&&prior.reply===quoteId?prior:{action:'send',body,reply:quoteId,nonce:crypto.randomUUID()}
 sending=true;retries[room]=payload;$('#sendMsg').disabled=true;input.readOnly=true
 try{
 await chatApi(room,payload)
 if(e!==epoch)return
 delete retries[room];delete drafts[room];input.value='';input.style.height='auto';quoteId=null;$('#quote').innerHTML=''
 await syncChat(false,true)
 }catch(err){
 if(e===epoch){if(err.message==='409'){quoteId=null;$('#quote').innerHTML=''}
 modal(t('Message not confirmed','Ba a tabbatar da saƙon ba'),err.message==='429'?t('Wait a minute before trying again.','Jira minti ɗaya kafin sake gwadawa.'):t('Your text is still in the composer. Check the connection and retry.','Rubutunka yana nan. Duba haɗin intanet sannan ka sake gwadawa.'))}
 }finally{if(e===epoch){sending=false;input.readOnly=false;$('#sendMsg').disabled=false;if(!dlg.open)input.focus()}}
}
async function chatAction(a){
 const [,action,key]=a.split(':'),e=epoch
 if(action==='list'||action==='chapters'){chatTab=Number(action==='chapters');render();return}
 if(action==='back'){chatTab=0;return act('diaspora')}
 if(action==='open'){dlg.close();location.hash='diaspora-'+key;return}
 if(action==='older')return syncChat(true)
 if(action==='add'){
 modal(t('Add country','Ƙara ƙasa'),'<input id="regionPicker" type="search" placeholder="'+t('Search countries','Nemo ƙasa')+'"><div id="options">'+countryRows('',true)+'</div>')
 $('#regionPicker').oninput=ev=>$('#options').innerHTML=countryRows(ev.target.value,true);return
 }
 if(action==='select')return modal(countryName(key),t('Create a shared country room for everyone with site access?','A buɗe ɗakin tattaunawa ga duk masu shiga shafin?')+'<div class="wrap">'+go('chat:create:'+key,t('Create room','Buɗe ɗaki'))+btn('chat:add',t('Back','Baya'),'soft')+'</div>')
 if(action==='create'){
 try{await chatApi(key,{action:'create'});if(e===epoch){roomCodes=[...new Set([key,...roomCodes])];chatAction('chat:open:'+key)}}catch{if(e===epoch)modal(t('Could not create room','Ba a buɗe ɗaki ba'),go('chat:create:'+key,t('Retry','Sake gwadawa')))}return
 }
 if(action==='reply'||action==='cancel'){
 const item=chatHistory.find(x=>x.id===Number(key));quoteId=item?.id??null
 $('#quote').innerHTML=item?'<div class="replyBox"><span>'+esc(item.content.slice(0,85))+'</span>'+btn('chat:cancel',t('Cancel','Soke'),'link')+'</div>':'';$('#message').focus();return
 }
 if(action==='remove')return modal(t('Delete your message?','A goge saƙonka?'),t('This removes it for everyone in this room.','Za a goge shi ga kowa a ɗakin.')+'<div class="wrap">'+go('chat:delete:'+key,t('Delete','Goge'))+btn('close',t('Cancel','Soke'),'soft')+'</div>')
 if(action==='delete'){
 try{await chatApi(room,{action:'delete',id:Number(key)});if(e===epoch){dlg.close();chatHistory=chatHistory.filter(x=>x.id!==Number(key));drawMessages(false,false);syncChat()}}catch{if(e===epoch)modal(t('Could not delete','An kasa gogewa'),btn('close',t('Close','Rufe'),'soft'))}
 }
}
window.addEventListener('online',()=>{if($('#chatStatus'))syncChat()})
