import {setupPanels} from './panels.mjs'
import {preview,highlighter,excerpt} from './preview.mjs'
const $=s=>document.querySelector(s)
const names={codex:'Codex',chatgpt:'ChatGPT',gemini:'Gemini'}
const key=location.hash.slice(1)||sessionStorage.getItem('shiye')
if(location.hash){sessionStorage.setItem('shiye',key);history.replaceState(null,'','/')}
const windows=/Win/i.test(navigator.platform)
if(windows)$('kbd').textContent='Ctrl K'
const icons={
 panelLeft:'M3 5h18v14H3zM9 5v14',
 panelCenter:'M3 5h18v14H3zM9 5v14M15 5v14',
 panelRight:'M3 5h18v14H3zM15 5v14',
 external:'M14 4h6v6M20 4l-9 9M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
 archive:'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
 layers:'M12 3 2 8l10 5 10-5L12 3ZM2 12l10 5 10-5M2 16l10 5 10-5',
 report:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
 folder:'M3 6a2 2 0 0 1 2-2h5l2.5 3H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
 plus:'M12 5v14M5 12h14',sync:'M20 10a8 8 0 0 0-14-4L3 9m0-5v5h5M4 14a8 8 0 0 0 14 4l3-3m0 5v-5h-5',
 settings:'M4 6h7m4 0h5M4 12h3m4 0h9M4 18h10m4 0h2M11 4h4v4h-4zM7 10h4v4H7zM14 16h4v4h-4z',
 shield:'M12 3 4 6v6q0 6 8 9 8-3 8-9V6zM8.5 12l2.5 2.5 4.5-5',
 menu:'M4 6h16M4 12h16M4 18h16',search:'M17 17l4 4M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 1 0 15 0',
 export:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 upload:'M12 15V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 sort:'M5 7h13M5 12h9M5 17h5M19 12v8m-3-3 3 3 3-3',
 star:'M12 2.5l3 6 6.7 1-4.9 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7-4.9-4.7 6.7-1Z',
 all:'M3 6q0-2 2-2h14q2 0 2 2v10q0 2-2 2H9l-5 3v-4q-1-.3-1-2zM8 9h8M8 13h5',
 close:'M6 6l12 12M18 6 6 18',back:'M19 12H5m6-6-6 6 6 6',
 copy:'M9 8h10q2 0 2 2v9q0 2-2 2H9q-2 0-2-2v-9q0-2 2-2ZM4 15q-2 0-2-2V5q0-2 2-2h10q2 0 2 2',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 5 2.2Q12 12 12 14m0 3v.1',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 20a7 6 0 0 1 14 0'
}
function icon(n,cls=''){
 const inner=n==='codex'?'<path fill="#2775e9" stroke="none" d="M6 20C-1 20-2 9 5 8A7.5 7.5 0 0 1 19 9c6 1 6 11-1 11Z"/><path d="m7.5 10 3.3 3-3.3 3m5 0h4" stroke="white" stroke-width="1.9"/>':n==='gemini'?'<path stroke="none" fill="url(#gem)" d="M12 0Q13.6 10.6 24 12 13.7 13.5 12 24 10.3 13.5 0 12 10.4 10.5 12 0Z"/>':n==='chatgpt'?Array.from({length:6},(_,i)=>'<path stroke="#087b67" stroke-width="1.65" transform="rotate('+60*i+' 12 12)" d="M12 8.5 17.1 11.45V16A5.2 5.2 0 0 1 7.3 18.45"/>').join(''):'<path d="'+icons[n]+'"/>'
 const pane={panelLeft:4,panelCenter:10,panelRight:16}[n]
 const fill=pane?'<rect x="'+pane+'" y="6" width="4" height="12" rx="0.6" stroke="none" fill="none"/>':''
 return '<svg aria-hidden="true" class="'+cls+'" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+inner+fill+'</svg>'
}
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" aria-hidden="true"><defs><linearGradient id="gem" x1="0" y1="1" x2=".7" y2="0"><stop stop-color="#e55f85"/><stop offset=".48" stop-color="#7957e4"/><stop offset="1" stop-color="#227fee"/></linearGradient></defs></svg>')
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const art='<svg aria-hidden="true" viewBox="0 0 160 112" class="hero"><ellipse cx="81" cy="100" rx="56" ry="5" fill="#e9edfb"/><path fill="#424cc0" d="M23 39q0-7 7-7h34l12 10h51q8 0 8 8v40H23Z"/><g transform="rotate(-11 60 50)"><rect x="39" y="12" width="69" height="68" rx="6" fill="#ffc971"/><path stroke="#d18438" stroke-width="3" stroke-linecap="round" d="M48 22h31"/></g><g transform="rotate(8 88 48)"><rect x="53" y="15" width="72" height="67" rx="6" fill="#fff" stroke="#c0c8ed" stroke-width="1.5"/><path stroke="#b4bce9" stroke-width="4" stroke-linecap="round" d="M64 26h26M64 36h49M64 46h39"/></g><path fill="#acb9ff" d="M27 52h105q7 0 6 7l-6 30q-1 9-8 9H36q-7 0-8-9l-7-29q-2-8 6-8Z"/><path fill="#676de1" d="M24 57h112q6 0 5 6l-7 30q-1 6-9 6H34q-7 0-8-6l-8-30q-1-6 6-6Z"/><rect x="61" y="69" width="38" height="14" rx="4" fill="#f6f7ff"/><rect x="69" y="75" width="22" height="3" rx="1.5" fill="#9fa7e9"/></svg>'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let source='',bucket='',project='',star=false,query='',order=false,rows=[],total=0,current=null,state,version=0,readVersion=0,active='',busy=false,timer,toastTimer
const modal=$('#modal'),input=$('#query'),list=$('#list'),reader=$('#reader')
const opt=()=>({source,bucket,project,star,query,order})
const date=(n,full=false)=>n?new Date(n).toLocaleString('zh-CN',full?{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}:{month:'numeric',day:'numeric',year:new Date(n).getFullYear()===new Date().getFullYear()?undefined:'numeric'}):'时间未知'
async function request(action,args={},file){
 const url='/'+action+(file&&action==='import'?'?source='+args.source+'&zip='+Number(/\.zip$/i.test(file.name)):'')
 const res=await fetch(url,{method:'POST',headers:{'X-Shiye':key,...(args.digest?{'X-Shiye-Digest':args.digest}:{})},body:file||JSON.stringify(args)}).catch(()=>{throw Error('连接已中断，请双击拾页重新打开。')})
 if(res.ok&&['export','backup'].includes(action))return res.blob()
 const json=await res.json()
 if(json.error)throw Error(json.error)
 return json.data
}
function toast(message,mode=''){
 clearTimeout(toastTimer);const node=$('#toast');node.hidden=false;node.className=mode
 node.innerHTML=(mode==='loading'?icon('sync'):'')+esc(message)
 if(mode!=='loading')toastTimer=setTimeout(()=>node.hidden=true,mode==='error'?7000:3500)
}
function importNotice(src,message){
 toast(message,'error')
 const node=$('#toast')
 node.insertAdjacentHTML('beforeend','<button data-do="help" data-guide="'+src+'">查看教程</button>')
 node.querySelector('button').onclick=()=>{node.hidden=true}
}
function fail(e){toast(e.message||'操作失败，请重试。','error')}
const labels={plain:'普通会话',project:'项目会话',aux:'辅助记录'}
function nav(){
 const c=state.counts
 const syncButton=$('aside [data-do=sync]')
 syncButton.innerHTML=icon('sync')+(state.auto?'自动同步中':'同步 Codex')
 syncButton.title=(state.last.codex?'上次同步 '+date(state.last.codex,true)+'。':'')+'点击立即同步'
 const report=$('[data-do=report]')
 report.hidden=!state.syncReport
 report.classList.toggle('warn',!!(state.syncReport?.failed||state.syncReport?.report?.warning))
 const button=(scope,text,logo,count,selected)=>'<button data-do="scope" data-scope="'+scope+'" title="'+esc(text)+'" class="'+(selected?'active':'')+'" aria-pressed="'+selected+'">'+icon(logo)+'<span>'+esc(text)+'</span><small>'+count+'</small></button>'
 $('#folders').innerHTML=button('','全部对话','all',c.allCount,!star&&!source)+button('stars','我的收藏','star',c.stars,star)
 $('#sources').innerHTML=Object.entries(names).map(([s,name])=>button(s,name,s,c[s]||0,source===s&&!bucket)).join('')
 $('#classification').hidden=!c.codex&&!c.aux
 $('#groups').innerHTML=button('plain',labels.plain,'all',c.plain||0,bucket==='plain')+
  button('project',labels.project,'folder',c.project||0,bucket==='project'&&!project)+
  state.projects.map(p=>button('p-'+p.project,p.category,'folder',p.n,project===p.project)).join('')+
  (c.aux?button('aux',labels.aux,'layers',c.aux,bucket==='aux'):'')
 const heading=star?'我的收藏':state.projects.find(p=>p.project===project)?.category||labels[bucket]||names[source]||'全部对话'
 $('#name').textContent=heading
 $('#name').title=heading
 $('#total').textContent=total
 $('#bulk').disabled=!total
 $('#sort').innerHTML=icon('sort')+(order?'最早优先':'最新优先')
 $('#groupNote').hidden=bucket!=='aux'
}
function syncReport(){
 const {added,updated,failed,report:r}=state.syncReport
 const head=failed?'有 '+failed+' 个文件需要检查':'同步完成'
 const issues=r.issues.map(i=>'<li>'+esc(i.name)+'<br>'+esc(i.reason)+'</li>').join('')
 panel('Codex 同步详情','<p class="hint">'+date(state.last.codex,true)+' · '+head+'</p><p>新增 '+added+' 条，更新 '+updated+' 条</p>'+
 '<p class="hint">自动跳过了 '+r.internal+' 项内部审核、'+r.aborted+' 项已中止的空会话和 '+r.empty+' 项无问答记录。这些记录不计入失败。</p>'+
 (r.warning?'<p class="hint">'+esc(r.warning)+'</p>':'')+
 (issues?'<h3>未导入的文件'+(failed>25?'（前 25 项）':'')+'</h3><ul class="issues">'+issues+'</ul>':'')+
 '<footer><button class="secondary" data-do="close">关闭</button><button class="primary" data-do="sync">重新同步</button></footer>')
}
function category(r){
 return r.category?'<span class="category" title="'+esc(r.category)+'"> · '+esc(r.category)+'</span>':''
}
function tutorialLink(s){
 const text=s==='codex'?'如何同步？':'如何导出？'
 return '<button class="tutorialLink" data-do="help" data-guide="'+s+'" aria-label="'+names[s]+' '+text+'">'+text+'</button>'
}
function choices(){
 return '<div class="choices">'+Object.entries(names).map(([s,name])=>{
  const sync=s==='codex'
  const subtitle=state.last[s]?'上次更新 '+date(state.last[s],true):sync?'读取本机的对话记录':s==='gemini'?'选择插件导出的 JSON':'支持 ZIP 或 JSON'
  return `<div class="choice">
   <div class="sourceLogo ${s}">${icon(s)}</div>
   <div class="choiceInfo"><strong>${name}</strong><small>${subtitle}</small></div>
   ${tutorialLink(s)}
   <button class="${sync?'primary':'secondary'}" data-do="${sync?'sync':'choose'}" data-src="${s}">${icon(sync?'sync':'upload')}${sync?'一键同步':'导入文件'}</button>
  </div>`
 }).join('')+'</div>'
}
function external(url,label){
 return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+icon('external')+'</a>'
}
const guides={
 gemini:{
  name:'Gemini',title:'用浏览器插件导出 Gemini 对话',
  steps:[
   ['下载并解压插件','点击下方「下载插件」，把 <code>Shiye-Gemini.zip</code> 解压到固定位置。安装后请保留解压的文件夹。'],
   ['在 Chrome 或 Edge 中加载','在地址栏输入 <code>chrome://extensions</code> 或 <code>edge://extensions</code>。开启「开发者模式」，点「加载已解压的扩展程序」，选择包含 <code>manifest.json</code> 的文件夹。'],
   ['手动读取对话','在同一浏览器'+external('https://gemini.google.com/app','登录 Gemini')+'，核对默认账号。从扩展菜单打开「拾页 · Gemini 导出」，点「开始读取对话」，保持页面打开。'],
   ['下载 JSON，回到拾页','核对会话数量后点「下载 JSON」。回到这里点「导入 Gemini」，选择 <code>gemini-conversations.json</code>。']
  ],
  trouble:'读不到对话时，先检查 Gemini 网页里能否看到历史记录。多个账号请分开使用浏览器配置。若网页接口变化，插件可能无法读取全部对话。导入时请选插件生成的 JSON，不要选插件安装包。'
 },
 chatgpt:{
  name:'ChatGPT',title:'从 ChatGPT 导出聊天记录',
  steps:[
   ['进入数据控制',external('https://chatgpt.com/','打开 ChatGPT')+'，登录后点击头像，进入「设置」→「数据控制」。'],
   ['申请导出','在「导出数据」旁点「导出」，然后确认。准备文件可能需要几天，最长可达 7 天。'],
   ['下载 ZIP 文件','收到邮件或短信后，用申请导出的同一账号打开下载链接。从设置申请的下载链接在收到后 <b>24 小时</b>内有效。'],
   ['回到拾页导入','点下方「导入 ChatGPT」，选择整个 ZIP。也可解压后选择 <code>conversations.json</code>。有多个带编号的对话 JSON 时可以多选。']
  ],
  trouble:'请选对话 JSON，HTML 文件只能用来浏览。个人账号也可通过 '+external('https://privacy.openai.com/','隐私门户')+'申请数据。Business、Enterprise 等受管工作区请联系管理员。',
  docs:'https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data'
 },
 codex:{
  name:'Codex',title:'同步这台电脑上的 Codex',
  steps:[
   ['先在本机使用 Codex','确认这台电脑上已保存至少一条 Codex 对话。无需申请导出包。'],
   ['点击「同步 Codex」','拾页会读取本机的会话和已归档记录。同步后点左侧的「普通会话」或项目名查看，后台任务另列在「辅助记录」。'],
   ['按需开启自动同步','打开「数据与设置」，勾选「自动同步 Codex」。拾页运行时每 5 分钟检查一次，退出应用后暂停。']
  ],
  trouble:'点击侧栏同步按钮旁的详情图标，查看跳过和失败的原因。没有问答的记录会跳过。另一台电脑里的拾页记录可以通过「备份与迁移」带过来。'
 },
 export:{
  name:'导出与换机',title:'从拾页导出对话或迁移档案',
  steps:[
   ['保存一条对话','点开对话，点击正文右上角的导出图标，浏览器会下载一份可阅读的 Markdown 文本文件（.md）。'],
   ['按平台或项目批量导出','先在左侧选来源或项目，也可以搜索关键词。点右上角「批量导出」，核对数量后下载 ZIP。只会导出当前筛选范围内的对话。'],
   ['换电脑时导出完整备份','在原电脑点「备份与迁移」→「导出备份」。将 <code>.shiye</code> 文件带到新电脑，打开拾页，点「从备份恢复」或「备份与迁移」，选择文件并核对预览。']
  ],
  trouble:'换机请使用 .shiye 文件。恢复会替换新电脑上的记录和设置，有原档案时会先保存副本。备份含对话原文，未加密，请妥善保管。'
 }
}
function showGuide(topic,focusTab=false){
 const key=Object.hasOwn(guides,topic)?topic:'gemini'
 const guide=guides[key]
 const file=key==='gemini'||key==='chatgpt'
 const controls=file?'<button class="primary" data-do="choose" data-src="'+key+'">'+icon('upload')+'导入 '+guide.name+'</button>':
  key==='codex'?'<button class="secondary" data-do="settings">数据与设置</button><button class="primary" data-do="sync">'+icon('sync')+'同步 Codex</button>':
  '<button class="secondary" data-do="bulk" '+(total?'':'disabled')+'>批量导出</button><button class="primary" data-do="migration">备份与迁移</button>'
 const tabs=Object.entries(guides).map(([k,g])=>'<button data-do="help" data-guide="'+k+'" aria-pressed="'+(key===k)+'">'+(k==='export'?'':icon(k))+g.name+'</button>').join('')
 panel('使用教程',`<div class="guide">
  <div class="guideTopics" role="group" aria-label="选择教程">${tabs}</div>
  <section aria-labelledby="topicTitle">
   <h3 id="topicTitle">${guide.title}</h3>
   <ol>${guide.steps.map(([title,body])=>'<li><strong>'+title+'</strong><p>'+body+'</p></li>').join('')}</ol>
   ${key==='gemini'?'<p class="guideNote">插件只在你点击后读取问答文字，不含图片和附件。下次更新只需重复第 3、4 步。</p>':file?'<p class="guideNote">拾页只归档问答文字。图片和附件请保留原包。有新对话时，重新导出并导入即可。</p>':''}
   <details><summary>${file?'找不到选项或导入失败？':key==='codex'?'没有找到对话？':'恢复前要注意什么？'}</summary>
    <p>${guide.trouble}${key==='chatgpt'?' 单个文件上限 2 GB。压缩包太大时，先解压再选对应的 JSON。':''}</p>
   </details>
  </section>
  <footer>${key==='gemini'?'<a class="getExtension" href="/Shiye-Gemini.zip" download="Shiye-Gemini.zip">'+icon('export')+'下载插件</a>':guide.docs?external(guide.docs,'官方说明'):''}${controls}</footer>
 </div>`)
 modal.scrollTop=0
 if(focusTab)modal.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
 if(busy)modal.querySelectorAll('footer button:not([data-do=bulk])').forEach(b=>b.disabled=true)
}
const panels=setupPanels(request,toast)
function renderRows(){
 const mark=highlighter(query)
 list.innerHTML=rows.map(r=>'<button class="row '+(r.id===active?'selected':'')+'" data-do="open" data-id="'+r.id+'"><span class="meta">'+icon(r.source)+names[r.source]+category(r)+(r.star?icon('star','gold'):'')+'<time>'+date(r.stamp)+'</time></span><b>'+mark(r.title)+'</b><span class="preview">'+mark(excerpt(r.preview,query))+'</span></button>').join('')+(rows.length<total?'<button class="link" data-do="more">加载更多对话</button>':'')
}
async function refresh(more=false){
 const v=++version
 const data=await request('list',{...opt(),offset:more?rows.length:0})
 if(v!==version)return
 state=data;total=data.total;rows=more?[...rows,...data.rows]:data.rows
 nav()
 const empty=!state.counts.stored&&!query&&!star&&!source
 $('#empty').hidden=!empty
 $('#library').hidden=reader.hidden=empty
 panels.setEmpty(empty)
 if(empty){
  $('#empty').innerHTML='<div class="welcome">'+art+'<h1>把 AI 对话收在一起</h1><p>Gemini 用插件导出，ChatGPT 导入导出包，Codex 可直接同步。</p>'+choices()+'<button class="link help" data-do="help">'+icon('help')+'导入与导出教程</button><button class="link help" data-do="migration">'+icon('archive')+'从备份恢复</button></div>'
  document.body.classList.remove('reading');return
 }
 if(!more)list.scrollTop=0
 if(!rows.length){
  panels.reveal("list")
  active='';current=null;readVersion++;document.body.classList.remove('reading')
  list.innerHTML='<div class="nohit"><h2>'+(query?'没有找到相关对话':star?'暂时没有收藏':bucket?'暂无'+labels[bucket]:'还没有 '+names[source]+' 对话')+'</h2>'+(query?'换个短一些的关键词试试。':bucket?'可以同步 Codex，检查是否有新对话。':star?'点击对话右上角的星标即可收藏。':source==='codex'?'点击下方按钮读取本机记录。':source==='gemini'?'使用拾页浏览器插件导出对话，再选择插件生成的 JSON 文件。':'先从 '+names[source]+' 导出聊天记录，再导入 ZIP 或 JSON 文件。')+'<br><button class="secondary" data-do="'+(query?'clear':star?'scope':source==='codex'?'sync':'choose')+'" data-src="'+source+'">'+(query?'清空搜索':star?'浏览全部对话':source==='codex'?'同步 Codex':'导入文件')+'</button></div>'
  if(!query&&!star&&source)list.querySelector('.nohit').insertAdjacentHTML('beforeend','<br>'+tutorialLink(source))
  reader.innerHTML='<div class="nohit">选择一条对话，在这里查看原文</div>';return
 }
 if(!rows.some(r=>r.id===active))active=rows[0].id
 renderRows()
 if(!more)await openThread(active,false)
}
async function openThread(id,chosen=true){
 const rev=++readVersion
 active=id
 if(current?.id!==id){current=null;reader.replaceChildren()}
 if(chosen){panels.reveal('reader');document.body.classList.add('reading')}
 list.querySelectorAll('.row').forEach(b=>b.classList.toggle('selected',b.dataset.id===id))
 const c=await request('read',{id})
 if(rev!==readVersion||active!==id)return
 current=c
 const mark=highlighter(query)
 const button=(action,ic,title,extra='')=>'<button class="square '+extra+'" title="'+title+'" aria-label="'+title+'" data-do="'+action+'">'+icon(ic)+'</button>'
 reader.innerHTML='<div class="readerhead"><div class="sub">'+button('back','back','返回列表','return')+icon(c.source)+names[c.source]+category(c)+' · '+date(c.stamp,true)+' · '+c.notes.length+' 条消息<div class="tools">'+button('favorite','star',c.star?'取消收藏':'收藏对话',c.star?'favorite':'')+button('copyAll','copy','复制全文')+button('single','export','导出本条对话')+'</div></div><h2>'+mark(c.title)+'</h2></div><div id="body">'+c.notes.map((m,i)=>'<section class="msg '+m.role+'"><div class="by">'+icon(m.role==='user'?'user':c.source)+'<b>'+(m.role==='user'?'我':names[c.source])+'</b>'+(m.at?date(m.at,true):'')+'<button class="square" data-do="copy" data-idx="'+i+'" aria-label="复制这条消息" title="复制这条消息">'+icon('copy')+'</button></div><div class="markdown">'+preview(m.text,mark)+'</div></section>').join('')+'</div>'
 if(query){
  const matches=$('#body').querySelectorAll('mark')
  if(matches.length){
   let position=0
   const control=document.createElement('div')
   control.className='matches'
   control.innerHTML='<span></span><button class="square" aria-label="上一处" title="上一处">'+icon('back')+'</button><button class="square" aria-label="下一处" title="下一处">'+icon('back')+'</button>'
   $('.readerhead').append(control)
   function go(delta){
    matches[position].classList.remove('hit')
    position=(position+delta+matches.length)%matches.length
    matches[position].classList.add('hit')
    control.firstChild.textContent='正文匹配 '+(position+1)+' / '+matches.length
    matches[position].scrollIntoView({block:'center',inline:'nearest'})
   }
   control.children[1].onclick=()=>go(-1)
   control.children[2].onclick=()=>go(1)
   go(0)
  }
 }
}
function panel(title,content){
 modal.scrollTop=0
 modal.innerHTML='<h2 id="dialogTitle">'+title+'<button class="square close" data-do="close" aria-label="关闭">'+icon('close')+'</button></h2>'+content
 if(!modal.open)modal.showModal()
 else modal.querySelector('.close').focus({preventScroll:true})
}
function migration(){
 const c=state.counts
 panel('备份与迁移',`<div class="transfer">
  <h3>导出完整备份</h3>
  <p>包含全部 ${c.stored} 条记录、${c.stars} 条收藏、${state.projects.length} 个项目及同步设置。备份包含对话原文，未加密，请妥善保管。</p>
  <button class="primary" id="makeBackup">${icon('export')}导出备份</button>
  <h3>在这台电脑上恢复</h3>
  <p>选择从拾页导出的 .shiye 文件。先预览再确认，恢复后仍使用本机的存储位置。</p>
  <button class="secondary" id="loadBackup">${icon('folder')}选择备份文件</button>
  <div id="transferStatus" role="status"></div>
 </div>`)
 $('#makeBackup').onclick=()=>transfer('正在打包并校验全部记录…',async()=>{
  const data=await request('backup')
  const a=document.createElement('a')
  a.download='拾页备份-'+new Date().toLocaleDateString('sv-SE')+'.shiye'
  a.href=URL.createObjectURL(data)
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  $('#transferStatus').textContent='备份已生成，请在浏览器下载列表中确认保存。'
 })
 $('#loadBackup').onclick=()=>$('#backupPicker').click()
}
async function transfer(message,task){
 if(switching)return
 switching=true
 const status=$('#transferStatus')
 status.className=''
 status.textContent=message
 const controls=modal.querySelectorAll('button')
 controls.forEach(b=>b.disabled=true)
 try{await task()}
 catch(e){status.className='warning';status.textContent=e.message}
 finally{switching=false;controls.forEach(b=>b.disabled=false)}
}
$('#backupPicker').onchange=e=>{
 const file=e.target.files[0]
 e.target.value=''
 if(!file||!modal.open||!$('#transferStatus'))return
 transfer('正在检查备份文件…',async()=>{
  const data=await request('inspect',{},file)
  const current=state.counts.stored
  panel('确认恢复备份',`<div class="transfer">
   <h3>${esc(file.name)}</h3>
   <p>备份时间 ${date(data.created,true)}</p>
   <dl><dt>对话</dt><dd>${data.stored-data.aux} 条</dd><dt>辅助记录</dt><dd>${data.aux} 条</dd>
   <dt>收藏</dt><dd>${data.stars} 条</dd><dt>项目</dt><dd>${data.projects} 个</dd>
   <dt>自动同步 Codex</dt><dd>${data.auto?'开启':'关闭'}</dd></dl>
   <p>${current?'恢复将替换本机现有的 '+current+' 条记录和设置。拾页会先在当前档案目录保存一份恢复前的备份。':'恢复会将备份中的所有记录和设置写入本机。'}${data.auto?'恢复后会自动读取本机的 Codex 记录。':''}</p>
   <div id="transferStatus" role="status"></div>
   <footer><button class="secondary" data-do="migration">取消</button><button class="primary" id="restoreBackup">${current?'替换并恢复':'确认恢复'}</button></footer>
  </div>`)
  $('#restoreBackup').onclick=()=>transfer('正在恢复，请保持拾页运行…',async()=>{
   const result=await request('restore',{digest:data.digest},file)
   clearTimeout(timer);source=bucket=project=query=input.value=active='';star=order=false
   currentViewReset()
   panel('恢复完成','<div class="transfer"><p>已恢复 '+result.stored+' 条记录、'+result.stars+' 条收藏和 '+result.projects+' 个项目。</p>'+
    (result.previous?describePath('恢复前的备份',result.previous):'')+
    '<footer><button class="primary" data-do="close">查看对话</button></footer></div>')
   try{await refresh()}catch{window.location.reload()}
  })
 })
}
function currentViewReset(){
 version++;readVersion++;current=null;rows=[];reader.replaceChildren();list.replaceChildren()
 document.body.classList.remove('reading','menu')
}
function describePath(label,path){
 return '<div class="place-label">'+label+'</div><div class="file-path" dir="ltr">'+esc(path)+'</div>'
}
let switching=false
async function settings(success=''){
 const place=await request('storage')
 const available=place.available&&!!state
 const location=describePath('存储位置',place.file)+
  (available?'<div class="place-actions"><button class="secondary" id="reveal">'+icon('folder')+(windows?'打开文件夹':'在访达中显示')+'</button><button class="link" id="change">更改位置…</button></div>':
  '<button class="secondary" id="retry">重新连接</button>')+
  '<div id="storage-note" role="status"></div>'
 const controls=available?`<label class="setting"><div>自动同步 Codex<span>拾页运行时，每 5 分钟检查本机新对话。</span></div><input type="checkbox" id="auto" ${state.auto?'checked':''}></label>
  <div class="setting"><div>从已有 hstry 资料库导入<span>复制对话到拾页，保留原资料库。</span></div><button class="secondary" data-do="existing">导入</button></div>
  <button class="link" data-do="migration">备份与迁移</button><button class="link" data-do="help">导入与导出教程</button>`:''
 panel('数据与设置','<div class="location">'+location+'</div>'+controls)
 const note=$('#storage-note')
 if(!available){
  note.textContent='档案暂时无法打开。请检查存储设备和文件权限，恢复连接后重试。'
  note.className='warning'
  $('#retry').onclick=()=>window.location.reload()
  return
 }
 const info=state.counts.stored+' 条记录 · 收藏和同步设置也保存在此文件中。导出文件由浏览器另存。'
 note.textContent=success||info
 const change=$('#change')
 $('#reveal').onclick=async()=>{
  try{await request('reveal')}catch(e){note.textContent=e.message;note.className='warning'}
 }
 change.onclick=async()=>{
  change.disabled=true
  note.textContent='请在系统窗口中选择文件夹。'
  note.className=''
  try{
   const choice=await request('pick')
   if(!modal.open||!note.isConnected)return
   if(choice)confirmLocation(choice)
   else note.textContent=info
  }catch(e){note.className='warning';note.textContent=e.message}
  finally{change.disabled=false}
 }
 $('#auto').onchange=async e=>{
  try{await request('auto',{value:e.target.checked});state.auto=e.target.checked;nav();modal.close();toast(state.auto?'已开启每 5 分钟同步':'已暂停自动同步')}
  catch(err){e.target.checked=!e.target.checked;modal.close();fail(err)}
 }
}
function confirmLocation(choice){
 panel('更改存储位置',describePath('当前位置',choice.from)+describePath('新位置',choice.file)+
 '<p class="hint">拾页会复制现有对话、收藏和设置，校验成功后只更新新位置。原文件会保留，作为切换时的副本。</p>'+
 '<p class="hint">建议选择本机私人文件夹。请勿让多台设备同时写入同一个档案。</p>'+
 '<div id="storage-note" role="status"></div><footer><button class="secondary" data-do="settings">取消</button><button class="primary" id="move">确认更改</button></footer>')
 $('#move').onclick=async()=>{
  const note=$('#storage-note')
  switching=true
  modal.querySelectorAll('button').forEach(b=>b.disabled=true)
  note.textContent='正在复制并校验，请保持拾页运行…'
  try{
   const {n}=await request('move',{id:choice.id})
   await settings('已更改位置，校验通过，共 '+n+' 条对话。原文件已保留。')
  }catch(e){
   note.className='warning';note.textContent=e.message
   modal.querySelectorAll('button:not(#move)').forEach(b=>b.disabled=false)
   $('#move').hidden=true
   $('dialog footer button').textContent='返回设置'
  }finally{switching=false}
 }
}
modal.oncancel=e=>{if(switching)e.preventDefault()}
async function processData(action,src,files=[]){
 if(busy)return
 modal.close();busy=true;document.body.classList.add('busy')
 document.querySelectorAll('[data-do=sync],[data-do=choose],[data-do=add],[data-do=migration],[data-do=settings],[data-do=location]').forEach(b=>b.disabled=true)
 try{
  const summary={updated:0,added:0,failed:0,same:0}
  let error
  for(const [i,file] of (files.length?files:[null]).entries()){
   toast(action==='sync'?'正在同步本机 Codex 对话…':file?'正在导入 '+names[src]+' · '+(i+1)+' / '+files.length:'正在导入已有档案…','loading')
   try{const s=await request(action,{source:src},file);for(const k in summary)summary[k]+=s[k]}
   catch(e){error=e;summary.failed++}
  }
  if(!summary.updated&&!summary.added&&!summary.same&&error){
   if(action==='import'||action==='sync'){importNotice(src,error.message);return}
   throw error
  }
  if(action!=='sync'||source!=='codex'){
   query=input.value='';source=src||'';star=false;bucket=project='';active='';document.body.classList.remove('reading')
  }
  await refresh()
  if(action==='sync'){
   if(summary.failed||state.syncReport?.report?.warning){$('#toast').hidden=true;syncReport();return}
   toast(summary.added||summary.updated?'同步完成，新增 '+summary.added+' 条，更新 '+summary.updated+' 条':'Codex 对话已是最新')
   return
  }
  if(action==='import'&&summary.failed){
   importNotice(src,'新增 '+summary.added+' 条，更新 '+summary.updated+' 条，另有 '+summary.failed+' 项未导入。');return
  }
  toast((summary.added||summary.updated?'新增 '+summary.added+' 条，更新 '+summary.updated+' 条':'已是最新记录')+(summary.failed?'，有 '+summary.failed+' 项未能导入，请检查文件。':''),summary.failed?'error':'')
 }finally{
  busy=false;document.body.classList.remove('busy')
  if(modal.open&&modal.querySelector('.guide [data-do=bulk]'))modal.querySelector('.guide [data-do=bulk]').disabled=!total
  document.querySelectorAll('[data-do=sync],[data-do=choose],[data-do=add],[data-do=migration],[data-do=settings],[data-do=location]').forEach(b=>b.disabled=false)
 }
}
let fileSource
$('#picker').onchange=e=>{const files=[...e.target.files];e.target.value='';if(files.length)processData('import',fileSource,files).catch(fail)}
async function action(b){
 const task=b.dataset.do
 if(!state&&!['menu','close','settings','location'].includes(task)){toast('档案正在打开，请稍候。');return}
 if(task!=='menu')document.body.classList.remove('menu')
 switch(task){
 case 'menu':document.body.classList.toggle('menu');break
 case 'close':modal.close();break
 case 'back':document.body.classList.remove('reading');break
 case 'open':await openThread(b.dataset.id);break
 case 'scope':{
  panels.reveal('list')
  clearTimeout(timer)
  const scope=b.dataset.scope||''
  project=scope.startsWith('p-')?scope.slice(2):''
  bucket=project?'project':Object.hasOwn(labels,scope)?scope:''
  star=scope==='stars';source=bucket?'codex':star?'':scope
  active='';query=input.value='';current=null;readVersion++;reader.replaceChildren()
  document.body.classList.remove('reading');await refresh();break
 }
 case 'report':syncReport();break
 case 'sort':order=!order;active='';await refresh();break
 case 'more':await refresh(true);break
 case 'clear':query=input.value='';await refresh();input.focus();break
 case 'add':panel('添加对话','<p class="hint">第一次导入？点击平台旁的教程，按步骤获取文件。</p>'+choices());break
 case 'sync':await processData('sync','codex');break
 case 'existing':await processData('existing');break
 case 'migration':migration();break
 case 'location':case 'settings':await settings();break
 case 'help':showGuide(b.dataset.guide||source,b.closest('.guideTopics'));break
 case 'choose':fileSource=b.dataset.src;$('#picker').accept=fileSource==='gemini'?'.json':'.zip,.json';$('#picker').click();break
 case 'favorite':{
  const id=current.id,was=current.star,scroll=$('#body').scrollTop
  await request('star',{id});await refresh()
  if(current?.id===id)$('#body').scrollTop=scroll
  toast(was?'已取消收藏':'已添加到我的收藏');break
 }
 case 'copyPath':await navigator.clipboard.writeText(b.dataset.path);toast('已复制路径');break
 case 'copy':case 'copyAll':
  await navigator.clipboard.writeText(task==='copy'?current.notes[Number(b.dataset.idx)].text:current.title+'\n\n'+current.notes.map(m=>(m.role==='user'?'我':names[current.source])+'\n'+m.text).join('\n\n'))
  toast('已复制');break
 case 'bulk':panel('导出 '+total+' 条对话','<p class="hint">将当前范围的对话分别保存为 Markdown 文件，打包下载为 ZIP。如需换机并保留收藏和设置，请使用「备份与迁移」。</p><button class="link" data-do="help" data-guide="export">查看导出与换机教程</button><footer><button class="secondary" data-do="close">取消</button><button class="primary" data-do="download">下载 ZIP</button></footer>');break
 case 'download':case 'single':{
  modal.close();toast('正在整理文件…','loading')
  const a=document.createElement('a'),single=task==='single'
  a.download=single?current.title.slice(0,50).replace(/[\\/:*?"<>|]/g,'-')+'.md':'拾页对话档案.zip'
  a.href=URL.createObjectURL(await request('export',single?{id:current.id}:opt()))
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);toast('已生成文件，请查看浏览器下载列表');break
 }
 }
}
window.addEventListener('unhandledrejection',e=>fail(e.reason))
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)action(b).catch(fail)})
modal.onclick=e=>{if(!switching&&e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
input.oninput=e=>{if(e.isComposing)return;clearTimeout(timer);timer=setTimeout(()=>{query=input.value.trim();panels.reveal('list');active='';document.body.classList.remove('reading');refresh().catch(fail)},220)}
input.oncompositionend=()=>input.oninput({})
document.onkeydown=e=>{
 if(modal.open)return
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.focus();input.select()}
 if(e.key==='Escape')document.body.classList.remove('menu','reading')
}
setInterval(async()=>{
 if(!busy&&!modal.open&&state?.auto&&!document.hidden){
  try{const latest=await request('status')
   if(latest.last!==state.last.codex){
    const scroll=$('#body')?.scrollTop, previous=current?.id
    await refresh()
    if(previous && current?.id===previous && scroll!=null)$('#body').scrollTop=scroll
   }}catch{}
 }
},60000)
refresh().catch(e=>{list.innerHTML='<div class="nohit">'+esc(e.message)+'<br><button class="secondary" data-do="location">查看存储位置</button></div>';fail(e)})
