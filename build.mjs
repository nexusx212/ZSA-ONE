import {execFileSync} from 'node:child_process'
execFileSync('python',['statements.py'],{stdio:'inherit'})
import fs from 'node:fs'
const types={pdf:'application/pdf',html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',css:'text/css',jpg:'image/jpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml',webmanifest:'application/manifest+json'}
const assets={}
for(let file of fs.readdirSync('public')){
 let type=types[file.split('.').pop()]
 if(!type)throw Error(file)
 assets['/'+file]=[type,fs.readFileSync('public/'+file,'base64')]
}
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
if (fs.existsSync('.openai/hosting.json')) fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js',fs.readFileSync('public/countries.js','utf8')+'\nconst assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('public/fields.js','utf8')+'\n'+fs.readFileSync('public/houses.js','utf8')+'\n'+fs.readFileSync('worker/access.js','utf8')+'\n'+fs.readFileSync('worker/index.js','utf8'))
