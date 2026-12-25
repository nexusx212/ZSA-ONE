// Family records are fetched on demand and never saved to device storage.
let houseTotals={},treeRequest=0
const familyFounder='Demo Founder'
function housePage(i){
 return '<div class="houseView"><div class="title">'+btn('tree','‹ '+t('All Houses','Dukan gidaje'),'link')+btn('refreshHouse',t('Refresh','Sabunta'),'link')+'</div>'+
 '<section class="treeHead"><small>'+esc(familyFounder)+' · G0</small><h1>'+esc(houses[i][0])+'</h1><span>G1 · '+code(i)+'</span></section>'+
 '<section id="houseBranch" aria-live="polite">'+t('Loading family tree…','Ana ɗora bishiyar zuri’a…')+'</section>'+
 '<details class="panel houseNotes"><summary>'+t('Founding record','Bayanan asali')+'</summary><p>'+esc(houses[i][1])+'</p><small>'+t('Founding names and notes await elder review.','Ana jiran dattawa su tabbatar da bayanan asali.')+'</small><small>'+t('Local drafts do not update this tree. Members are added through signup and approval.','Rubutun gwaji ba ya sauya bishiyar. Ana ƙara membobi bayan rajista da amincewa.')+'</small>'+go('apply'+i,t('Draft affiliation request','Rubuta buƙatar shiga gida'))+'</details></div>'
}
function renderBranch(members){
 const byId=new Map(members.map(m=>[m.id,m])),children=new Map(),levels=new Map()
 for(const m of members){
  if(!levels.has(m.generation))levels.set(m.generation,[])
  levels.get(m.generation).push(m)
  for(const side of ['father','mother']){
   const id=m[side]?.id
   if(!byId.has(id))continue
   if(!children.has(id))children.set(id,[])
   children.get(id).push(m)
  }
 }
 const jump=m=>btn('relative:'+m.id,esc(m.name)+' ↗','kinLink')
 function card(m){
  const sides=m.branch==='Both parents'?['father','mother']:m.branch==='Mother'?['mother']:['father']
  const parents=sides.map(side=>{
   const relative=m[side],linked=byId.get(relative?.id)
   const label=side==='father'?t('Father','Uba'):t('Mother','Uwa')
   return '<div class="kinLine"><small>'+label+'</small>'+(linked?jump(linked):relative?.name?esc(relative.name):t('Name private','An ɓoye suna'))+'</div>'
  }).join('')
  const descendants=children.get(m.id)||[]
  return '<article class="kinCard'+(m.mine?' myNode':'')+'" id="member-'+m.id+'" tabindex="-1">'+
   '<h3>'+esc(m.name)+(m.mine?' <span class="tag">'+t('You','Kai')+'</span>':'')+'</h3>'+
   (m.grandparent?'<div class="kinLine"><small>'+t('Grandparent','Kaka')+'</small>'+esc(m.grandparent)+'</div>':'')+
   parents+(descendants.length?'<div class="kinLine"><small>'+t('Children','’Ya’ya')+'</small>'+descendants.map(jump).join('')+'</div>':'')+'</article>'
 }
 const manage=window.zsaOwner?btn('reviewAccounts',t('Review applications','Tantance buƙatu'),'soft'):''
 if(!members.length)return '<div class="emptyHouse">'+icon('tree')+'<h2>'+t('No approved members yet','Ba a tantance kowa ba tukuna')+'</h2><p>'+t('New members appear here once their House and generation are confirmed.','Sabbin membobi za su bayyana idan an tabbatar da gidansu da zamaninsu.')+'</p>'+manage+'</div>'
 const mine=members.find(m=>m.mine)
 return '<div class="branchTools"><strong>'+t('Approved members','Membobin da aka tantance')+' · '+members.length+'</strong>'+(mine?btn('relative:'+mine.id,t('Find me','Nemo ni'),'link'):'')+manage+'</div>'+
 '<small>'+t('Select a linked name to follow a verified relationship. Plain names come from signup.','Zaɓi sunan da ke da mahaɗi don duba dangantaka da aka tabbatar. Sauran sunaye daga rajista suke.')+'</small>'+
 [...levels.keys()].sort((a,b)=>a-b).map(g=>'<section class="kinLevel"><h2>'+t('Generation','Zamani')+' '+g+'</h2><div class="kinGrid">'+levels.get(g).map(card).join('')+'</div></section>').join('')
}
async function loadFamily(number){
 const serial=++treeRequest
 const target=$(number?'#houseBranch':'#results')
 if(!target)return
 try{
  const response=await fetch('/api/tree'+(number?'?house='+number:''),{cache:'no-store',signal:AbortSignal.timeout(15000)})
  if(!response.ok)throw Error()
  const data=await response.json()
  if(serial!==treeRequest||!target.isConnected)return
  if(number)target.innerHTML=renderBranch(data.members)
  else{houseTotals=data.counts;target.innerHTML=results($('#find').value)}
 }catch{
  if(serial!==treeRequest||!target.isConnected)return
  if(number)target.innerHTML='<p>'+t('Could not load this tree. Check your connection.','Ba a samu bayanai ba. Duba intanet.')+'</p>'+btn('refreshHouse',t('Try again','Sake gwadawa'),'soft')
  else{houseTotals={};target.innerHTML=results($('#find').value)}
 }
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)return
 const match=location.hash.match(/^#house-(\d+)$/)
 if(match)loadFamily(Number(match[1]))
 else if($('#find'))loadFamily()
})
