function memberPortrait(){
 if(window.familyProfile&&!d.portrait)return '<span class="photoBlank">'+icon('Family')+'</span>'
 return '<img class="memberPhoto" alt="'+esc(primaryMember.name)+'" src="'+(/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(d.portrait||'')?d.portrait:'member-placeholder.svg')+'">'
}
function compactID(){
 return btn('id',memberPortrait()+'<span>'+menu()[8][1]+'<small>'+esc(houses[primaryMember.house][0])+'</small></span>'+icon('next'),'compactID')
}
const primaryMember=window.familyProfile||{name:'Amina Musa Demo',father:'Musa',generation:3,house:5,number:'ZSA-DEMO01'}
const parentPreview={name:'Musa',father:'Demo House 06',generation:2,house:5,number:'—'}
const cardTheme=member=>Number(member.generation)===2?' goldID':''
function frontID(member=primaryMember){
 const gold=!!cardTheme(member)
 const portrait=member===primaryMember?memberPortrait():member.photo?'<img class="memberPhoto" alt="" src="'+esc(member.photo)+'">':'<span class="photoBlank">'+icon('Family')+'</span>'
 const dates=member===primaryMember?birthDetails():birthDetails(member.birth||'')
 return '<article class="memberID'+cardTheme(member)+'"><div class="idTop"><img src="emblem192.png" alt=""><div><b>ZSA Demo Association</b><small>'+t('Family identity card','Katin shaidar iyali')+'</small></div></div>'+
 '<div class="idBody"><div class="idPortrait">'+portrait+'</div><div><small>'+t('Member name','Sunan memba')+'</small><h3>'+esc(member.name)+'</h3><small>'+t('Family ID','Lambar mutum')+'</small><b class="memberNumber">'+esc(member.number)+'</b>'+dates+'</div></div>'+
 '<div class="idFacts"><div><small>'+((gold||window.familyProfile)?t('Founding House','Gidan asali'):t('House · Grandfather','Gida · Kaka'))+'</small><b>'+esc(houses[member.house][0])+'</b><small class="houseCode">'+code(member.house)+'</small></div><div><small>'+(member.mother?t('Mother','Uwa'):t('Father','Uba'))+'</small><b>'+esc(member.mother||member.father||'—')+'</b></div><div><small>'+t('Generation','Zamani')+'</small><b>'+esc(member.generation)+'</b></div></div>'+
 '<div class="idBase"><strong>ZSA One</strong><span>'+t('Sample ID · Unverified','Misalin kati · Ba a tabbatar ba')+'</span></div></article>'
}
function showID(){
 if(window.familyProfile)return modal(menu()[8][1],pass()+'<div class="wrap">'+btn('printID',t('Print both sides','Buga ɓangarorin biyu'),'primary')+btn('portrait',t('Passport photo','Hoton fasfo'),'soft')+'</div>')
 modal(menu()[8][1],pass()+'<div class="wrap">'+btn('printID',t('Print both sides','Buga ɓangarorin biyu'),'primary')+btn('editBirth',t('Date of birth','Ranar haihuwa'),'soft')+btn('portrait',icon('media')+t('Change photo','Sauya hoto'),'soft')+btn('ancestry',icon('tree')+t('View lineage','Duba zuri’a'),'link')+'</div><small>'+t('Demo House 06 is Musa’s father and Amina’s grandfather. The membership number is a sample pending verification.','Demo House 06 mahaifin Musa ne kuma kakan Amina. Lambar memba misali ce kawai.')+'</small>'+'<div class="wrap">'+btn('goldPreview',t('Preview Generation 2 card','Duba katin zamani na 2'),'goldPreview')+btn('register',menu()[14][1],'link')+'</div>')
}
function showAncestry(){
 const lines=[['Demo Founder',t('Great-grandfather','Kakan uba')],['Demo House 06',t('Grandfather','Kaka')+' · '+code(5)],['Musa',t('Father','Uba')],['Amina Musa Demo',t('Cardholder','Mai kati')]]
 modal(t('Family lineage','Zuri’ar iyali'),'<ol class="ancestors">'+lines.map(([name,label])=>'<li><span aria-hidden="true"></span><div><b>'+name+'</b><small>'+label+'</small></div></li>').join('')+'</ol><small>'+t('Family-provided lineage · Pending elder review','Bayanin iyali · Ana jiran tabbatarwar dattawa')+'</small>'+btn('id',menu()[8][1],'soft'))
}
function savePortrait(value){
 let prior=d.portrait
 if(value)d.portrait=value;else delete d.portrait
 try{save()}catch{d.portrait=prior;return modal(t('Photo not saved','Ba a ajiye hoton ba'),t('Check your browser storage and try again.','Duba sararin ma’aji sannan a sake gwadawa.'))}
 render();showID()
}
function editPortrait(){
 const adjust=(key,label,value,min,max)=>'<label>'+label+'<input type="range" id="'+key+'" value="'+value+'" min="'+min+'" max="'+max+'"></label>'
 modal(t('Passport photo','Hoton fasfo'),'<small>'+t('Choose a clear, front-facing headshot. Only the cropped portrait stays in this browser. Anyone using it can see the photo.','Zaɓi hoto mai kyau na fuska. A wannan burauza kawai ake adana hoton da aka yanke. Duk mai amfani da ita zai iya ganinsa.')+'</small><label>'+t('Choose photo','Zaɓi hoto')+'<input type="file" id="headshot" accept="image/jpeg,image/png,image/webp"></label><small role="alert" id="photoError"></small><div id="crop" hidden><canvas id="portraitCanvas" width="350" height="450"></canvas>'+adjust('zoom',t('Zoom','Girma'),100,100,300)+adjust('panX',t('Horizontal position','Matsayin kwance'),50,0,100)+adjust('panY',t('Vertical position','Matsayin tsaye'),50,0,100)+'</div><div class="wrap"><button class="primary" hidden id="savePhoto">'+t('Save photo','Ajiye hoto')+'</button>'+btn('id',t('Cancel','Soke'),'link')+(d.portrait?btn('removePhoto',t('Restore original photo','Mayar da hoton farko'),'link'):'')+'</div>')
 const picker=$('#headshot'),canvas=$('#portraitCanvas'),ctx=canvas.getContext('2d'),crop=$('#crop'),saveBtn=$('#savePhoto'),msg=$('#photoError')
 let current=0
 picker.onchange=async()=>{
 const file=picker.files[0],token=++current
 crop.hidden=saveBtn.hidden=true;msg.textContent=''
 if(!file)return
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15000000){msg.textContent=t('Choose a JPEG, PNG or WebP up to 15 MB.','Zaɓi JPEG, PNG ko WebP da bai wuce 15 MB ba.');return}
 const url=URL.createObjectURL(file),pic=new Image()
 try{
 pic.src=url;await pic.decode()
 if(!picker.isConnected||token!==current)return
 const zoom=$('#zoom'),panX=$('#panX'),panY=$('#panY')
 zoom.value=100;panX.value=panY.value=50
 function draw(){
 const factor=Math.max(350/pic.naturalWidth,450/pic.naturalHeight)*zoom.value/100,w=pic.naturalWidth*factor,h=pic.naturalHeight*factor
 ctx.fillStyle='white';ctx.fillRect(0,0,350,450);ctx.drawImage(pic,(350-w)*panX.value/100,(450-h)*panY.value/100,w,h)
 }
 crop.hidden=saveBtn.hidden=false;crop.oninput=draw;draw()
 saveBtn.onclick=()=>savePortrait(canvas.toDataURL('image/jpeg',.91))
 }catch{msg.textContent=t('Unable to open that image. Try another photo.','An kasa buɗe hoton. Zaɓi wani.')}finally{URL.revokeObjectURL(url)}
 }
}

