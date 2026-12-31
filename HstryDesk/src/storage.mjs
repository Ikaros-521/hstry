import fs from 'node:fs'
import {join,isAbsolute} from 'node:path'
import {homedir} from 'node:os'
import {randomUUID} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'

const home=process.env.SHIYE_LIBRARY || (process.platform==='win32'?join(process.env.LOCALAPPDATA||join(homedir(),'AppData','Local'),'ShiyeDesk'):join(homedir(),'Library','Application Support','ShiyeDesk'))
const pointer=join(home,'storage.json')
const filename='archive.sqlite'
export const missing='无法打开档案。请接回存储设备，检查文件位置和读写权限后重试。'

export function location(){
 let folder=home,custom=false
 try{
  const config=JSON.parse(fs.readFileSync(pointer,'utf8'))
  if(typeof config.folder!=='string'||!isAbsolute(config.folder))throw Error()
  folder=config.folder
  custom=true
 }catch(e){
  if(e.code!=='ENOENT')throw Error('存储设置无法读取，请检查 ShiyeDesk 中的 storage.json。')
 }
 const file=join(folder,filename)
 let available=false
 try{
  fs.accessSync(folder,fs.constants.W_OK)
  fs.accessSync(file,fs.constants.W_OK|fs.constants.R_OK)
  available=fs.lstatSync(file).isFile()&&fs.statSync(file).size>0
 }catch{}
 return {folder,file,custom,available}
}
export function openArchive(){
 const place=location()
 if(place.custom&&!place.available)throw Error(missing)
 if(!place.custom)fs.mkdirSync(home,{recursive:true,mode:0o700})
 // Do not let SQLite silently create an empty replacement on a disconnected drive.
 const db=new DatabaseSync(place.file)
 if(place.custom&&!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='threads'").get()){db.close();throw Error(missing)}
 return db
}
function checkTarget(folder){
 const target=join(folder,filename)
 if(!fs.statSync(folder).isDirectory())throw Error('请选择文件夹。')
 for(const suffix of ['','-wal','-shm','-journal']){
  if(fs.lstatSync(target+suffix,{throwIfNoEntry:false}))throw Error('这里已有同名档案。为避免覆盖，请新建一个文件夹。')
 }
 fs.accessSync(folder,fs.constants.W_OK)
 return target
}
export function candidate(folder){
 const place=location()
 if(!place.available)throw Error(missing)
 try{
  const actual=fs.realpathSync(folder)
  if(actual===fs.realpathSync(place.folder))throw Error('已经在使用这个文件夹。')
  return {from:place.file,folder:actual,file:checkTarget(actual),id:randomUUID()}
 }catch(e){if(e.code)throw Error('无法写入所选文件夹，请检查权限或选择其他位置。');throw e}
}
const counts=db=>['threads','files','prefs','codex_groups'].map(t=>db.prepare('SELECT count(*) AS n FROM '+t).get().n)
export function relocate(db,choice){
 const current=location()
 if(!current.available||current.file!==choice.from)throw Error('原存储位置已变更或不可用，请重新选择。')
 const tmp=pointer+'.'+randomUUID()+'.tmp'
 let created=false
 try{
  if(fs.realpathSync(choice.folder)!==choice.folder||checkTarget(choice.folder)!==choice.file)throw Error('文件夹已更改，请重新选择。')
  fs.closeSync(fs.openSync(choice.file,'wx',0o600))
  created=true
  // SQLite includes committed changes still in the WAL in this snapshot.
  db.prepare('VACUUM INTO ?').run(choice.file)
  const copy=new DatabaseSync(choice.file)
  let n
  try{
   copy.exec('PRAGMA journal_mode=WAL; BEGIN IMMEDIATE')
   const copied=counts(copy)
   if(copy.prepare('PRAGMA quick_check').get().quick_check!=='ok'||String(copied)!==String(counts(db)))throw Error('新档案校验失败，仍使用原位置。')
   copy.exec('COMMIT')
   n=copied[0]
  }finally{copy.close()}
  fs.writeFileSync(tmp,JSON.stringify({folder:choice.folder}),{mode:0o600,flag:'wx',flush:true})
  fs.renameSync(tmp,pointer)
  return {n}
 }catch(e){
  if(created)try{fs.unlinkSync(choice.file)}catch{}
  try{fs.unlinkSync(tmp)}catch{}
  if(e.code)throw Error('未能切换位置，请检查文件夹权限和剩余空间。原档案已保留。')
  throw e
 }
}

// Widths belong to this device, not to a portable conversation archive.
// The loopback port changes on each launch, so browser storage cannot persist them.
export function panelLayout(update){
 const file=join(home,'layout.json')
 let input=update
 if(input===undefined){
  try{input=JSON.parse(fs.readFileSync(file,'utf8'))}catch{return {}}
 }
 const data={}
 for(const key of ['nav','list']){
  if(Number.isInteger(input?.[key])&&input[key]>0&&input[key]<=800)data[key]=input[key]
 }
 for(const key of ['hideNav','hideList','hideReader'])if(input?.[key]===true)data[key]=true
 if(data.hideList)delete data.hideReader
 if(update!==undefined){
  fs.mkdirSync(home,{recursive:true,mode:0o700})
  const tmp=file+'.'+randomUUID()+'.tmp'
  try{
   fs.writeFileSync(tmp,JSON.stringify(data),{mode:0o600,flag:'wx'})
   fs.renameSync(tmp,file)
  }finally{fs.rmSync(tmp,{force:true})}
 }
 return data
}
