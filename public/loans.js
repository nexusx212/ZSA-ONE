const loanTitle=()=>t('Loan applications','Buƙatun rance')
const purposes=()=>[t('Education','Ilimi'),t('Agriculture','Noma'),t('Small business','Ƙaramin kasuwanci'),t('Household needs','Bukatar gida'),t('Other','Sauran')]
const sources=()=>[t('Salary','Albashi'),t('Business income','Kuɗin kasuwanci'),t('Farm income','Kuɗin noma'),t('Other income','Sauran kuɗin shiga')]
const conflicts=()=>[t('None known','Babu wanda na sani'),t('Possible conflict','Akwai yiwuwar rikici'),t('Unsure','Ban tabbatar ba')]
const loanFields=()=>[
 ['purpose',t('Purpose','Dalili'),purposes()],
 ['amount',t('Requested amount (₦)','Adadin rance (₦)'),1],
 ['term',t('Preferred term in months','Tsawon lokaci a watanni'),1],
 ['source',t('Repayment source','Hanyar biyan rance'),sources()],
 ['income',t('Monthly take-home income (₦)','Kuɗin shiga na wata (₦)'),0],
 ['expenses',t('Monthly expenses excluding loans (₦)','Kashe kuɗi a wata ban da rance (₦)'),0],
 ['debt',t('Existing monthly loan payments (₦)','Biyan bashin da ake yi a wata (₦)'),0],
 ['conflict',t('Any conflict of interest with a potential reviewer?','Akwai saɓanin maslaha da mai duba buƙata?'),conflicts()]]
const loanNote=()=>'<div class="financeNote">'+t('Practice only. Use fictional figures. Drafts are visible to anyone using this browser. Applications cannot be submitted until lending approvals are in place.','Gwaji kawai. Yi amfani da adadin kuɗin gwaji. Duk mai amfani da wannan burauza zai iya ganin bayanan. Ba a buɗe karɓar buƙatu ba.')+'</div>'
function loanPage(){
const items=(d.loans||[]).map((r,i)=>row('loan:open:'+i,purposes()[r.purpose]||t('New draft','Sabuwar buƙata'),r.date+' · '+(r.ready?t('Reviewed locally','An duba a nan'):t('Draft','Buƙata'))+' · '+t('Unsent','Ba a aika ba'),tile('book',0))).join('')
return '<div class="loanpage">'+btn('bank',icon('bank')+'ZSA Bank','link')+'<section class="banktop"><h1>'+loanTitle()+'</h1><p>'+t('Plan a request and check your monthly budget.','Shirya buƙata da duba kasafin kuɗin wata.')+'</p>'+btn('loan:new',icon('plus')+t('New loan draft','Sabuwar buƙatar rance'),'white')+'</section>'+loanNote()+panel(heading(t('My loan drafts','Buƙatun rance na'))+(items||'<p class="muted">'+t('Your saved drafts will appear here.','Za a nuna buƙatun da ka ajiye a nan.')+'</p>'))+'</div>'
}
let loanWork,loanIndex
function loanAction(a){
const [,action,id]=a.split(':')
if(action==='new'||action==='open'){
 loanIndex=action==='new'?-1:Number(id)
 loanWork=loanIndex<0?{}:{...d.loans[loanIndex]}
 return loanWork.ready?loanReview():loanForm(0)
}
if(action==='edit')return loanForm(Number(id))
if(action==='remove')return modal(t('Delete this draft?','A goge wannan buƙatar?'),'<p>'+t('This cannot be undone.','Ba za a iya dawo da ita ba.')+'</p><div class="wrap">'+btn('loan:open:'+loanIndex,t('Cancel','Soke'),'soft')+go('loan:confirm',t('Delete','Goge'))+'</div>')
if(action==='confirm'&&loanIndex>=0){d.loans.splice(loanIndex,1);save();dlg.close();render()}
}
function storeLoan(ready){
 const draft={...loanWork,ready,date:new Date().toLocaleDateString('en-GB')}
 d.loans??=[]
 if(loanIndex<0)d.loans.unshift(draft)
 else d.loans[loanIndex]=draft
 save();dlg.close();render();loanWork=null
}
function loanButtons(){
return loanIndex<0?'':btn('loan:remove',t('Delete draft','Goge buƙata'),'link')
}
function loanForm(step){
 const fields=loanFields().slice(step?3:0,step?8:3)
 const html=fields.map(([key,label,rule])=>{
 const val=loanWork[key]??''
 const input=Array.isArray(rule)?'<select required name="'+key+'"><option value="">'+t('Choose','Zaɓi')+'</option>'+rule.map((v,j)=>'<option value="'+j+'" '+(val===String(j)?'selected':'')+'>'+v+'</option>').join('')+'</select>':'<input required inputmode="numeric" type="number" min="'+rule+'" step="1" max="'+(key==='term'?120:999999999)+'" name="'+key+'" value="'+esc(val)+'">'
 return '<label>'+label+input+'</label>'
 }).join('')
 modal((step?'2':'1')+' / 3 · '+(step?t('Monthly budget','Kasafin wata'):t('Loan details','Bayanin rance')), '<form class="loanform">'+loanNote()+html+'<div class="wrap">'+(step?'<button type="button" id="previous">'+t('Back','Baya')+'</button>':'')+'<button type="submit" class="primary">'+(step?t('Review draft','Duba buƙata'):t('Continue','Ci gaba'))+'</button><button type="button" class="soft" id="partial">'+t('Save draft','Ajiye')+'</button></div></form>'+loanButtons())
 const form=dlg.querySelector('form')
 function capture(){Object.assign(loanWork,Object.fromEntries(new FormData(form)))}
 form.onsubmit=e=>{e.preventDefault();capture();step?loanReview():loanForm(1)}
 if(step)$('#previous').onclick=()=>{capture();loanForm(0)}
 $('#partial').onclick=()=>{
 for(const el of form.elements)if(el.name&&(el.validity.badInput||el.value!==''&&!el.validity.valid)){el.reportValidity();return}
 capture();storeLoan(false)
 }
}
function loanReview(){
 const balance=Number(loanWork.income)-Number(loanWork.expenses)-Number(loanWork.debt)
 let details=loanFields().map(([key,label,rule])=>'<div class="loanline"><small>'+label+'</small><b>'+esc(Array.isArray(rule)?rule[loanWork[key]]:key==='term'?loanWork[key]:money(Number(loanWork[key])))+'</b></div>').join('')
 modal('3 / 3 · '+t('Review draft','Duba buƙata'),'<div class="pass"><small>'+t('Monthly balance before a new loan','Ragowar wata kafin sabon rance')+'</small><h2>'+money(balance)+'</h2></div><p class="muted">'+t('Income less expenses and existing repayments. This is a budget calculation only.','Kuɗin shiga bayan kashe kuɗi da biyan bashi. Lissafin kasafi ne kawai.')+'</p>'+details+loanNote()+'<div class="wrap">'+btn('loan:edit:0',t('Edit details','Gyara bayani'),'soft')+btn('loan:edit:1',t('Edit budget','Gyara kasafi'),'soft')+'</div><form class="loanform"><label><input type="checkbox" required> '+t('I agree to save this sample draft in this browser only.','Na yarda a ajiye wannan gwajin a burauzar nan kawai.')+'</label><button class="primary">'+t('Save reviewed draft','Ajiye bayan dubawa')+'</button></form>'+loanButtons())
 dlg.querySelector('form').onsubmit=e=>{e.preventDefault();storeLoan(true)}
}
