const sampleLedger=[
 ['2026-12-07',0,1000],['2026-11-19',1,5000],['2026-11-04',0,1000],['2026-10-08',0,1000],
 ['2026-09-06',0,1000],['2026-08-15',1,2500],['2026-08-04',0,1000],['2026-07-02',0,1000]]
let quarter=4,hidden=true
const money=n=>'₦'+n.toLocaleString('en-NG'),kind=()=>[t('Youth Forum dues','Kuɗin Matasa'),t('Donation','Gudummawa'),t('Welfare','Tallafi'),t('Dues relief','Rangwame'),t('Statement','Rahoto'),t('Loans','Rance'),t('Deposit','Saka kuɗi')]
const period=()=>sampleLedger.filter(([date])=>Math.ceil(+date.slice(5,7)/3)===quarter)
const total=k=>period().reduce((n,[,type,amount])=>n+(type===k?amount:0),0)
const note=()=>'<div class="financeNote">'+t('Preview only. No money moves and no request is sent. Use sample information only.','Gwaji kawai. Ba a tura kuɗi ko buƙata. Yi amfani da bayanan gwaji kawai.')+'</div>'
function bankPage(){
const tools=['events','heart','Family','book','news','bank'].map((k,i)=>btn(i===5?'loans':'fin'+i,tile(k,i)+kind()[i],'card')).join('')
const history=period().map(r=>btn('finReceipt'+sampleLedger.indexOf(r),tile(r[1]?'heart':'events',r[1])+'<span>'+kind()[r[1]]+'<small>'+r[0]+' · '+t('Sample','Misali')+'</small></span><strong>'+(hidden?'••••':money(r[2]))+'</strong>'+icon('next'),'row')).join('')
const drafts=(d.finance||[]).map((r,i)=>row('finDraft'+i,kind()[r.type],options(r.type)[r.choice]+' · '+t('Unsent','Ba a aika ba'))).join('')
return '<div class="bank"><section class="banktop"><div class="title"><h1>'+icon('bank')+'ZSA Bank</h1>'+btn('finHide',hidden?t('Show amounts','Nuna kuɗi'):t('Hide amounts','Ɓoye kuɗi'),'soft')+'</div><p>'+t('Family finance preview · Sample records only. No live banking.','Gwajin kuɗin iyali · Misalai kawai. Ba a gudanar da harkokin banki.')+'</p><div class="totals">'+[0,1].map(k=>'<div><small>'+kind()[k]+' · Q'+quarter+' 2026</small><b>'+(hidden?'₦ ••••':money(total(k)))+'</b></div>').join('')+'</div><div class="bankActions">'+btn('finDeposit',icon('plus')+kind()[6],'depositButton')+btn('loan:new',icon('loan')+t('Loan','Rance'),'loanButton')+'</div></section><div class="quick">'+tools+'</div><div class="cols"><div>'+panel('<div class="title"><h2>'+t('My activity','Ayyukana')+'</h2><select id="quarter" aria-label="'+t('Quarter','Kwata')+'">'+[4,3].map(q=>'<option value="'+q+'" '+(quarter===q?'selected':'')+'>Q'+q+' 2026</option>').join('')+'</select></div>'+history+btn('fin4',t('View statement','Duba rahoto'),'link'))+'</div><div>'+panel(row('loans',t('Loan applications','Buƙatun rance'),t('Prepare or review a draft','Rubuta ko duba buƙata'),tile('bank',0))+row('fin5',t('Savings and investments','Adashe da zuba jari'),t('Unavailable','Ba a buɗe ba'),tile('goal',2)))+panel(heading(t('Contribution plan','Shirin biyan kuɗi'))+'<span class="tag">'+t('Pending confirmation','Ana jiran tabbaci')+'</span><h3>Youth Forum · ₦1,000</h3><p class="muted">'+t('Monthly, from the 1st to the 10th. Approved waivers carry no debt.','Kowane wata daga ranar 1 zuwa 10. Idan an yafe, babu bashi.')+'</p>'+btn('fin3',t('Request relief','Nemi rangwame'),'link'))+panel(heading(t('My drafts','Buƙatuna'))+(drafts||'<p class="muted">'+t('No drafts saved on this device.','Babu buƙatar da aka ajiye a nan.')+'</p>'))+'</div></div></div>'
}
document.addEventListener('change',e=>{if(e.target.id==='quarter'){quarter=+e.target.value;render()}})
function options(k){if(k===6)return [t('Personal deposit','Ajiyar kuɗi'),kind()[0],...options(1).map(x=>kind()[1]+' · '+x)];return [[t('Youth Forum','Ƙungiyar Matasa')],[t('Education','Ilimi'),t('Heritage','Tarihi'),t('Family projects','Ayyukan iyali')],[t('Emergency assistance','Agajin gaggawa'),t('Education support','Tallafin karatu'),t('Household support','Tallafin gida'),t('Appeal','Ɗaukaka ƙara')],[t('Waiver','Yafe kuɗi'),t('Grace period','Ƙarin lokaci'),t('Hardship review','Binciken matsin rayuwa')]][k]}
function statementFile(){return 'ZSA-Bank-Sample-2026-Q'+quarter+'-'+(d.ha?'ha':'en')+'.pdf'}
function statementDownload(){
 if(window.familyProfile)return ""
 const file=statementFile()
 return '<a class="primary pdfLink" href="'+file+'" download="'+file+'">'+icon('news')+t('Download PDF','Sauke PDF')+'</a>'
}
function finance(a){
if(a==='finDeposit')return depositForm()
if(a==='finHide'){hidden=!hidden;return render()}
let i=Number(a.match(/\d+$/)?.[0])
if(a.startsWith('finReceipt')){
const [date,k,n]=sampleLedger[i]
return modal(t('Sample receipt','Misalin rasit'),'<div class="pass"><small>DEMO-'+(100+i)+' · '+date+'</small><h2>'+money(n)+'</h2>'+kind()[k]+'</div><p>'+t('Illustration only. Invalid as proof of payment.','Misali kawai. Ba shaidar biyan kuɗi ba ce.')+'</p>')
}
if(a==='fin4')return modal(t('Sample statement','Misalin rahoto')+' · Q'+quarter+' 2026',panel([0,1].map(k=>'<div class="title">'+kind()[k]+'<b>'+money(total(k))+'</b></div>').join(''))+note()+'<div class="wrap">'+statementDownload()+btn('finCSV',t('Download CSV','Sauke CSV'),'soft')+'</div>')
if(a==='finCSV'){
let csv='SAMPLE ONLY,Date,Category,Amount NGN\r\n'+period().map(r=>['DEMO-'+(100+sampleLedger.indexOf(r)),r[0],kind()[r[1]],r[2]].join(',')).join('\r\n')
let link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));link.download='ZSA-Bank-SAMPLE-2026-Q'+quarter+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);return
}
if(a==='fin5')return modal(t('Other services','Sauran ayyuka'),'<h3>'+t('Savings circles and investments','Adashe da zuba jari')+'</h3><p>'+t('These services are closed until the association completes its reviews and approves regulated partners. No applications or deposits are accepted.','Ana jiran amincewar ƙungiya da abokan hulɗa masu lasisi. Ba a karɓar buƙatu ko kuɗi.')+'</p>')
if(a.startsWith('finDelete')){d.finance.splice(i,1);save();dlg.close();return render()}
if(a.startsWith('finDraft')){
let r=d.finance[i];return modal(kind()[r.type],'<h3>'+options(r.type)[r.choice]+'</h3><p>'+esc(r.month)+(r.amount?' · '+money(r.amount):'')+'</p>'+note()+btn('finDelete'+i,t('Delete draft','Goge buƙata'),'soft'))
}
modal(kind()[i],note()+'<form><label>'+t('Purpose','Dalili')+'<select name="choice">'+options(i).map((x,j)=>'<option value="'+j+'">'+x+'</option>').join('')+'</select></label><label>'+t('Month','Wata')+'<input type="month" required name="month" value="'+new Date().toISOString().slice(0,7)+'"></label>'+(i===3?'':'<label>'+t('Sample amount (₦)','Misalin kuɗi (₦)')+'<input name="amount" type="number" required min="1" max="999999999" inputmode="numeric" '+(i===0?'readonly value="1000"':'')+'></label>')+'<small>'+t('Saved in this browser only.','A wannan burauza kawai.')+'</small><button class="primary">'+t('Save draft','Ajiye buƙata')+'</button></form>')
dlg.querySelector('form').onsubmit=e=>{e.preventDefault();let v=new FormData(e.target);(d.finance??=[]).unshift({type:i,choice:+v.get('choice'),month:v.get('month'),amount:+v.get('amount')});save();dlg.close();if(location.hash==='#bank')render();else act('bank')}
}
function depositForm(){
 modal(kind()[6],note()+'<form id="depositForm"><label>'+t('Purpose','Dalili')+'<select name="purpose">'+options(6).map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select></label><label>'+t('Amount (₦)','Adadin kuɗi (₦)')+'<input type="number" min="1" step="1" max="999999999" inputmode="numeric" name="amount" required placeholder="5,000"></label><small>'+t('Save a draft on this device. No funds will be credited.','Ajiye a wannan na’ura. Ba za a ƙara kuɗi a asusu ba.')+'</small><button class="primary">'+t('Save deposit draft','Ajiye buƙatar saka kuɗi')+'</button></form>')
 const form=$('#depositForm'),amount=form.elements.amount,purpose=form.elements.purpose
 let prior=''
 purpose.onchange=()=>{
   if(purpose.value==='1'){prior=amount.value;amount.value='1000';amount.readOnly=true}
   else if(amount.readOnly){amount.readOnly=false;amount.value=prior}
 }
 form.onsubmit=e=>{
   e.preventDefault()
   if(!form.reportValidity())return
   const draft={type:6,choice:Number(purpose.value),month:new Date().toISOString().slice(0,7),amount:Number(amount.value)}
   ;(d.finance??=[]).unshift(draft)
   save();render()
   modal(t('Deposit draft saved','An ajiye buƙatar saka kuɗi'),'<h3>'+money(draft.amount)+'</h3><p>'+options(6)[draft.choice]+'</p>'+note()+go('close',t('Done','An gama')))
 }
}
