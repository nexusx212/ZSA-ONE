const enrollmentSteps=[
 ['Personal details','Bayanan kai'],['Family connections','Dangantakar iyali'],['Location & contact','Wuri da tuntuɓa'],['Education & career','Ilimi da aiki'],['Review & consent','Dubawa da amincewa']
]
// Each row contains the field, English and Hausa labels, input type or choices and required flag.
const enrollmentFields=[
 [
 ['first','First name','Suna','text',true],['last','Surname','Sunan iyali','text',true],
 ['middle','Other names','Sauran sunaye','text'],['known','Name used in the family','Sunan da aka san ka da shi a gida','text'],
 ['birth','Date of birth','Ranar haihuwa','date',true],['gender','Gender','Jinsi',[['Female','Mace'],['Male','Namiji'],['Prefer not to say','Ba zan faɗa ba']]],
 ['birthplace','Town of birth','Garin haihuwa','text']],
 [
 ['house','Founding House','Gidan asali','house',true],
 ['branch','Line of descent','Ta ɓangaren wane?', [['Father','Uba'],['Mother','Uwa'],['Both parents','Duka biyun']],true],
 ['father','Father’s full name','Cikakken sunan uba','text',true],['mother','Mother’s full name','Cikakken sunan uwa','text',true],
 ['grandparent','Grandparent on this line','Kaka a wannan ɓangaren','text',true],
 ['relative','Relative who can confirm your connection','Ɗan uwa mai tabbatar da dangantaka','text',true],
 ['relation','Relationship to you','Dangantakarku','text',true],
 ['ref','Relative’s ZSA ID, if known','Lambar ZSA ta dangin idan an sani','text'],
 ['lineage','Other ancestors or a second House','Sauran kakanni ko gida na biyu','textarea']],
 [
 ['phone','Phone with country code','Waya da lambar ƙasa','tel'],['country','Country of residence','Ƙasar zama','text',true],
 ['state','State or region','Jiha ko yanki','text'],['city','City or town','Birnin ko garin zama','text',true],
 ['origin','Hometown or LGA','Garin asali ko ƙaramar hukuma','text'],
 ['language','Preferred language','Harshen da aka fi so',[['English','Turanci'],['Hausa','Hausa'],['Both','Duka biyun']],true]],
 [
 ['education','Highest education','Matakin karatu',[['Primary','Firamare'],['Secondary','Sakandare'],['Qur’anic or Islamic education','Ilimin addini'],['Vocational training','Koyon sana’a'],['Diploma','Difloma'],['Bachelor’s degree','Digiri na farko'],['Postgraduate','Digiri na gaba'],['Other','Sauran']]],
 ['status','Employment status','Matsayin aiki',[['Employed','Mai aiki'],['Self-employed','Mai sana’a'],['Business owner','Mai kasuwanci'],['Student','Ɗalibi'],['Apprentice','Mai koyon sana’a'],['Seeking work','Mai neman aiki'],['Caregiver','Mai kula da iyali'],['Retired','Mai ritaya'],['Not currently working','Ba na aiki yanzu'],['Other','Sauran'],['Prefer not to say','Ba zan faɗa ba']],true],
 ['profession','Profession, trade or field of study','Aiki, sana’a ko fannin karatu','text'],
 ['sector','Industry or sector','Fanni','text'],['employer','Employer, business or school','Ma’aikata, kasuwanci ko makaranta','text'],
 ['skills','Skills and expertise','Ƙwarewa','textarea'],['career','Career goals or mentoring interests','Burinka na aiki ko sha’awar ba da shawara','textarea']]
]
function houseOption(name,i){
 return name+' · ZSA-H'+String(i+1).padStart(3,'0')
}
function parentApplies(key,branch){
 if(key!=='father'&&key!=='mother')return true
 return branch==='Both parents'||branch===(key==='father'?'Father':'Mother')
}
function enrollmentIssue(data,houseNames){
 if(!data||typeof data!=='object'||Array.isArray(data))return 'first'
 for(const [key,,,type,required] of enrollmentFields.flat()){
  if(!parentApplies(key,data.branch))continue
  const val=data[key]??''
  if(key==='house'&&!houseNames?.some((name,i)=>houseOption(name,i)===val))return key
  if(typeof val!=='string'||val.length>(type==='textarea'?400:100)||required&&val.trim().length<2)return key
  if(!val)continue
  if(Array.isArray(type)&&!type.some(x=>x[0]===val))return key
  if(['first','last','father','mother','grandparent','relative','relation','country','city'].includes(key)&&!/[\p{L}]/u.test(val))return key
  if(key==='phone'&&(!/^\+?[0-9 ()-]+$/.test(val)||!/^\d{7,15}$/.test(val.replace(/\D/g,''))))return key
  if(key==='birth'){
   const now=new Date().toISOString().slice(0,10),date=new Date(val+'T00:00:00Z')
   if(!/^\d{4}-\d\d-\d\d$/.test(val)||!isFinite(date)||date.toISOString().slice(0,10)!==val||val<'1900-01-01'||val>String(+now.slice(0,4)-18)+now.slice(4))return key
  }
 }
 if(data.status&&['Employed','Self-employed','Business owner','Student','Apprentice'].includes(data.status)&&!data.profession?.trim())return 'profession'
 return null
}
