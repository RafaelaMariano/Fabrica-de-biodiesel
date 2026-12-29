import {readFileSync,writeFileSync,mkdirSync,cpSync,readdirSync} from 'node:fs'
const root='http://127.0.0.1:9400'
if(process.argv.includes('--snapshot')){
  const html=(await (await fetch(root)).text()).replaceAll('\\/','/').replaceAll(root+'/wp-content/themes/soli3/','/').replaceAll(root+'/#','#')
  const body=html.slice(html.indexOf('<body'),html.indexOf('<script type="speculationrules">'))
  if(!body.includes('data-film')||body.includes('127.0.0.1')||!body.includes('</footer>'))throw Error('Verifique a home')
  writeFileSync('home.html',body)
}
mkdirSync('public',{recursive:true})
const main=Object.values(JSON.parse(readFileSync('dist/manifest.json'))).find(v=>v.isEntry)
writeFileSync('public/index.html',`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soli3 — Da origem à transformação</title><link rel="stylesheet" href="/dist/${main.css[0]}"></head>${readFileSync('home.html','utf8')}<script type="module" src="/dist/${main.file}"></script></body></html>`)
cpSync('dist/assets','public/dist/assets',{recursive:true})
for(const dir of ['media','media/3d','src']){
  for(const file of readdirSync(dir))if(/\.(webp|glb|png|svg)$/i.test(file))cpSync(dir+'/'+file,'public/'+dir+'/'+file)
}
