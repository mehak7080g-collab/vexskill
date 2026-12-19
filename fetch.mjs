import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {inflateSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const dir=path.dirname(fileURLToPath(import.meta.url))
const base='https://raw.githubusercontent.com/mehak7080g-collab/vexskill/main/'
const hash=x=>createHash('sha256').update(x).digest('hex')
const root=fs.existsSync(path.join(dir,'index.json'))?dir:path.resolve(dir,'../assets/vex-online')
const rows=JSON.parse(fs.readFileSync(path.join(root,'index.json')))
const [mode,...args]=process.argv.slice(2)
const read=async f=>{
 const local=path.join(root,f)
 if(fs.existsSync(local))return fs.readFileSync(local)
 try{
  const r=await fetch(base+f,{signal:AbortSignal.timeout(15000)})
  if(!r.ok)throw Error('HTTP '+r.status)
  return Buffer.from(await r.arrayBuffer())
 }catch{
  return execFileSync('curl',['-fsSL','--retry','2','--max-time','40',base+f])
 }
}
const aliases={gaari:'car',gari:'car',darakht:'tree',khirki:'window',roshni:'light',ghar:'house',awaz:'sound'}
if(mode==='search'){
 const words=args.join(' ').toLowerCase().split(/\s+/).map(x=>aliases[x]||x)
 const results=rows.filter(x=>words.every(w=>[x.id,x.kind,x.category,x.name,x.tags,x.license].join(' ').toLowerCase().includes(w))).sort((a,b)=>Number(words.includes(b.id.toLowerCase()))-Number(words.includes(a.id.toLowerCase())))
 console.log(results.length,'matches')
 for(const x of results.slice(0,40))console.log(x.id,x.kind,x.name||x.category||'',x.bytes,x.license||x.quality)
}else if(mode==='get'||mode==='verify'){
 const [id,out='vex-assets']=args
 const entries=mode==='verify'?rows:rows.filter(x=>x.id===id||(['rock','asphalt'].includes(id)&&x.kind===id))
 if(!entries.length)throw Error('No matching ID. Run search first.')
 let last,buf
 for(const x of entries){
  const parts=[]
  for(const [part,start,length] of x.parts){
   if(!Number.isSafeInteger(part)||part<0)throw Error('Invalid pack')
   if(last!==part)buf=await read('packs/'+String(part).padStart(3,'0')+'.bin')
   last=part
   parts.push(buf.subarray(start,start+length))
  }
  const data=inflateSync(Buffer.concat(parts),{maxOutputLength:x.bytes})
  if(hash(data)!==x.sha256||data.length!==x.bytes)throw Error('Integrity error '+x.id)
  if(mode==='verify')continue
  const f=path.resolve(out,x.file)
  if(!f.startsWith(path.resolve(out)+path.sep))throw Error('Invalid path')
  fs.mkdirSync(path.dirname(f),{recursive:true})
  if(!fs.existsSync(f))fs.writeFileSync(f,data,{flag:'wx'})
  else if(hash(fs.readFileSync(f))!==x.sha256)throw Error('Output differs. Choose a fresh folder.')
  console.log(f,x.author||'',x.license||'Study reference',x.source||x.url||'')
 }
 console.log(entries.length,'verified')
}else throw Error('Use search WORDS, get ID [DIR], or verify for a full local checkout')