const profileBirth=window.memberBirth||''
function todayISO(){
 const now=new Date()
 return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
}
function ageOn(birth,day=todayISO()){
 return Number(day.slice(0,4))-Number(birth.slice(0,4))-Number(day.slice(5)<birth.slice(5))
}
function birthDetails(date=d.birth??profileBirth){
 const valid=/^\d{4}-\d\d-\d\d$/.test(date)&&date<=todayISO()&&Number.isFinite(Date.parse(date))
 const formatted=valid?new Date(date+'T12:00:00Z').toLocaleDateString(d.ha?'ha':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'—'
 return '<div class="birthFields"><div><small>'+t('Date of birth','Ranar haihuwa')+'</small><b>'+formatted+'</b></div><div><small>'+t('Age','Shekaru')+'</small><b>'+(valid?ageOn(date):'—')+'</b></div></div>'
}
function editBirth(){
 modal(t('Date of birth','Ranar haihuwa'),'<form id="birthForm"><label>'+t('Amina’s date of birth','Ranar haihuwar Amina')+'<input required type="date" name="birthday" min="1900-01-01" max="'+todayISO()+'" value="'+esc(d.birth??profileBirth)+'"></label><small>'+t('Age updates automatically. Changes are saved in this browser and appear on the printed card.','Shekaru za su sabunta da kansu. Ana ajiye canje-canje a wannan burauza kuma za su bayyana a katin da aka buga.')+'</small><div class="wrap"><button class="primary">'+t('Save date','Ajiye ranar')+'</button></div></form>'+btn('id',t('Cancel','Soke'),'link'))
 $('#birthForm').onsubmit=e=>{e.preventDefault();d.birth=e.target.elements.birthday.value;save();render();showID()}
}
async function printMemberID(member=primaryMember){
 if($('#printOnly'))return
 const sheet=document.createElement('div')
 sheet.id='printOnly';sheet.innerHTML=frontID(member)+backID(member);sheet.setAttribute('aria-hidden','true');document.body.appendChild(sheet)
 const remove=()=>{sheet.remove();window.removeEventListener('afterprint',remove)}
 try{
 await Promise.all([...sheet.querySelectorAll('img')].map(img=>img.decode()))
 window.addEventListener('afterprint',remove)
 window.print()
 setTimeout(remove,60000)
 }catch{remove();modal(t('Printing unavailable','An kasa bugawa'),t('Check that the portrait is loaded and open the card in your browser to print.','Tabbatar hoton ya bayyana sannan a buɗe katin a burauza domin bugawa.')+btn('id',menu()[8][1],'soft'))}
}

function backID(member=primaryMember){
 return '<article class="memberID reverseID'+cardTheme(member)+'"><div class="reverseHead"><img src="emblem512.png" alt="ZSA Demo Association"><div><strong>ZSA <em>One</em></strong><span>ZSA Demo Association</span></div></div>'+
 '<div class="reverseMotto" lang="ha">zumunci, mutumci Da taimakon Al-umma</div>'+
 '<div class="reverseFoot"><b>'+esc(member.number)+'</b><span>'+t('Sample ID · Unverified','Misalin kati · Ba a tabbatar ba')+'</span></div></article>'
}
function pass(member=primaryMember){
 return '<div class="idWallet"><div class="idStage"><div class="idTurn"><div class="idFace">'+frontID(member)+'</div><div class="idFace rear" aria-hidden="true">'+backID(member)+'</div></div><button type="button" class="flipTarget" aria-label="'+t('Show back of card','Nuna bayan kati')+'"></button></div>'+
 '<div class="idChoices"><button type="button" data-face="front" aria-pressed="true">'+t('Front','Gaba')+'</button><button type="button" data-face="back" aria-pressed="false">'+t('Back','Baya')+'</button><small>'+t('Tap card to flip','Taɓa kati don juyawa')+'</small></div></div>'
}
function setFace(wallet,back){
 wallet.classList.toggle('turned',back)
 wallet.querySelector('.idFace').setAttribute('aria-hidden',String(back))
 wallet.querySelector('.rear').setAttribute('aria-hidden',String(!back))
 wallet.querySelector('[data-face="front"]').setAttribute('aria-pressed',String(!back))
 wallet.querySelector('[data-face="back"]').setAttribute('aria-pressed',String(back))
 wallet.querySelector('.flipTarget').setAttribute('aria-label',back?t('Show front of card','Nuna gaban kati'):t('Show back of card','Nuna bayan kati'))
}
document.addEventListener('click',e=>{
 const control=e.target.closest('.flipTarget,[data-face]')
 if(!control)return
 const wallet=control.closest('.idWallet')
 setFace(wallet,control.dataset.face?control.dataset.face==='back':!wallet.classList.contains('turned'))
})

function showGoldCard(){
 modal(t('Generation 2 · Preview','Zamani na 2 · Misali'),pass(parentPreview)+'<div class="wrap">'+btn('printGold',t('Print both sides','Buga ɓangarorin biyu'),'primary')+btn('id',menu()[8][1],'soft')+'</div><small>'+t('Musa’s sample card. Unconfirmed details are left blank.','Misalin katin Musa. An bar wuraren bayanan da ba a tabbatar ba.')+'</small>')
}
