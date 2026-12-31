import {syncGemini} from './providers/gemini.js'
import {collect} from './collect.js'
const el=id=>document.getElementById(id)
const start=el('start'),stop=el('stop'),save=el('save'),bar=el('progress')
let stopping=false
function show(title,message){
 el('heading').textContent=title
 el('status').textContent=message
}
stop.onclick=()=>{stopping=true;stop.disabled=true;show('正在停止','等待当前请求结束，已完成的批次仍可下载。')}
start.onclick=async()=>{
 if(save.hasAttribute('href')){URL.revokeObjectURL(save.href);save.removeAttribute('href')}
 start.hidden=save.hidden=true
 bar.hidden=stop.hidden=stop.disabled=stopping=false
 bar.removeAttribute('value')
 show('正在读取会话列表','请保持此页打开。')
 const result=await collect(syncGemini,{
  stopped:()=>stopping,
  progress({detected,processed}){
   if(!detected)return
   bar.max=detected;bar.value=processed
   show('正在读取对话','已检查 '+processed+' / '+detected+' 条会话。')
  }
 })
 stop.hidden=bar.hidden=true
 start.hidden=false;start.textContent='重新读取'
 const {conversations,detected,failures,error}=result
 const n=conversations.length
 start.classList.toggle('again',!!n)
 if(!n){
  if(stopping)show('已停止','还没有完整批次可下载。')
  else if(error==='login')show('请先登录 Gemini','在同一浏览器打开 Gemini 并登录，再回到这里重试。')
  else if(error||failures)show('读取未完成','请确认 Gemini 网页能正常打开。确认已登录且能看到历史记录后，请稍后重试。')
  else show('未读到文字对话','请核对默认账号和历史记录。若网页上有对话，可能是接口变化导致插件无法读取。')
  return
 }
 const partial=stopping||error||n<detected
 show(partial?'仅部分会话可下载':'可以下载了','检测到 '+detected+' 条会话，已整理 '+n+' 条。'+(partial?'未完成或没有文字的会话未包含在文件中。请先下载已读部分，稍后可重试。':'请下载文件，再回到拾页导入。'))
 save.href=URL.createObjectURL(new Blob([JSON.stringify({conversations})],{type:'application/json'}))
 save.hidden=false;save.focus()
}
