"""Generate the bilingual statements from ZSA Bank's sample ledger at build time."""
import json,subprocess
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
for f,s in [('Regular',''),('Bold','-Bold')]:
 pdfmetrics.registerFont(TTFont(f,'/usr/share/fonts/truetype/dejavu/DejaVuSans'+s+'.ttf'))
data=json.loads(subprocess.check_output(['node','-e',"""
const script=require('fs').readFileSync('public/bank.js','utf8')
const out=[]
for(const ha of [false,true])for(const q of [3,4]){
const t=(en,h)=>ha?h:en
out.push(require('vm').runInNewContext(script+'\\nquarter=q;({ha,q,filename:statementFile(),labels:kind(),totals:[total(0),total(1)],rows:period().map(r=>[...r,sampleLedger.indexOf(r)+100])})',{document:{addEventListener(){}},d:{ha},ha,q,t}))
}
console.log(JSON.stringify(out))
"""]))
for entry in data:
 q=entry['q']
 def t(a,b):return b if entry['ha'] else a
 def money(n):return f'₦{n:,.2f}'
 c=Canvas('public/'+entry['filename'],pagesize=(595,842),invariant=True)
 green='#06483E';gold='#F7D284';ink='#163933';grey='#48655F'
 def box(x,y,w,h,col):
  c.setFillColor(HexColor(col));c.rect(x,842-y-h,w,h,stroke=0,fill=1)
 def text(x,y,s,size=11,bold=False,color=ink,right=False):
  c.setFont('Bold' if bold else 'Regular',size);c.setFillColor(HexColor(color))
  (c.drawRightString if right else c.drawString)(x,842-y,s)
 title=t('Account statement','Rahoton asusu')
 c.setTitle('ZSA Bank | '+title+' | Q'+str(q)+' 2026 | SAMPLE')
 box(0,0,595,119,green);box(0,119,595,4,gold)
 c.drawImage('public/emblem192.png',36,754,58,58)
 text(109,55,'ZSA Bank',22,True,'#FFFFFF')
 text(109,77,'ZSA Demo Association',10,False,gold)
 text(556,64,t('SAMPLE ONLY','MISALI KAWAI'),12,True,gold,True)
 text(38,177,title,23,True)
 text(557,176,'Q'+str(q)+' 2026',15,True,green,True)
 text(38,203,t('Member','Memba')+'   ·   Amina Musa Demo',11,False,grey)
 text(557,203,('01 Jul – 30 Sep 2026' if q==3 else '01 Oct – 31 Dec 2026'),11,False,grey,True)
 box(38,231,519,86,'#EDF6F0')
 for j,n in enumerate(entry['totals']):
  x=55+j*254
  text(x,260,entry['labels'][j],11,False,grey)
  text(x,292,money(n),18,True,green)
 text(38,362,t('Recorded activity','Bayanan ciniki'),15,True)
 box(38,380,519,33,green)
 for x,s in [(49,t('Date','Rana')),(149,t('Reference','Lamba')),(252,t('Description','Bayani')),(545,t('Amount (NGN)','Adadi (NGN)'))]:
  text(x,401,s,10,True,'#FFFFFF',x==545)
 for j,(date,k,amount,ref) in enumerate(entry['rows']):
  y=413+42*j
  if j%2:box(38,y,519,42,'#F6F8F7')
  text(49,y+26,date,10);text(149,y+26,'DEMO-'+str(ref),10);text(252,y+26,entry['labels'][k],10)
  text(545,y+26,money(amount),11,False,ink,True)
 y=413+42*len(entry['rows'])
 box(38,y,519,1,'#9BB9AE')
 text(49,y+29,t('Total contributions','Jimillar kuɗaɗe'),12,True,green)
 text(545,y+29,money(sum(entry['totals'])),13,True,green,True)
 box(38,682,519,74,'#FFF5DC')
 text(52,708,t('Sample statement • Not valid as proof of payment','Misalin rahoto • Ba shaidar biyan kuɗi ba ne'),11,True,'#704806')
 text(52,733,t('Only sample entries are included. Unsent drafts are excluded.','Misalan ciniki kawai aka nuna. Ba a haɗa buƙatun da ba a aika ba.'),10)
 text(38,799,'ZSA One',11,True,green);text(557,799,'1 / 1',10,False,grey,True)
 c.save()
