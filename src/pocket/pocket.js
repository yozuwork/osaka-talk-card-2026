import {cards,items,categories} from './data.js'
import {exportSave,pickSave} from '../save.js'

export function initPocket(){
function categoryPage(id,step){
 const groups=categories[id]
 const [title,...lines]=groups[step]
 return '<nav>'+groups.map(([label],i)=>'<button aria-pressed="'+(step===i)+'" data-step="'+i+'">'+(id==='8'&&i<7?(i+1)+' ':'')+label+'</button>').join('')+'</nav><h2>'+title+'</h2>'+phraseList(lines)
}
const main=document.querySelector('main')
const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
function group(title,start,color){
 return '<h2 style="--accent:'+color+'">'+title+'</h2><section>'+cards.slice(start,start+4).map(([name,sub,bg,path],i)=>
 '<button data-id="'+(start+i)+'"><span class="icon" style="background:'+bg+'">'+icon(path)+'</span><span>'+name+'<small>'+sub+'</small></span></button>').join('')+'</section>'
}
const synth=window.speechSynthesis
let active
function stop(){
 active=null
 synth?.cancel()
 document.querySelector('.playing')?.classList.remove('playing')
}
function phraseList(lines){
 const copyIcon=icon('M9 9h12v12H9zM6 15H3V3h12v3')
 const voiceIcon=icon('M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14')
 return lines.map(([zh,ja,reading])=>`
  <article class="line">
   <div class="words">${zh}<small lang="ja">${ja}</small>${reading ? `<span class="reading" lang="ja">${reading}</span>` : ""}</div>
   <button class="copy" title="複製日文" aria-label="複製日文">${copyIcon}</button>
   <button class="voice" title="播放日文" aria-label="播放日文">${voiceIcon}</button>
  </article>`).join('')
}
let noticeTimer
async function copyJapanese(source){
 const status=main.querySelector('[role=status]')
 try{
  await navigator.clipboard.writeText(source.textContent)
  status.textContent='已複製日文'
 }catch{
  if(!source.isConnected)return
  const range=document.createRange()
  range.selectNodeContents(source)
  const selection=window.getSelection()
  selection.removeAllRanges()
  selection.addRange(range)
  status.textContent='已選取日文，請使用系統的複製功能'
 }
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>{status.textContent=''},2200)
}
function notice(text){
 const status=main.querySelector('[role=status]')
 status.textContent=text
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>{status.textContent=''},2600)
}
function render(){
 stop()
 const [id,page]=location.hash.slice(1).split('/')
 const step=/^[0-7]$/.test(page) && categories[id]?.[page] instanceof Array ? Number(page) : 0
 if(!/^[0-8]$/.test(id)){
 main.innerHTML='<header><b>OSAKA</b>12.21 — 12.25</header><h1>大阪 <mark>旅行日語</mark></h1><a class="maplink" href="#map">站名地圖 <span>大阪地鐵 →</span></a>'+group('交通與住宿',0,'#ff947f')+group('在大阪玩',4,'#89dbb8')+'<button data-id="8" class="quick">'+icon(cards[8][3])+'回國搭機<span>→</span></button><div class="savebox"><b>存檔</b><small>收藏車站等資料存在這台裝置，可匯出備份或匯入到其他裝置</small><div class="row2"><button data-save="export">⬇ 匯出存檔</button><button data-save="import">⬆ 匯入存檔</button></div><p role="status"></p></div>'
 }else{
 const card=cards[id]
 main.innerHTML='<button class="back">← 情境首頁</button><h1><mark>'+card[0]+'</mark></h1>'+(categories[id]?categoryPage(id,step):phraseList(card.slice(4)))+'<p role="status"></p>'
 }
 window.scrollTo(0,0)
}
main.onclick=event=>{
 const button=event.target.closest('button')
 if(!button)return
 if(button.dataset.step){
 const id=location.hash.split('/')[0]
 history.replaceState(null,'',id+'/'+button.dataset.step)
 render()
 return
 }
 if(button.dataset.save==='export'){const n=exportSave();return notice('已匯出 '+n+' 個收藏車站')}
 if(button.dataset.save==='import')return pickSave(r=>notice(r.ok?'已匯入 '+r.count+' 個收藏車站':'匯入失敗：檔案格式不正確'))
 if(button.dataset.id)return location.hash=button.dataset.id
 if(button.matches('.back'))return location.replace('#home')
 const source=button.closest('.line').querySelector('small')
 if(button.matches('.copy'))return copyJapanese(source)
 clearTimeout(noticeTimer)
 const playing=button.matches('.playing')
 stop()
 if(playing)return
 const status=main.querySelector('p')
 status.textContent=''
 const failure=()=>status.textContent='無法播放，請確認裝置已啟用日文語音。'
 if(!synth)return failure()
 const japanese=source.nextElementSibling?.textContent || source.textContent
 const speech=new SpeechSynthesisUtterance(japanese.replaceAll('箕面萱野','みのおかやの').replaceAll('勝尾寺','かつおうじ').replace('CHEN BO YOU','チェン・ボー・ヨウ'))
 speech.lang='ja-JP'
 speech.rate=.86
 active=speech
 button.classList.add('playing')
 speech.onend=speech.onerror=e=>{
 if(active!==speech)return
 button.classList.remove('playing')
 if(e.type==='error')failure()
 }
 synth.speak(speech)
}
function openPage(){
 const frame=document.getElementById('metro')
 const isMap=location.hash==='#map'
 frame.hidden=!isMap
 main.hidden=isMap
 if(isMap){
  stop()
  if(!frame.getAttribute('src'))frame.src=import.meta.env.BASE_URL+'map.html'
 }else render()
}
window.onhashchange=openPage
openPage()
}
