import {win,chooseDirectory,showFile,openBrowser,zipFolder} from './windows.mjs'
import http from 'node:http'
import {promisify} from 'node:util'
import {candidate,location,missing,panelLayout} from './storage.mjs'
import {execFile} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {mkdtemp,stat,readFile,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {pipeline} from 'node:stream/promises'
import {createReadStream,createWriteStream} from 'node:fs'

process.umask(0o077)
const base=fileURLToPath(new URL('.',import.meta.url))
const session=randomBytes(32).toString('hex')
const launched=process.argv.includes('--launcher')
const launchedBy=process.ppid
let origin,mutating=false,choosing=false,pending
const runFile=promisify(execFile)
async function pickFolder(){
 if(choosing)throw Error('请先完成已打开的文件夹选择。')
 choosing=true
 pending=null
 try{
  const stdout=win?await chooseDirectory():(await runFile(join(base,'../MacOS/Shiye'),['--choose-folder'],{timeout:300000})).stdout
  if(!stdout)return null
  pending=candidate(stdout)
  return pending
 }catch(e){if(e.code||e.killed)throw Error('未能打开文件夹选择窗口，请重试。');throw e}
 finally{choosing=false}
}
const json=(res,data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))}
const actions=new Set(['layout','status','list','read','star','auto','sync','existing','import','export','storage','reveal','pick','move','backup','inspect','restore'])
const sources=['codex','gemini','chatgpt']
function call(args){
 const place=location()
 if(place.custom&&!place.available)throw Error(missing)
 return new Promise((resolve,reject)=>{
  const child=execFile(process.execPath,['--no-warnings',join(base,'engine.mjs')],{maxBuffer:192*1024**2,timeout:600000},(err,stdout)=>{
   if(err&&place.custom)return reject(Error(missing))
   if(err)return reject(Error('处理未完成，请检查磁盘空间，或分批导入文件。'))
   try{const r=JSON.parse(stdout);if(r.error)reject(Error(r.error));else resolve(r.data)}
   catch{reject(Error('读取失败，请重新打开拾页。'))}
  })
  child.stdin.on('error',()=>{})
  child.stdin.end(JSON.stringify(args))
 })
}
const staticFiles={'/':'index.html','/app.js':'app.js','/panels.mjs':'panels.mjs','/preview.mjs':'preview.mjs','/markdown-it.mjs':'markdown-it.mjs','/style.css':'style.css','/icon.svg':'icon.svg','/Shiye-Gemini.zip':'Shiye-Gemini.zip'}
const types={html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',svg:'image/svg+xml',zip:'application/zip'}
async function handle(req,res){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'")
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 if('http://'+req.headers.host!==origin || (req.headers.origin&&req.headers.origin!==origin))return json(res,{},403)
 const url=new URL(req.url,origin)
 if(req.method==='GET' && Object.hasOwn(staticFiles,url.pathname)){
  const name=staticFiles[url.pathname],data=await readFile(join(base,'ui',name))
  res.writeHead(200,{'Content-Type':types[name.split('.').pop()]+'; charset=utf-8'});res.end(data);return
 }
 if(req.method!=='POST'||req.headers['x-shiye']!==session)return json(res,{error:'请双击拾页，重新打开本机档案。'},403)
 const action=url.pathname.slice(1)
 if(!actions.has(action))return json(res,{},404)
 const mut=['sync','import','existing','star','auto','move','restore','backup'].includes(action)
 if(mut&&mutating)return json(res,{error:'正在更新对话，请稍候再试。'},409)
 if(mut)mutating=true
 let scratch
 try{
  let args={action}
  if(action==='backup'){
   scratch=await mkdtemp(join(tmpdir(),'shiye-'))
   const path=join(scratch,'archive.shiye')
   await call({action,path})
   const {size}=await stat(path)
   res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Length':size,'Content-Disposition':'attachment; filename="archive.shiye"'})
   await pipeline(createReadStream(path),res)
   return
  }
  if(action==='inspect'||action==='restore'){
   const size=Number(req.headers['content-length'])
   if(!Number.isSafeInteger(size)||size<=0||size>9*1024**3)throw Error('请选择有效的拾页备份文件。')
   scratch=await mkdtemp(join(tmpdir(),'shiye-'))
   const path=join(scratch,'archive.shiye')
   await pipeline(req,createWriteStream(path,{mode:0o600}))
   const digest=req.headers['x-shiye-digest']
   return json(res,{data:await call({action,path,digest})})
  }
  if(action==='import'){
   const src=url.searchParams.get('source')
   if(!['chatgpt','gemini'].includes(src))throw Error('请先选择平台。')
   const size=Number(req.headers['content-length'])
   if(!size||size>2**31)throw Error('请先解压，再选择不超过 2 GB 的对话文件。')
   scratch=await mkdtemp(join(tmpdir(),'shiye-'))
   const path=join(scratch,url.searchParams.get('zip')==='1'?'data.zip':'data.json')
   await pipeline(req,createWriteStream(path,{mode:0o600}))
   args={action,source:src,files:[path]}
  }else{
   let length=0;const chunks=[]
   for await(const data of req){chunks.push(data);length+=data.length;if(length>12000)throw Error('输入过长')}
   const x=JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}')
   if(action==='layout')return json(res,{data:panelLayout(x.layout)})
   args.source=sources.includes(x.source)?x.source:''
   args.bucket=['plain','project','aux'].includes(x.bucket)?x.bucket:''
   args.project=typeof x.project==='string'&&/^[a-f0-9]{32}$/.test(x.project)?x.project:''
   args.id=typeof x.id==='string'?x.id:''
   args.query=String(x.query||'').trim().slice(0,250)
   args.order=!!x.order;args.star=!!x.star;args.value=!!x.value;args.offset=Math.max(0,Number(x.offset)||0)
  }
  if(action==='storage')return json(res,{data:location()})
  if(action==='reveal'){
   const place=location()
   if(!place.available)throw Error(missing)
   await (win?showFile(place.file):runFile('/usr/bin/open',['-R',place.file])).catch(()=>{throw Error('无法打开文件夹，请检查磁盘连接。')})
   return json(res,{data:true})
  }
  if(action==='pick')return json(res,{data:await pickFolder()})
  if(action==='move'){
   if(!pending||args.id!==pending.id)throw Error('选择已失效，请重新选择文件夹。')
   args.choice=pending
   pending=null
  }
  if(action==='export'){
   scratch=await mkdtemp(join(tmpdir(),'shiye-'))
   args.path=args.id?join(scratch,'对话.md'):scratch
   const {path,n}=await call(args)
   if(!n)throw Error('没有可导出的对话。')
   let result=path
   if(!args.id){
    result=join(scratch,'archive.zip')
    if(win)await zipFolder(path,result)
    else await new Promise((resolve,reject)=>execFile('/usr/bin/zip',['-q',result,'-r','.'],{cwd:path},err=>err?reject(Error('未能生成压缩包。')):resolve()))
   }
   const buf=await readFile(result)
   res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Length':buf.length,'Content-Disposition':'attachment'})
   return res.end(buf)
  }
  json(res,{data:await call(args)})
 }catch(e){if(res.headersSent){res.destroy();return}json(res,{error:/[\u4e00-\u9fff]/.test(e.message)?e.message:'处理失败，请检查文件并重试。'},400)}
 finally{if(mut)mutating=false;if(scratch)await rm(scratch,{recursive:true,force:true}).catch(()=>{})}
}
const srv=http.createServer((req,res)=>handle(req,res).catch(()=>{if(!res.headersSent)json(res,{error:'请求失败，请重新打开拾页。'},500);else res.destroy()}))
srv.listen(0,'127.0.0.1',()=>{
 origin='http://127.0.0.1:'+srv.address().port
 const address=origin+'/#'+session
 if(win&&process.argv.includes('--windows')){
  console.log('拾页已启动，关闭此窗口即可退出。')
  openBrowser(address).catch(()=>console.log('请在浏览器中打开 '+address))
 }else console.log(address)
 if(launched)setInterval(()=>{if(process.ppid!==launchedBy)process.exit()},4000).unref()
})
async function periodic(){
 if(mutating)return
 try{
  const {auto,last}=await call({action:'status'})
  if(auto && Date.now()-last>=300000&&!mutating){mutating=true;try{await call({action:'sync'})}finally{mutating=false}}
 }catch{}
}
setInterval(periodic,60000).unref()
setTimeout(periodic,1500).unref()
