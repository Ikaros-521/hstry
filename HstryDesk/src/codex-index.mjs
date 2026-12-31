import {DatabaseSync} from 'node:sqlite'
import {existsSync,readdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,normalize,basename,sep} from 'node:path'
import {createHash} from 'node:crypto'

export const codexHome=process.env.SHIYE_CODEX||join(homedir(),'.codex')
const canonical=path=>path?normalize(path).normalize('NFC').replace(/[\\/]+$/,''):''
const key=value=>createHash('sha256').update(value).digest('hex').slice(0,32)
export const archiveId=id=>key('codex:'+id)

export function loadIndex(){
 const threads=new Map(),projects=new Map(),roots=[]
 const file=existsSync(codexHome)&&readdirSync(codexHome).filter(n=>/^state_\d+\.sqlite$/.test(n)).sort((a,b)=>b.localeCompare(a,'en',{numeric:true}))[0]
 let db,warning=''
 if(file){
  try{
   db=new DatabaseSync(join(codexHome,file),{readOnly:true})
   db.exec('PRAGMA busy_timeout=2000; BEGIN')
   const columns=db.prepare('PRAGMA table_info(threads)').all().map(c=>c.name)
   const fields=['id','title','name','source','thread_source','project_id','cwd'].filter(k=>columns.includes(k))
   for(const t of db.prepare('SELECT '+fields.join(',')+' FROM threads').iterate())threads.set(t.id,t)
   const tables=new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(r=>r.name))
   if(tables.has('projects')){
    for(const p of db.prepare('SELECT id,name FROM projects').iterate())projects.set(p.id,p)
   }
   if(tables.has('project_roots')){
    for(const r of db.prepare('SELECT project_id,path FROM project_roots').iterate()){
     const path=canonical(r.path),p=projects.get(r.project_id)
     if(path&&p){roots.push({path,p});p.root??=path}
    }
    roots.sort((a,b)=>b.path.length-a.path.length)
   }
  }catch{warning='暂时无法读取完整的 Codex 项目列表，请稍后再同步。'}
  finally{db?.close()}
 }
 function classify(meta){
  const t=threads.get(meta?.id)
  let source=t?.source??meta?.source
  if(typeof source==='string'&&source.startsWith('{'))try{source=JSON.parse(source)}catch{}
  const type=t?.thread_source
  const aux=source?.subagent?.other==='guardian'||type==='guardian_review'?'内部审核':
   type==='automation'?'自动任务':type==='agent_created_thread'?'AI 创建的会话':
   type==='subagent'||source?.subagent?'子任务':''
  if(aux)return {bucket:'aux',project:'',label:aux}
  const cwd=canonical(t?.cwd||meta?.cwd)
  const project=projects.get(t?.project_id)||roots.find(r=>cwd===r.path||cwd.startsWith(r.path+sep))?.p
  if(project)return {bucket:'project',project:key(project.root||project.id),label:project.name||basename(project.root||'')||'未命名项目'}
  return {bucket:'plain',project:'',label:'普通会话'}
 }
 return {threads,classify,warning}
}
