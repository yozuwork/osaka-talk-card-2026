import { shared as cloudSave } from '../save.js'
import {cards,items,categories} from './data.js'
import {exportSave,pickSave,phrasesKey,seenKey,savedWordsKey,notesKey} from '../save.js'
import usj from './data/usj.js'
import sights from './data/sights.js'
import shopping from './data/shopping.js'
import yamato from './data/yamato.js'
import menu from './data/menu.js'
import {loadStudy,buildQueue,counts,preview,rate,undo,grades,formatInterval} from './study.js'

export function initPocket(){
const clone=x=>JSON.parse(JSON.stringify(x))
// 各專區獨立資料檔；日本菜單的「純平假名／純片假名」為自動篩選的虛擬標籤
const extra={5:usj,6:sights,7:shopping,9:menu,10:yamato}
const isCardId=id=>/^[0-9]+$/.test(id)&&!!cards[id]
const VIRTUAL=['純平假名','純片假名']
const isVirtualTitle=(id,t)=>String(id)==='9'&&VIRTUAL.includes(t)
const toHira=t=>t.replace(/[\u30A1-\u30F6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60))
const pureHira=t=>/^[\u3041-\u309Fー・\s]+$/.test(t)&&/[\u3041-\u3096]/.test(t)
const pureKata=t=>/^[\u30A0-\u30FF\s]+$/.test(t)&&/[\u30A1-\u30FA]/.test(t)
const autoReading=ja=>pureHira(ja)||pureKata(ja)?toHira(ja):''
function defaults(id){
 if(extra[id])return extra[id].filter(([t])=>!isVirtualTitle(id,t))
 if(categories[id])return categories[id].filter(g=>g instanceof Array).map(([t,...l])=>[t,...l])
 const lines=cards[id].slice(4)
 return [['常用句',...lines]]
}
function loadAll(){try{return JSON.parse(cloudSave.getItem(phrasesKey)||'{}')||{}}catch{return {}}}
const diningGroups = [
  ["候位",
    ["店員問・幾位？","何名様ですか？","なんめいさまですか？"],
    ["我的回答・三位","三人です。","さんにんです。"],
    ["候位・三個人，現在能入座嗎？","さんにんですが、いまはいれますか？"],
    ["候位・大概要等多久？","どのくらいまちますか？"]
  ],
  ["點餐",
    ["我要這個","これをお願いします。","これをおねがいします。"],
    ["點餐・有什麼推薦的？","おすすめはなんですか？"],
    ["點餐・一份有幾串？","ひとさらになんぼんはいっていますか？"],
    ["點餐・這個請給我三份","これをみっつおねがいします。"],
    ["點餐・可以給我們分食用的小盤子嗎？","とりざらをいただけますか？"],
    ["小店・可以在哪裡吃？","どこでたべてもいいですか？"]
  ],
  ["居酒屋",
    ["居酒屋・入座時附上的小菜（通常另收費）","おとおし"],
    ["居酒屋・下酒菜","おつまみ"],
    ["居酒屋・雞肉丸串","つくね"],
    ["居酒屋・雞肉蔥串","ねぎま"],
    ["居酒屋・雞胗","すなぎも"],
    ["居酒屋・雞軟骨","なんこつ"],
    ["居酒屋・炸雞","からあげ"],
    ["居酒屋・醬汁口味","たれ"],
    ["居酒屋・鹽味","しお"]
  ],
  ["酒水",
    ["居酒屋・檸檬沙瓦","レモンサワー"],
    ["居酒屋・威士忌蘇打","ハイボール"],
    ["居酒屋・無酒精","ノンアルコール"],
    ["居酒屋・最後點餐","ラストオーダー"]
  ],
  ["大阪小店",
    ["大阪小店・章魚燒","たこやき"],
    ["大阪小店・大阪燒","おこのみやき"],
    ["大阪小店・串炸","くしかつ"],
    ["大阪小店・大阪風烏龍麵配甜豆皮","きつねうどん"]
  ],
  ["京都小店",
    ["京都小店・豆皮（腐竹）","ゆば"],
    ["京都小店・京都家常菜","おばんざい"],
    ["京都小店・甜醬油糰子","みたらしだんご"],
    ["京都小店・蕨餅","わらびもち"]
  ],
  ["餐廳",
    ["餐廳・漢堡排","ハンバーグ"],
    ["餐廳・漢堡","ハンバーガー"],
    ["餐廳・配料加點","トッピング"],
    ["餐廳・外帶","テイクアウト"]
  ],
  ["環球影城",
    ["園區・吉拿棒","チュリトス"],
    ["園區・爆米花","ポップコーン"]
  ],
  ["結帳",
    ["麻煩結帳","お会計をお願いします。","おかいけいをおねがいします。"],
    ["結帳・可以分開付嗎？","べつべつにできますか？"]
  ]
]

// Only regroup the original flat deck. Keep custom tabs and edits intact.
function getGroups(id){
 const saved=loadAll()[id]
 if(extra[id])return saved?mergeDefaults(id,saved):clone(defaults(id))
 if(String(id)!=='4')return saved || clone(defaults(id))
 if(!saved)return clone(diningGroups)
 if(saved.length!==1 || saved[0][0]!=='常用句' || saved[0].length!==40)return saved
 const old=saved[0].slice(1)
 const matches=diningGroups.every(([, ...lines])=>lines.every(([zh,ja])=>
  old.some(row=>row[0]===zh && row[1]===ja && !row[2])))
 return matches ? clone(diningGroups) : saved
}

function loadSeen(){try{return JSON.parse(cloudSave.getItem(seenKey)||'{}')||{}}catch{return {}}}
const lineKey=(t,l)=>t+'|'+l[1]
function markSeen(id){
 const all=loadSeen()
 all[id]=defaults(id).flatMap(([t,...l])=>l.map(x=>lineKey(t,x)))
 cloudSave.setItem(seenKey,JSON.stringify(all))
}
// 舊存檔＋新預設資料合併：只補「從沒出現過」的預設卡片，使用者刪改過的不會被蓋掉或復活
function mergeDefaults(id,saved){
 const seen=new Set(loadSeen()[id]||[])
 const has=new Set(saved.flatMap(([,...l])=>l.map(x=>x[1])))
 let changed=false
 for(const [t,...lines] of defaults(id)){
  for(const l of lines){
   if(seen.has(lineKey(t,l))||has.has(l[1]))continue
   let g=saved.find(x=>x[0]===t)
   if(!g){g=[t];saved.push(g)}
   g.push(clone(l));has.add(l[1]);changed=true
  }
 }
 if(changed||seen.size===0){setGroups(id,saved)}
 return saved
}
function kanaGroups(groups){
 const all=groups.flatMap(([,...l])=>l),seen=new Set()
 const pick=test=>all.filter(l=>test(l[1])&&!seen.has(test.name+l[1])&&seen.add(test.name+l[1]))
 return [[VIRTUAL[0],...pick(pureHira)],[VIRTUAL[1],...pick(pureKata)]]
}
// 收藏單字：以日文為鍵，存整張卡片內容
function loadSaved(){try{const a=JSON.parse(cloudSave.getItem(savedWordsKey)||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function storeSaved(a){cloudSave.setItem(savedWordsKey,JSON.stringify(a))}
const isSaved=ja=>loadSaved().some(l=>l[1]===ja)
// 隨手記
function loadNotes(){try{const a=JSON.parse(cloudSave.getItem(notesKey)||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function storeNotes(a){cloudSave.setItem(notesKey,JSON.stringify(a))}
const hasJa=t=>/[\u3041-\u30FA]/.test(t||'')
function notesPage(){
 const list=loadNotes()
 const fmt=t=>{const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
 return ''+
  (list.length?list.map((n,i)=>'<article class="memo'+(hasJa(n.text)?' hasja':'')+'" data-n="'+i+'"><div class="memohead"><time>'+fmt(n.t)+'</time><span class="acts"><button class="voice" data-memo="voice" title="播放日文" aria-label="播放日文">'+icon('M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14')+'</button><button class="star" data-memo="star" aria-pressed="'+isSaved(n.text)+'" title="收藏" aria-label="收藏">'+(isSaved(n.text)?'★':'☆')+'</button><button class="memodel danger" data-memo="del" aria-label="刪除">🗑</button></span></div><input class="memotitle" placeholder="標題" aria-label="筆記標題" value="'+esc(n.title||'')+'"><textarea class="memotext" rows="1" placeholder="輸入筆記…" aria-label="編輯筆記">'+esc(n.text)+'</textarea></article>').join(''):'<p class="empty">還沒有筆記，按右下角 ＋ 新增。</p>')+
  '<button class="fab" data-memo="add" aria-label="新增筆記">＋</button><p role="status"></p>'
}
let savedFilter=''
// 單字學習（翻卡＋FSRS 評分）
const study={words:[],queue:[],flipped:false,undos:[],done:0,again:0,extra:0,dir:cloudSave.getItem('osaka.pocket.studyDir')||'zh'}
function savedForStudy(){const all=loadSaved();return savedFilter?all.filter(l=>sourceOf(l)===savedFilter):all}
function studyBox(list){
 if(!list.length)return ''
 const c=counts(list),todo=c.learning+c.review+c.newLeft
 return '<div class="studybox"><div class="studynums"><span class="n-new">新卡 <b>'+c.newLeft+'</b></span><span class="n-learn">學習中 <b>'+c.learning+'</b></span><span class="n-rev">待複習 <b>'+c.review+'</b></span></div>'+
  '<div class="row2"><button class="studygo" data-study="start">'+(todo?'📖 開始學習（'+todo+' 張）':'📖 今日已完成，再學 10 張')+'</button><button class="studydir" data-study="dir">正面：'+(study.dir==='zh'?'中文':'日文')+'</button></div></div>'
}
function startStudy(more){
 study.words=savedForStudy()
 if(more)study.extra+=10
 study.queue=buildQueue(study.words,study.extra)
 if(!study.queue.length&&!more){study.extra+=10;study.queue=buildQueue(study.words,study.extra)}
 study.flipped=false;study.undos=[];study.done=0;study.again=0
 location.hash='study'
}
function studyPage(){
 const w=study.queue[0]
 const undoBtn=study.undos.length?'<button data-study="undo">↶ 復原</button>':''
 if(!w){
  return pageHead('單字學習',undoBtn)+'<div class="flash done"><div class="big">🎉</div><p>這一輪完成了！</p><p class="sub">複習 '+study.done+' 張'+(study.again?'・按「重來」'+study.again+' 次':'')+'</p></div><div class="row2 studyend"><button data-study="more">再學 10 張</button><button data-study="exit">回已收藏</button></div><p role="status"></p>'
 }
 const [zh,ja,reading,note]=w
 const say=reading||autoReading(ja)
 const front=study.dir==='zh'?'<div class="q">'+esc(zh)+'</div>':'<div class="q" lang="ja">'+esc(ja)+'</div>'
 const back=study.dir==='zh'?'<div class="a" lang="ja">'+esc(ja)+'</div>'+(say&&say!==ja?'<div class="r" lang="ja">'+esc(say)+'</div>':''):(say&&say!==ja?'<div class="r" lang="ja">'+esc(say)+'</div>':'')+'<div class="a">'+esc(zh)+'</div>'
 const p=study.flipped?preview(ja):null
 return pageHead('單字學習',undoBtn)+
  '<div class="studyprog">剩 <b>'+study.queue.length+'</b> 張・已完成 '+study.done+'<span class="src">'+esc(sourceOf(w))+'</span></div>'+
  '<article class="flash line'+(study.flipped?' flipped':'')+'" data-study="flip" data-say="'+esc(say||ja)+'" data-line="'+esc(JSON.stringify([zh,ja,reading||'',note||'']))+'"><small hidden>'+esc(ja)+'</small>'+front+
  (study.flipped?'<hr>'+back+(note?'<div class="n">'+esc(note)+'</div>':''):'<div class="tap">點卡片翻面</div>')+
  '<button class="voice" title="播放日文" aria-label="播放日文">'+icon('M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14')+'</button></article>'+
  (study.flipped?'<div class="grades">'+grades.map((g,i)=>'<button class="g-'+g.cls+'" data-grade="'+g.rating+'"><b>'+g.label+'</b><small>'+formatInterval(p[g.rating])+'</small></button>').join('')+'</div>'
   :'<div class="row2 studyact"><button class="show" data-study="flip">顯示答案</button><button data-study="skip">跳過 →</button></div>')+
  '<p role="status"></p>'
}
function sayStudy(){
 const el=main.querySelector('.flash[data-say]');if(!el||!synth)return
 stop();const u=japaneseVoice(new SpeechSynthesisUtterance(el.dataset.say));active=u;synth.speak(u)
}
function studyAction(act,grade){
 if(grade!=null){
  const w=study.queue.shift();if(!w)return
  const snap=rate(w[1],grade);snap.word=w
  study.undos.push(snap);study.done++
  if(grade===1)study.again++
  const s=loadStudy().cards[w[1]]  // 若很快又到期（學習中），排到這輪最後
  if(s&&s.due-Date.now()<15*60000)study.queue.push(w)
  study.flipped=false;return render()
 }
 if(act==='flip'){if(study.flipped)return;study.flipped=true;render();return sayStudy()}
 if(act==='skip'){const w=study.queue.shift();if(w)study.queue.push(w);study.flipped=false;return render()}
 if(act==='undo'){
  const snap=study.undos.pop();if(!snap)return
  undo(snap);study.done=Math.max(0,study.done-1);if(snap.again)study.again=Math.max(0,study.again-1)
  const k=study.queue.lastIndexOf(snap.word);if(k>0)study.queue.splice(k,1)
  study.queue.unshift(snap.word);study.flipped=true;return render()
 }
 if(act==='more')return startStudy(true)
 if(act==='exit')return location.hash='saved'
 if(act==='start')return startStudy(false)
 if(act==='dir'){study.dir=study.dir==='zh'?'ja':'zh';cloudSave.setItem('osaka.pocket.studyDir',study.dir);return render(true)}
}
// 收藏的分區：存檔時記下；舊收藏則從各專區資料反查
function sourceOf(l){
 if(l[4])return l[4]
 if(String(l[0]).startsWith('站名・'))return '地鐵站名'
 if(l[0]==='隨手記')return '隨手記'
 for(let id=0;id<cards.length;id++){try{if(getGroups(id).some(([,...x])=>x.some(y=>y[1]===l[1])))return cards[id][0]}catch{}}
 return '其他'
}
let menuQuery=''
const norm=t=>toHira(String(t||'').toLowerCase()).replace(/[\s・ー]/g,'')
function searchLines(groups,q){
 const n=norm(q);if(!n)return []
 const out=[],seen=new Set()
 for(const [t,...l] of groups)for(const x of l){
  if(seen.has(x[1]))continue
  if([x[0],x[1],x[2]||autoReading(x[1]),x[3]].some(v=>norm(v).includes(n))){seen.add(x[1]);out.push(x)}
 }
 return out
}
function japaneseVoice(utterance){
 utterance.lang='ja-JP'
 utterance.rate=.86
 const voices=synth.getVoices().filter(v=>/^ja(-|_|$)/i.test(v.lang))
 const voice=voices.find(v=>v.localService) || voices[0]
 if(voice)utterance.voice=voice
 return utterance
}
function setGroups(id,groups){const all=loadAll();all[id]=groups.filter(g=>!isVirtualTitle(id,g[0]));cloudSave.setItem(phrasesKey,JSON.stringify(all));if(extra[id])markSeen(id)}
let editing=false
function categoryPage(id,step){
 const groups=getGroups(id)
 const shown=String(id)==='9'?[...groups,...kanaGroups(groups)]:groups
 const virtual=step>=groups.length&&!!shown[step]
 const [title,...lines]=shown[step]||['']
 const tabs=shown.map(([label],i)=>'<button aria-pressed="'+(step===i)+'" data-step="'+i+'"'+(i>=groups.length?' class="auto"':'')+'>'+esc(label)+'</button>').join('')+(editing?'<button class="addtab" data-act="addtab">＋ 標籤</button>':'')
 const tools=editing&&groups[step]?'<div class="tabtools"><button data-act="renametab">✎ 改標籤名</button><button data-act="movetab" data-dir="-1">◀</button><button data-act="movetab" data-dir="1">▶</button><button data-act="deltab" class="danger">🗑 刪標籤</button></div>':''
 const search=String(id)==='9'?'<input class="search" type="search" placeholder="🔍 搜尋菜單：中文、日文、平假名、片假名" value="'+esc(menuQuery)+'" autocomplete="off"><div class="results"></div>':''
 const body=shown[step]?'<h2>'+esc(title)+(virtual?' <small class="count">自動篩選 '+lines.length+' 張</small>':'')+'</h2><div class="list">'+phraseList(lines,virtual)+'</div>'+(!virtual?'<button class="fab" data-act="addline" aria-label="新增單字">＋</button>':''):'<p class="empty">還沒有標籤，按「編輯」新增。</p>'
 return search+'<div class="tabbody"><nav>'+tabs+'</nav>'+tools+body+'</div>'
}
function runSearch(){
 const input=main.querySelector('.search');if(!input)return
 menuQuery=input.value
 const results=main.querySelector('.results'),body=main.querySelector('.tabbody')
 const q=menuQuery.trim()
 body.hidden=!!q
 if(!q){results.innerHTML='';return}
 const found=searchLines(getGroups(curId()),q)
 results.innerHTML='<h2>搜尋結果 <small class="count">'+found.length+' 張</small></h2>'+(found.length?phraseList(found.slice(0,200),true):'<p class="empty">找不到，試試其他寫法。</p>')
}
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const main=document.querySelector('main')
const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
function group(title,ids,color){
 return '<h2 style="--accent:'+color+'">'+title+'</h2><section>'+ids.map(id=>{const [name,sub,bg,path]=cards[id];return '<button data-id="'+id+'"><span class="icon" style="background:'+bg+'">'+icon(path)+'</span><span>'+name+'<small>'+sub+'</small></span></button>'}).join('')+'</section>'
}
const synth=window.speechSynthesis
let active
function stop(){
 active=null
 synth?.cancel()
 document.querySelector('.playing')?.classList.remove('playing')
}
function phraseList(lines,readonly){
 const copyIcon=icon('M9 9h12v12H9zM6 15H3V3h12v3')
 const voiceIcon=icon('M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14')
 const ed=editing&&!readonly
 const savedSet=new Set(loadSaved().map(l=>l[1]))
 return lines.map(([zh,ja,reading,note],i)=>{
  const say=reading||autoReading(ja)
  return `
  <article class="line" data-i="${i}" ${readonly?'':'data-editable'} data-say="${esc(say||ja)}" data-line="${esc(JSON.stringify([zh,ja,reading||'',note||'']))}">
   ${ed?'<span class="grip" title="拖動排序" aria-label="拖動排序">⠿</span>':''}
   <div class="words">${esc(zh)}<small lang="ja">${esc(ja)}</small>${say&&say!==ja?`<span class="reading" lang="ja">${esc(say)}</span>`:''}${note?`<span class="note">${esc(note)}</span>`:''}</div>
   ${ed?'<button class="edit" data-act="editline" title="編輯" aria-label="編輯">✎</button><button class="del danger" data-act="delline" title="刪除" aria-label="刪除">🗑</button>':`<button class="copy" title="複製日文" aria-label="複製日文">${copyIcon}</button>
   <button class="voice" title="播放日文" aria-label="播放日文">${voiceIcon}</button>
   <button class="star" aria-pressed="${savedSet.has(ja)}" title="收藏單字" aria-label="收藏單字">${savedSet.has(ja)?'★':'☆'}</button>`}
  </article>`}).join('')
}
function editForm(line,tabs,tab){
 line=line||['','','']
 return `<form class="line editor"><label>標籤<input name="tab" list="tablist" value="${esc(tab)}" required placeholder="選擇或輸入新標籤"></label><datalist id="tablist">${tabs.map(t=>`<option value="${esc(t)}">`).join('')}</datalist><label>中文<input name="zh" value="${esc(line[0])}" required></label><label>日文<input name="ja" lang="ja" value="${esc(line[1])}" required></label><label>讀音（選填，不填會自動念日文）<input name="reading" lang="ja" value="${esc(line[2])}"></label><label>說明（選填）<input name="note" value="${esc(line[3])}"></label><button type="button" class="preview" data-act="preview">🔊 試聽語音</button><div class="row2"><button type="submit">儲存</button><button type="button" class="cancel">取消</button>${line[1]?'<button type="button" class="delete danger">刪除</button>':''}</div></form>`
}
function curStep(){const p=location.hash.slice(1).split('/')[1];return Number(p)||0}
function curId(){return location.hash.slice(1).split('/')[0]}
function openEditor(target,line,groups,step,onSave,onDelete){
 const wrap=document.createElement('div');wrap.innerHTML=editForm(line,groups.map(g=>g[0]),groups[step]?.[0]||'')
 const form=wrap.firstElementChild
 target.replaceWith(form)
 form.querySelector('[name=zh]').focus()
 form.querySelector('.preview').onclick=()=>{
  const f=new FormData(form);const t=(f.get('reading').trim()||autoReading(f.get('ja').trim())||f.get('ja').trim())
  if(!t)return notice('請先輸入日文')
  if(!synth)return notice('無法播放，請確認裝置已啟用日文語音。')
  synth.cancel();const u=new SpeechSynthesisUtterance(t);synth.speak(japaneseVoice(u))
 }
 form.querySelector('.cancel').onclick=()=>render(true)
 const del=form.querySelector('.delete')
 if(del)del.onclick=()=>{if(!confirm('刪除「'+line[0]+'」？'))return;onDelete();render(true)}
 form.onsubmit=e=>{
  e.preventDefault();const f=new FormData(form)
  const v=[f.get('zh').trim(),f.get('ja').trim(),f.get('reading').trim(),f.get('note').trim()];while(v.length>2&&!v[v.length-1])v.pop()
  const tab=f.get('tab').trim()
  let j=groups.findIndex(g=>g[0]===tab)
  if(j<0){groups.push([tab]);j=groups.length-1}
  onSave(v,j)
  history.replaceState(null,'','#'+curId()+'/'+j)
  render(true)
 }
}
function edit(act,button){
 const id=curId(),step=curStep(),groups=getGroups(id)
 const save=()=>setGroups(id,groups)
 if(act!=='toggle'&&act!=='addtab'&&act!=='cancel'&&!groups[step])return
 if(act==='toggle'){editing=!editing;return render(true)}
 if(act==='cancel')return render(true)
 if(act==='addtab'){const n=prompt('新標籤名稱');if(!n?.trim())return;groups.push([n.trim()]);save();history.replaceState(null,'','#'+id+'/'+(groups.length-1));return render(true)}
 if(act==='renametab'){const n=prompt('標籤名稱',groups[step][0]);if(!n?.trim())return;groups[step][0]=n.trim();save();return render(true)}
 if(act==='deltab'){if(!confirm('刪除標籤「'+groups[step][0]+'」和裡面所有單字？'))return;groups.splice(step,1);save();history.replaceState(null,'','#'+id+'/'+Math.max(0,step-1));return render(true)}
 if(act==='movetab'){const j=step+Number(button.dataset.dir);if(j<0||j>=groups.length)return;[groups[step],groups[j]]=[groups[j],groups[step]];save();history.replaceState(null,'','#'+id+'/'+j);return render(true)}
 if(act==='addline'){
  const ph=document.createElement('div');main.querySelector('.list').prepend(ph)
  openEditor(ph,null,groups,step,(v,j)=>{groups[j].splice(1,0,v);save()})
  return main.querySelector('.editor').scrollIntoView({block:'center'})
 }
 const i=Number(button.closest('.line').dataset.i)
 if(act==='editline')return openEditor(button.closest('.line'),groups[step][i+1],groups,step,(v,j)=>{if(j===step)groups[step][i+1]=v;else{groups[step].splice(i+1,1);groups[j].push(v)}save()},()=>{groups[step].splice(i+1,1);save()})
 if(act==='delline'){if(!confirm('刪除「'+groups[step][i+1][0]+'」？'))return;groups[step].splice(i+1,1);save();return render(true)}
}
// 拖動排序（滑鼠與觸控皆可）
function startDrag(e){
 const grip=e.target.closest('.grip');if(!grip)return
 e.preventDefault()
 const item=grip.closest('.line'),list=item.parentElement
 item.classList.add('dragging');grip.setPointerCapture(e.pointerId)
 const move=ev=>{
  const over=[...list.children].find(el=>el!==item&&(()=>{const r=el.getBoundingClientRect();return ev.clientY>r.top&&ev.clientY<r.bottom})())
  if(!over)return
  const r=over.getBoundingClientRect()
  list.insertBefore(item,ev.clientY<r.top+r.height/2?over:over.nextSibling)
 }
 const up=()=>{
  grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',up);grip.removeEventListener('pointercancel',up)
  item.classList.remove('dragging')
  const id=curId(),step=curStep(),groups=getGroups(id)
  const lines=groups[step].slice(1)
  groups[step]=[groups[step][0],...[...list.children].map(el=>lines[el.dataset.i])]
  setGroups(id,groups);render(true)
 }
 grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',up);grip.addEventListener('pointercancel',up)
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
function pageHead(title,extra=''){
 return '<div class="pagehead"><h1><mark>'+esc(title)+'</mark></h1><div class="headacts"><button class="back">← 返回</button>'+extra+'</div></div>'
}
function render(keep){
 const y=window.scrollY
 stop()
 const [id,page]=location.hash.slice(1).split('/')
 const step=Number(page)||0
 if(id==='settings'){
 main.innerHTML=pageHead('設定')+(window.osakaLogout?'<button class="logout wide" data-logout>登出 Google 帳號</button>':'')+'<div class="savebox"><b>存檔</b><small>收藏車站、自訂單字卡存在這台裝置，可匯出備份或匯入到其他裝置</small><div class="row2"><button data-save="export">⬇ 匯出存檔</button><button data-save="import">⬆ 匯入存檔</button></div><p role="status"></p></div>'
 }else if(id==='study'){
 main.innerHTML=studyPage()
 }else if(id==='notes'){
 main.innerHTML=pageHead('隨手記')+notesPage()
 }else if(id==='saved'){
 const all=loadSaved()
 const order=[...cards.map(c=>c[0]),'地鐵站名','隨手記','其他']
 const srcs=[...new Set(all.map(sourceOf))].sort((a,b)=>order.indexOf(a)-order.indexOf(b))
 if(savedFilter&&!srcs.includes(savedFilter))savedFilter=''
 const list=savedFilter?all.filter(l=>sourceOf(l)===savedFilter):all
 const picker=all.length?'<select class="srcfilter" aria-label="依分區篩選"><option value="">全部分區（'+all.length+'）</option>'+srcs.map(t=>'<option value="'+esc(t)+'"'+(t===savedFilter?' selected':'')+'>'+esc(t)+'（'+all.filter(l=>sourceOf(l)===t).length+'）</option>').join('')+'</select>':''
 main.innerHTML=pageHead('已收藏單字')+picker+studyBox(list)+(all.length?'<h2>共 '+list.length+' 張</h2>'+phraseList(list,true):'<p class="empty">還沒有收藏。在任何單字卡按 ☆ 就會收進這裡。</p>')+'<p role="status"></p>'
 }else if(!isCardId(id)){
 main.innerHTML='<header><b>OSAKA</b><span class="dates">12.21 — 12.25</span></header><div class="titlerow"><h1>大阪 <mark>旅行日語</mark></h1><a class="savedlink" href="#saved">★ 已收藏單字<span>'+loadSaved().length+'</span></a></div><p class="subline"><span>12.21 — 12.25</span>大阪五日旅行・實用日語與行前資訊</p><a class="maplink" href="#map"><span class="mapicon">'+icon('M12 22s7-7.2 7-12.5a7 7 0 0 0-14 0C5 14.8 12 22 12 22ZM12 12.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z')+'</span><span class="maptext">站名地圖<small>大阪地鐵・路線・重點站</small></span><span class="mapgo">大阪地鐵 →</span></a><div id="scenes"></div>'+group('交通與住宿',[0,1,2,3],'#ff947f')+group('在大阪玩',[4,9,5,6,7,10],'#89dbb8')+'<button data-id="8" class="quick">'+icon(cards[8][3])+'回國搭機<span>→</span></button><div class="savebox"><b>存檔</b><small>收藏車站、自訂單字卡存在這台裝置，可匯出備份或匯入到其他裝置</small><div class="row2"><button data-save="export">⬇ 匯出存檔</button><button data-save="import">⬆ 匯入存檔</button></div>'+(window.osakaLogout?'<button class="logout wide" data-logout style="margin:12px 0 0">登出 Google 帳號</button>':'')+'<p role="status"></p></div>'
 }else{
 const card=cards[id]
 main.innerHTML=pageHead(card[0],'<button data-act="toggle" class="edbtn" aria-pressed="'+editing+'">'+(editing?'✓ 完成':'✎ 編輯')+'</button>')+categoryPage(id,step)+'<p role="status"></p>'
 }
 runSearch()
 updateTabbar()
 main.querySelectorAll('.memotext').forEach(fitMemo)
 window.scrollTo(0,keep?y:0)
}
main.onpointerdown=startDrag
// 筆記：點一下直接編輯，輸入即自動儲存
const fitMemo=t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'}
main.addEventListener('input',e=>{
 const t=e.target
 if(t.matches('.memotitle')){const a=loadNotes(),i=Number(t.closest('.memo').dataset.n);if(a[i]){a[i].title=t.value;storeNotes(a)}return}
 if(!t.matches('.memotext'))return
 fitMemo(t)
 t.closest('.memo').classList.toggle('hasja',hasJa(t.value))
 const a=loadNotes(),i=Number(t.closest('.memo').dataset.n)
 if(a[i]){a[i].text=t.value;storeNotes(a)}
})
main.addEventListener('focusout',e=>{
 const t=e.target;if(!t.matches?.('.memotext,.memotitle'))return
 const memo=t.closest('.memo');if(e.relatedTarget&&memo.contains(e.relatedTarget))return
 if(!memo.querySelector('.memotext').value.trim()&&!memo.querySelector('.memotitle').value.trim()){const a=loadNotes();a.splice(Number(t.closest('.memo').dataset.n),1);storeNotes(a);render(true)}
 else notice('已儲存')
})
main.addEventListener('submit',e=>{
 if(!e.target.matches('.noteform'))return
 e.preventDefault()
 const text=e.target.text.value.trim();if(!text)return
 storeNotes([{t:Date.now(),text},...loadNotes()]);render()
})
// 底部選單
const tabbar=document.createElement('nav')
tabbar.className='tabbar'
tabbar.innerHTML='<a href="#home" data-tab="home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8M5 9v12h5v-6h4v6h5V9"/></svg>HOME</a><a href="#notes" data-tab="notes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h10l4 4v14H5ZM14 3v5h5M8 12h8M8 16h6"/></svg>隨手記</a><a href="#saved" data-tab="saved"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8Z"/></svg>已收藏<b class="badge"></b></a>'
document.body.append(tabbar)
// 電腦版左側欄
const ic=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
const sidebar=document.createElement('aside')
sidebar.className='sidebar'
sidebar.innerHTML='<a class="brand" href="#home"><span class="logo">'+ic(cards[0][3])+'</span><span><b>OSAKA</b>旅行日語</span></a><hr>'+
 [['home','首頁','M3 11l9-8 9 8M5 9v12h5v-6h4v6h5V9'],['map','站名地圖',cards[2][3]],['scenes','情境會話','M4 5h16v11H9l-5 4Z M8 10h8'],['study','單字卡','M3 5h18v14H3ZM7 14l3-4 3 3 2-2 2 3'],['9','日本菜單',cards[4][3]],['saved','我的收藏','M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8Z']]
  .map(([k,t,d])=>'<a href="#'+k+'" data-side="'+k+'">'+ic(d)+'<span>'+t+'</span>'+(k==='saved'?'<b class="badge"></b>':'')+'</a>').join('')+'<hr>'+
 [['notes','隨手記','M5 3h10l4 4v14H5ZM14 3v5h5M8 12h8M8 16h6'],['settings','設定','M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 10h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1Z']]
  .map(([k,t,d])=>'<a href="#'+k+'" data-side="'+k+'">'+ic(d)+'<span>'+t+'</span></a>').join('')+
 (window.osakaLogout?'<button class="logout" data-logout>'+ic('M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10')+'<span>登出</span></button>':'')
document.body.append(sidebar)
document.addEventListener('click',e=>{if(e.target.closest('[data-logout]')&&confirm('確定要登出嗎？'))window.osakaLogout()})
sidebar.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return
 if(a.dataset.side==='study'){e.preventDefault();return startStudy(false)}
 if(a.dataset.side==='scenes'){e.preventDefault();if(curId()&&curId()!=='home'){location.hash='home'}setTimeout(()=>document.getElementById('scenes')?.scrollIntoView({behavior:'smooth'}),50)}
})
function updateTabbar(){
 const id=location.hash.slice(1).split('/')[0]
 const side=id==='map'?'map':id==='study'?'study':['9','saved','notes','settings'].includes(id)?id:isCardId(id)?'scenes':'home'
 sidebar.querySelectorAll('a[data-side]').forEach(a=>a.setAttribute('aria-current',a.dataset.side===side?'page':'false'))
 sidebar.querySelector('.badge').textContent=loadSaved().length||''
 tabbar.hidden=id==='map'
 tabbar.querySelectorAll('a').forEach(a=>a.setAttribute('aria-current',a.dataset.tab===(['notes','saved'].includes(id)?id:id==='study'?'saved':'home')?'page':'false'))
 const n=loadSaved().length
 tabbar.querySelector('.badge').textContent=n||''
}
main.addEventListener('change',e=>{if(e.target.matches('.srcfilter')){savedFilter=e.target.value;render()}})
main.oninput=e=>{if(e.target.matches('.search')){stop();runSearch()}}
main.onclick=event=>{
 const sb=event.target.closest('[data-study],[data-grade]')
 if(sb&&!event.target.closest('.voice')){const g=sb.dataset.grade;return studyAction(sb.dataset.study,g!=null?Number(g):null)}
 const button=event.target.closest('button')
 const card=!button&&!event.target.closest('.grip')&&event.target.closest('.line[data-editable]')
 if(card&&!String(window.getSelection()).trim()&&!card.closest('form'))return edit('editline',card)
 if(!button)return
 if(button.dataset.memo==='add'){
  storeNotes([{t:Date.now(),text:''},...loadNotes()]);render()
  main.querySelector('.memotitle')?.focus();return
 }
 if(button.dataset.memo==='voice'){
  const text=button.closest('.memo').querySelector('.memotext').value.trim()
  const playing=button.matches('.playing');stop();if(playing||!text)return
  if(!synth)return notice('無法播放，請確認裝置已啟用日文語音。')
  const u=japaneseVoice(new SpeechSynthesisUtterance(text));active=u;button.classList.add('playing')
  u.onend=u.onerror=()=>{if(active===u)button.classList.remove('playing')}
  return synth.speak(u)
 }
 if(button.dataset.memo==='star'){
  const text=button.closest('.memo').querySelector('.memotext').value.trim();if(!text)return
  let a=loadSaved();const on=!a.some(l=>l[1]===text)
  a=on?[...a,[button.closest('.memo').querySelector('.memotitle').value.trim()||'隨手記',text,'','','隨手記']]:a.filter(l=>l[1]!==text);storeSaved(a);updateTabbar()
  button.setAttribute('aria-pressed',on);button.textContent=on?'★':'☆'
  return notice(on?'已收藏':'已取消收藏')
 }
 if(button.dataset.memo==='del'){
  const a=loadNotes(),i=Number(button.closest('.memo').dataset.n)
  if(!confirm('刪除這則筆記？'))return
  a.splice(i,1);storeNotes(a);return render(true)
 }
 if(button.closest('form'))return
 if(button.dataset.act)return edit(button.dataset.act,button)
 if(button.dataset.step){
 const id=location.hash.split('/')[0]
 history.replaceState(null,'',id+'/'+button.dataset.step)
 render()
 return
 }
 if(button.dataset.save==='export'){const n=exportSave();return notice('已匯出 '+n+' 個收藏車站與單字卡')}
 if(button.dataset.save==='import')return pickSave(r=>notice(r.ok?'已匯入 '+r.count+' 個收藏車站'+(r.phrases?'與單字卡':''):'匯入失敗：檔案格式不正確'))
 if(button.dataset.id)return location.hash=button.dataset.id
 if(button.matches('.back'))return location.replace('#home')
 if(button.matches('.star')){
  const line=JSON.parse(button.closest('.line').dataset.line)
  while(line.length>2&&!line[line.length-1])line.pop()
  while(line.length<4)line.push('')
  line[4]=cards[curId()]?.[0]||'其他'
  let a=loadSaved()
  const on=!a.some(l=>l[1]===line[1])
  a=on?[...a,line]:a.filter(l=>l[1]!==line[1])
  storeSaved(a);updateTabbar()
  if(curId()==='saved')return render(true)
  button.setAttribute('aria-pressed',on);button.textContent=on?'★':'☆'
  return notice(on?'已收藏':'已取消收藏')
 }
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
 const japanese=button.closest('.line').dataset.say || source.textContent
 const speech=new SpeechSynthesisUtterance(japanese.replaceAll('箕面萱野','みのおかやの').replaceAll('勝尾寺','かつおうじ').replace('CHEN BO YOU','チェン・ボー・ヨウ'))
 japaneseVoice(speech)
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
 updateTabbar()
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
document.addEventListener('keydown',e=>{
 if(curId()!=='study'||e.target.closest('input,textarea,select'))return
 if(e.key===' '){e.preventDefault();studyAction(study.flipped?null:'flip',study.flipped?3:null)}
 else if(study.flipped&&/^[1-4]$/.test(e.key))studyAction(null,Number(e.key))
 else if(e.key.toLowerCase()==='z')studyAction('undo')
 else if(e.key==='ArrowRight')studyAction('skip')
 else if(e.key.toLowerCase()==='r')sayStudy()
})
openPage()
}
