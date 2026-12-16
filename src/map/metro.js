import { shared } from '../save.js'
import {stations,routes} from './data.js'
import {storageKey,seedKey,exportSave as exportShared,pickSave,savedWordsKey} from '../save.js'

export function initMetro(){
const get=id=>document.getElementById(id)
const byId=new Map(stations.map(s=>[s.id,s]))
const airportRoutes=[
 {id:'NK',name:'南海空港線',color:'#176da6',start:32,stations:['KIX']},
 {id:'JR-S',name:'JR 関西空港線',color:'#14859b',start:47,stations:['KIX']}
]
const trips=[
 ['21','KIX NK01 M20 M19 K16 S17'],
 ['22','M19 M18 M17 M16 O11 O12 O13 O14 P15J USJ'],
 ['23','M19 M18 M17 M16 M15 M14 M13 M12 M11 M10 M09 M08 M07 M06 C17 T23 C19 O07 T22 T21 H43 K12 T18 T19 T20'],
 ['24','M19 Y14 M18 Y12 KH54 M17 K14 M16 O11 T20 Y11'],
 ['25','M19 M20 NK01 KIX']
]
const itinerary=new Map()
for(const [day,ids] of trips){
 for(const id of ids.split(' ')){
  if(!itinerary.has(id))itinerary.set(id,[])
  itinerary.get(id).push(day)
 }
}
const places={
 KIX:['✈','關西機場'],NK01:['🚆','南海難波 · 機場轉乘'],M20:['🍜','難波晚餐・道頓堀'],M19:['🏨','心齋橋飯店'],K16:['🚇','長堀橋轉乘'],S17:['🛍','日本橋電電城・動漫店'],
 M16:['🌃','梅田・HEP FIVE'],O11:['🚆','大阪站・梅田藍天大廈'],O14:['🔄','轉乘 JR 夢咲線'],USJ:['🌐','日本環球影城・超級任天堂世界'],
 M06:['🚌','轉公車往勝尾寺'],M11:['🚇','北大阪急行交界'],M18:['🔄','本町轉乘'],T23:['🏯','大阪城天守閣'],C19:['🏯','大阪城公園南側'],O07:['🏯','大阪城公園東側'],
 T21:['⛩','大阪天滿宮・天神橋筋商店街'],H43:['⛩','大阪天滿宮'],K12:['🛍','天神橋筋商店街中段'],T18:['🛍','天神橋筋商店街北端'],
 Y14:['🚇','心齋橋往四つ橋線'],Y12:['🎨','中之島美術館・國立國際美術館'],KH54:['🎨','中之島美術館區'],M17:['📚','中之島圖書館・中央公會堂'],K14:['📖','童書之森中之島'],T20:['🎡','HEP FIVE'],Y11:['🌃','梅田西側']
}
function tripLabel(id){
 if(!itinerary.has(id))return ''
 const [symbol,place]=places[id]||['🚇','沿途站']
 return `${symbol} ${place} · 12/${itinerary.get(id).join('、')}`
}
const extraLines={
 B:['北大阪急行線','#bc433d'], 'JR-O':['JR 大阪環状線','#dd4936'],'JR-P':['JR ゆめ咲線','#145a9a'],
 'JR-Castle':['JR 大阪環状線','#dd4936'],'JR-H':['JR 東西線','#cb438f'],KH:['京阪中之島線','#08775a'],NK:['南海本線','#176da6']
}
function servingLines(s){
 if(s.id==='KIX')return airportRoutes
 return s.lines.map(code=>{
  if(extraLines[code]){
   const [name,color]=extraLines[code]
   const prefix={B:'M','JR-Castle':'JR-O'}[code]||code
   const start=code==='JR-P'?(s.id==='USJ'?16:s.id==='O14'?14:15):Number(s.id.match(/[0-9]+/)[0])
   return {id:prefix,name,color,start,stations:[s.id]}
  }
  return routes.find(line=>line.id===code)
 })
}
const globe='<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.7" ry="10"/><path d="M2 12h20M4 6.5Q12 10 20 6.5M4 17.5Q12 14 20 17.5"/></svg>'
get('home').onclick=event=>{
 event.preventDefault()
 if(parent!==window)parent.location.hash='home'
 else location.href=import.meta.env.BASE_URL+'#home'
}
get('usj').innerHTML=globe
get('usj').onclick=()=>show(byId.get('USJ'))
const plane='<path fill="currentColor" d="M21 3c-1-1-3-.2-4 1L12 9 3 7 1 9l8 4-4 5-3-.4-1 1.5 4 1.5L7 24l1.4-1.4-.5-3.3 5-4 4 8 2-2-2-9 5-5c1-1 1-3-1-4Z"/>'
get('airport').innerHTML='<svg viewBox="0 0 25 25" aria-hidden="true">'+plane+'</svg>'
get('airport').onclick=()=>show(byId.get('KIX'))
const sides={M06:'d',M07:'d',M08:'d',M09:'d',M10:'d',O11:'d',O12:'d',O13:'l',O14:'d',P15J:'d',USJ:'d',NK01:'u',O07:'u',H43:'u',KH54:'u',"M11":"l","M12":"l","M13":"l","M14":"l","M15":"l","M16":"l","M17":"r","M18":"r","M19":"r","M20":"r","M21":"r","M22":"r","M23":"r","M24":"r","M25":"r","M26":"r","M27":"r","M28":"r","M29":"r","M30":"r","T11":"r","T12":"r","T13":"r","T14":"l","T15":"d","T16":"d","T17":"d","T18":"u","T19":"d","T20":"r","T21":"r","T22":"l","T23":"r","T24":"r","T25":"r","T26":"r","T28":"d","T29":"u","T30":"u","T31":"r","T32":"r","T33":"r","T34":"r","T35":"r","T36":"r","Y11":"l","Y12":"l","Y14":"l","Y17":"l","Y18":"l","Y19":"l","Y20":"l","Y21":"l","C09":"u","C10":"r","C11":"l","C12":"l","C13":"l","C14":"u","C15":"u","C17":"r","C19":"r","C20":"r","C21":"d","C22":"d","C23":"d","S11":"l","S12":"r","S14":"l","S15":"u","S17":"r","S19":"u","S20":"u","S21":"l","S22":"r","S23":"r","S24":"r","K12":"r","K14":"l","K16":"r","K18":"r","K20":"r","N11":"l","N12":"u","N14":"u","N17":"d","N19":"r","N21":"d","N22":"l","N23":"u","N24":"d","N25":"d","N26":"d","N27":"d","I11":"l","I12":"l","I13":"l","I15":"r","I16":"r","I17":"l","I19":"r","P10":"r","P11":"l","P12":"r","P13":"r","P14":"r","P15":"r","P16":"d","P17":"d","I18":"r"}
const view=get('view'), map=get('map'), panel=document.querySelector('aside')
const input=get('query'),results=get('results')
const bends={
 M22:[[740,1055]],M24:[[1115,1055]],
 T15:[[1335,365]],T20:[[790,365]],T21:[[790,505]],T22:[[1035,505]],T31:[[1270,1120]],T36:[[1550,1400]],
 Y12:[[660,515]],Y16:[[660,950]],
 C10:[[150,895]],C14:[[390,705]],S22:[[1420,910]],
 K14:[[880,530]],N13:[[505,805]],N23:[[1180,505]],N25:[[1490,450]],P16:[[490,1330]],P18:[[700,1330]]
}
function number(line,index){return line.id+String(line.start+index).padStart(2,'0')}
function path(line){
 const points=[]
 line.stations.forEach((id,i)=>{
  const s=byId.get(id)
  const code=number(line,i)
  const transferX={Y13:660,Y15:660,Y16:700}
  points.push(...(bends[code]||[]),[transferX[code]??s.x,s.y])
 })
 return 'M'+points.map(p=>p.join(' ')).join(' L')
}
const lines=routes.map(line=>'<path d="'+path(line)+'" stroke="'+line.color+'"/>').join('')
function tripPin(s){
 if(!itinerary.has(s.id))return ''
 const [x,y]={M12:[0,21],M13:[20,0],M14:[20,0],M15:[0,20],M10:[0,-21],KIX:[-34,0],NK01:[22,0],T20:[0,22],M16:[0,-24],M18:[-20,-22],M19:[-19,-19],M20:[-20,-20],M17:[-23,0],K16:[-20,-20],S17:[-20,-20],M11:[20,0],O07:[0,20],Y12:[20,0],T21:[-20,-19],K14:[20,0],M06:[0,-24],O13:[21,0],KH54:[0,19],H43:[0,19],T18:[0,22],T19:[0,-19],Y14:[21,0],Y11:[0,20],K12:[-21,0]}[s.id]||[0,-21]
 const emoji=places[s.id]?.[0]||'🚇'
 return `<g class="tripIcon" transform="translate(${x} ${y})"><circle r="12" fill="#fff9df" stroke="#241f18" stroke-width="1.4"/><text text-anchor="middle" y="5" style="stroke:none;font-size:14px">${emoji}</text></g>`
}
function stationNode(s){
 if(s.id==='KIX')return `<g class="station" role="button" aria-label="関西空港 KIX" tabindex="0" data-id="KIX" transform="translate(${s.x} ${s.y})">
 <circle r="20" fill="#bdeaff" stroke="#201e19" stroke-width="2"/>
 <g transform="translate(-13 -13)">${plane}</g><text class="stationName" x="29" y="5">関西空港 · KIX</text>
 <text x="29" y="27" style="font-size:12px">虛線為機場交通示意，沿途站省略</text>${tripPin(s)}</g>`

 const side=sides[s.id],interchange=s.lines.length>1
 const offset={l:[-15,5,'end'],r:[15,interchange?-12:5,'start'],u:[0,-16,'middle'],d:[0,27,'middle']}[side]
 if(s.id==='NK01')offset[1]=-27
 if(s.id==='N12')offset[1]=-22
 if(s.id==='T18')offset[1]=-36
 if(s.id==='N21')offset[1]=-16
 if(s.id==='T22')offset[1]=-14
 if(s.id==='I18')offset[1]=26
 if(s.id==='Y14')offset[1]=10
 if(s.id==='T20')offset[1]=-14
 if(s.id==='T21')offset[1]=25
 if(s.id==='T26')offset[1]=6
 if(s.id==='C20')offset[1]=-24
 const color=servingLines(s)[0].color
 const width={M18:80,M20:80,M21:40}[s.id]||0
 const link=width?`<rect x="-${width+9}" y="-9" width="${width+18}" height="18" rx="9" stroke="#211e18" stroke-width="2" fill="white"/><circle cx="-${width}" r="5" fill="#2874b5"/>`:''
 return `<g class="station"  transform="translate(${s.x} ${s.y})" data-id="${s.id}" role="button" tabindex="0" aria-label="${s.kanji}">
 ${link}<circle r="${interchange?10:7}" fill="white" stroke="${interchange?'#241f18':color}" stroke-width="3"/>
 <circle r="18" opacity="0"/>
 <text class="stationName" x="${offset[0]}" y="${offset[1]}" text-anchor="${offset[2]}">${s.id==='USJ'?'環球影城 · USJ':s.kanji}</text>${tripPin(s)}</g>`
}
map.innerHTML=`<path fill="none" stroke="#cae7ec" stroke-width="14" d="M45 735 L445 335 H1120 L1260 195"/><path fill="#d7edf1" d="M0 720 L100 720 V980 L515 1395 H750 V1550 H0Z"/>
<g fill="none" stroke-width="6"><path d="M250 110 H740" stroke="#bc433d"/><path d="M640 390 H475 L395 470 V560" stroke="#dd4936"/><path d="M395 560 H155" stroke="#145a9a"/></g>
<path d="M640 390 H680 L740 450 M740 910 H745 L800 965 M905 505 H970 L1015 460 M565 540 H610 L660 590 M1105 655 H1130 L1180 705" stroke="#74746c" stroke-dasharray="4 5" fill="none" stroke-width="2"/>
<g stroke-width="4" stroke-dasharray="9 6" fill="none">
<path stroke="#176da6" d="M800 1135 V1340 L710 1430 H425 L405 1450"/>
<path stroke="#14859b" d="M1035 1055 L940 1150 V1300 L790 1450 H405"/></g>
<g fill="none" stroke-width="8" stroke-linejoin="round">${lines}</g>
<circle id="spot" r="22" fill="#ffcf44" stroke="#241f18" stroke-width="2" visibility="hidden"/>${stations.map(stationNode).join('')}`
let scale=1,tx=0,ty=0,selected=null
const mode=get('mode'),periods=get('periods')
let travelDay='all'
const stationNodes=[...map.querySelectorAll('.station')]
const activeOn=(id,day)=>day==='all'?itinerary.has(id):!!itinerary.get(id)?.includes(day)
const labelOffsets={
 M12:[80,0],M06:[0,32],M07:[0,-55],M08:[0,32],M09:[0,-55],M10:[-3,30],
 M11:[0,-25],M16:[-47,5],T20:[52,-5],O11:[0,31],Y11:[-53,17],
 O13:[-42,5],O14:[0,33],P15J:[0,33],USJ:[-6,68],M17:[52,5],
 M18:[46,-17],M19:[55,-17],M20:[53,-17],NK01:[0,-36],
 S17:[65,-17],K16:[55,-17],T18:[0,-44],T19:[0,35],K12:[46,5],
 T21:[61,26],T22:[-57,6],H43:[0,-38],KH54:[-59,0],
 Y12:[-54,6],Y14:[-54,8],O07:[0,-25],KIX:[107,2],
 T23:[80,-18],C19:[55,-18],C17:[65,-18],K14:[-46,42]
}
function prepareLabel(node){
 const name=node.querySelector('.stationName')
 const id=node.dataset.id
 const label=document.createElementNS(view.namespaceURI,'g')
 label.setAttribute('class','tripName')
 const title=name.cloneNode(true)
 title.removeAttribute('style')
 title.setAttribute('x',0)
 title.setAttribute('y',0)
 title.setAttribute('text-anchor','middle')
 label.append(title)
 node.append(label)
 const bounds=title.getBBox()
 const width=Math.ceil(bounds.width)+15
 const rect=document.createElementNS(view.namespaceURI,'rect')
 rect.setAttribute('x',-width/2)
 rect.setAttribute('y',-15)
 rect.setAttribute('width',width)
 rect.setAttribute('height',30)
 rect.setAttribute('rx',7)
 label.prepend(rect)
 title.setAttribute('y',-bounds.y-bounds.height/2)
 const side=sides[id]
 const fallback=side==='l'?[-width/2-16,0]:[width/2+16,0]
 const [x,y]=labelOffsets[id]||fallback
 label.setAttribute('transform',`translate(${x} ${y})`)
 return label
}
function updateTravel(enabled,day){
 travelDay=day
 mode.setAttribute('aria-pressed',String(enabled))
 periods.hidden=!enabled
 map.classList.toggle('travel',enabled)
 for(const button of periods.children){
  button.setAttribute('aria-pressed',String(button.dataset.day===day))
 }
 for(const node of stationNodes){
  const match=enabled&&activeOn(node.dataset.id,day)
  node.classList.toggle('muted',enabled&&!match)
  node.querySelector('.stationName').style.display=match?'none':''
  let label=node.querySelector('.tripName')
  if(match&&!label)label=prepareLabel(node)
  if(label)label.style.display=match?'':'none'
  if(match)map.append(node)
 }
 const count=stationNodes.filter(node=>activeOn(node.dataset.id,day)).length
 get('hint').textContent=enabled?(day==='all'?'五日行程':'12/'+day)+' · '+count+' 站':'大阪站名地圖 · 點站名聽發音'
}
periods.innerHTML='<button data-day="all">五日</button>'+trips.map(([day])=>
 `<button data-day="${day}" aria-label="12月${day}日"><small>12月</small>${day}</button>`).join('')
function changeTravel(enabled,day){
 hideSearch()
 closePanel()
 updateTravel(enabled,day)
}
mode.onclick=()=>changeTravel(periods.hidden,travelDay)
periods.onclick=event=>{
 const button=event.target.closest('button')
 if(button)changeTravel(true,button.dataset.day)
}
const headerBottom=()=>get('tripControls').getBoundingClientRect().bottom+12
const fitScale=()=>Math.max(.04,Math.min((view.clientWidth-24)/1780,(view.clientHeight-headerBottom()-60)/1480))
function draw(){
 const w=view.clientWidth,h=view.clientHeight
 tx=Math.min(w*.8-150*scale,Math.max(w*.2-1700*scale,tx))
 ty=Math.min(h*.8-110*scale,Math.max(h*.2-1460*scale,ty))
 map.setAttribute('transform',`translate(${tx} ${ty}) scale(${scale})`)
}
function focusAt(x,y,z,top=0.52){
 scale=z
 tx=view.clientWidth/2-x*z
 ty=view.clientHeight*top-y*z
 draw()
}
function zoom(z,x,y,previousX=x,previousY=y){
 const next=Math.min(5,Math.max(fitScale(),z))
 tx=x-(previousX-tx)*next/scale
 ty=y-(previousY-ty)*next/scale
 scale=next
 draw()
}
const pointers=new Map()
let tap=null
function gesture(){
 const [a,b]=[...pointers.values()]
 if(!b)return [...a,1]
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])||1]
}
view.onpointerdown=e=>{
 if(e.button!==0)return
 hideSearch()
 view.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,[e.clientX,e.clientY])
 tap=pointers.size===1?{id:e.target.closest('[data-id]')?.dataset.id,x:e.clientX,y:e.clientY}:null
}
view.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 const [x,y,d]=gesture()
 pointers.set(e.pointerId,[e.clientX,e.clientY])
 const [nx,ny,nd]=gesture()
 if(tap&&Math.hypot(nx-tap.x,ny-tap.y)>6)tap=null
 zoom(scale*nd/d,nx,ny,x,y)
}
view.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(tap?.id)show(byId.get(tap.id))
 else if(tap)closePanel()
 tap=null
}
view.onpointercancel=e=>{pointers.delete(e.pointerId);tap=null}
view.onwheel=e=>{e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.002),e.clientX,e.clientY)}
view.onkeydown=e=>{
 const id=e.target.dataset.id
 if(id&&['Enter',' '].includes(e.key)){e.preventDefault();show(byId.get(id))}
}
function closePanel(){
 window.speechSynthesis?.cancel()
 selected=null
 panel.replaceChildren()
 get('spot').setAttribute('visibility','hidden')
 get('hint').hidden=false
}
function hideSearch(){results.replaceChildren();input.blur()}
function reset(all){
 closePanel()
 hideSearch()
 input.value=''
 if(all)focusAt(890,785,fitScale(),(view.clientHeight+headerBottom()-60)/(2*view.clientHeight))
 else focusAt(848,708,Math.min(1.45,Math.max(1,view.clientWidth/790)))
}
get('fit').onclick=()=>reset(true)
get('center').onclick=()=>reset(false)
get('plus').onclick=()=>zoom(scale*1.35,view.clientWidth/2,view.clientHeight/2)
get('minus').onclick=()=>zoom(scale/1.35,view.clientWidth/2,view.clientHeight/2)
function positionStation(){
 if(!selected)return
 const y=(headerBottom()+panel.getBoundingClientRect().top)/2
 focusAt(selected.x,selected.y,Math.max(1.25,scale),y/view.clientHeight)
}
const heart='<svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C10 19 2 13.5 2 7.9A5.4 5.4 0 0 1 12 5a5.4 5.4 0 0 1 10 2.9C22 13.5 14 19 12 21Z"/></svg>'
let favorites=new Set()
let filterDay=''
let temporary=false
function readFavorites(){
 try{
  const ids=JSON.parse(shared.getItem(storageKey)||'[]')
  favorites=new Set(Array.isArray(ids)?ids.filter(id=>byId.has(id)):[])
  if(!shared.getItem(seedKey)){
   favorites=new Set([...itinerary.keys(),...favorites])
   shared.setItem(storageKey,JSON.stringify([...favorites]))
   shared.setItem(seedKey,'1')
  }
 }catch{
  if(!temporary)favorites=new Set([...itinerary.keys(),...favorites])
  temporary=true
 }
}
function paintHearts(){
 const count=favorites.size
 get('saved').innerHTML=heart+(count?'<span>'+count+'</span>':'')
 get('saved').setAttribute('aria-label','查看收藏車站，共 '+count+' 站')
 if(!selected)return
 const saved=favorites.has(selected.id)
 const button=get('favorite')
 button.innerHTML=heart
 button.setAttribute('aria-pressed',String(saved))
 button.title=saved?'取消收藏':'收藏車站'
 button.setAttribute('aria-label',button.title)
}
function toggleFavorite(){
 if(!temporary)readFavorites()
 const id=selected.id
 if(favorites.has(id))favorites.delete(id)
 else favorites.add(id)
 try{
  shared.setItem(storageKey,JSON.stringify([...favorites]))
  temporary=false
 }catch{temporary=true}
 paintHearts()
 get('error').textContent=temporary?'瀏覽器無法儲存，收藏僅在本次開啟時有效。':''
}
function openFavorites(){
 hideSearch()
 closePanel()
 get('hint').hidden=true
 const visible=filterDay?trips.find(([d])=>d===filterDay)[1].split(' ').filter(id=>favorites.has(id)):[...favorites].reverse()
 const list=visible.map(id=>{
  const s=byId.get(id)
  const codes=servingLines(s).map(l=>number(l,l.stations.indexOf(id)))
  return `<button class="savedRow" data-saved="${id}"><span>${s.kanji}<small>${tripLabel(id)}</small><small>${s.kana} · ${s.romaji}</small></span><small>${codes.join(' / ')} →</small></button>`
 }).join('')
 panel.innerHTML=`<button id="close" aria-label="關閉">×</button><h2>收藏車站 · ${visible.length}</h2><div class="days">${['',...trips.map(([d])=>d)].map(d=>`<button data-day="${d}" aria-pressed="${filterDay===d}">${d?'12/'+d:'全部'}</button>`).join('')}</div><div class="saveIO"><button id="exportSave">⬇ 匯出存檔</button><button id="importSave">⬆ 匯入存檔</button></div><small id="ioMsg"></small><small>依行程推估 · 含沿途站及景點周邊備選站</small>${list||'<p>點選地圖上的車站，再按站名旁的愛心加入收藏。</p>'}`
 panel.scrollTop=0
 get('close').onclick=closePanel
 get('exportSave').onclick=exportSave
 get('importSave').onclick=importSave
 panel.querySelectorAll('[data-day]').forEach(button=>{
  button.onclick=()=>{filterDay=button.dataset.day;openFavorites()}
 })
 panel.querySelectorAll('[data-saved]').forEach(button=>{
  button.onclick=()=>show(byId.get(button.dataset.saved),true)
 })
}
function saveFavorites(){
 try{shared.setItem(storageKey,JSON.stringify([...favorites]));shared.setItem(seedKey,'1');temporary=false}catch{temporary=true}
}
function exportSave(){
 const n=exportShared(favorites)
 const msg=get('ioMsg');if(msg)msg.textContent='已匯出 '+n+' 站'
}
function importSave(){
 pickSave(r=>{
  if(r.ok){favorites=new Set(r.ids);temporary=false}
  paintHearts()
  openFavorites()
  get('ioMsg').textContent=r.ok?'已匯入 '+r.count+' 站'+(r.skipped?'（略過 '+r.skipped+' 筆無效資料）':''):'匯入失敗：檔案格式不正確'
 },id=>byId.has(id))
}
readFavorites()
paintHearts()
get('saved').onclick=()=>{filterDay=periods.hidden||travelDay==='all'?'':travelDay;openFavorites()}
window.addEventListener('storage',event=>{
 if(event.key!==storageKey&&event.key!==null)return
 readFavorites()
 paintHearts()
 if(panel.querySelector('h2'))openFavorites()
})
function show(s,fromList=false){
 hideSearch()
 closePanel()
 selected=s
 get('hint').hidden=true
 const serving=servingLines(s)
 const tags=serving.map(l=>`<span style="--line:${l.color}">${number(l,l.stations.indexOf(s.id))}　${l.name}</span>`).join('')
 panel.innerHTML=`<button id="close" aria-label="關閉">×</button>
 <button id="favorite"></button><ruby lang="ja">${s.kanji}<rt>${s.kana}</rt></ruby><div>${s.romaji}</div>
 <div class="tripLabel">${tripLabel(s.id)}</div><div class="chips">${tags}</div><div class="row"><small>${serving.length>1?'站內轉乘 · '+serving.length+' 線':'所屬路線'}</small><button id="wordstar" title="加入全站收藏單字"></button><button id="copy">複製站名</button><button id="speak">▶ 發音</button></div><small id="error"></small>`
 get('close').onclick=closePanel
 if(s.id==='KIX'){
  panel.insertAdjacentHTML('beforeend','<div class="airportNote">往大阪市區可搭南海電車到天下茶屋或難波，也可搭 JR 到天王寺。虛線僅示意轉乘方向。</div>')
 }
 if(fromList){
  panel.insertAdjacentHTML('beforeend','<button id="returnList">← 回收藏車站</button>')
  get('returnList').onclick=openFavorites
 }
 paintHearts()
 get('favorite').onclick=toggleFavorite
 // 全站「已收藏單字」：和單字卡共用同一份收藏
 const star=get('wordstar')
 const readWords=()=>{try{const a=JSON.parse(shared.getItem(savedWordsKey)||'[]');return Array.isArray(a)?a:[]}catch{return []}}
 const paintStar=()=>{const on=readWords().some(l=>l[1]===s.kanji);star.textContent=on?'★ 已收藏':'☆ 收藏';star.setAttribute('aria-pressed',on)}
 paintStar()
 star.onclick=()=>{
  let a=readWords()
  a=a.some(l=>l[1]===s.kanji)?a.filter(l=>l[1]!==s.kanji):[...a,['站名・'+s.kanji+'（'+s.romaji+'）',s.kanji,s.kana,servingLines(s).map(l=>number(l,l.stations.indexOf(s.id))).join(' / '),'地鐵站名']]
  shared.setItem(savedWordsKey,JSON.stringify(a));paintStar()
 }
 const copy=get('copy')
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(s.kanji);copy.textContent='已複製'}
  catch{const range=document.createRange();range.selectNodeContents(panel.querySelector('ruby').firstChild);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);copy.textContent='請手動複製'}
 }
 const speak=get('speak'),error=get('error')
 speak.onclick=()=>{
  const synth=window.speechSynthesis
  if(!synth){error.textContent='瀏覽器不支援語音';return}
  synth.cancel()
  const voice=new SpeechSynthesisUtterance(s.kana)
  voice.lang='ja-JP'
  voice.rate=.83
  speak.textContent='播放中'
  voice.onend=()=>speak.textContent='▶ 發音'
  voice.onerror=e=>{
   speak.textContent='▶ 發音'
   if(!['canceled','interrupted'].includes(e.error))error.textContent='請確認裝置已啟用日文語音'
  }
  synth.speak(voice)
 }
 const spot=get('spot')
 spot.setAttribute('visibility','visible')
 spot.setAttribute('transform',`translate(${s.x} ${s.y})`)
 positionStation()
}
function normalize(value){
 return value.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
 .replace(/[齋橋國島滿園櫻長鶴綠邊關夢町區澤動東難]/g,c=>({'齋':'斎','國':'国','滿':'満','園':'園','櫻':'桜','綠':'緑','邊':'辺','關':'関','區':'区','澤':'沢'}[c]||c))
 .normalize('NFD').replace(/[\u0300-\u036f\s・ー\-]/g,'').replace(/駅$|站$/,'').replace(/m([bp])/g,'n$1').replace(/ou|oo/g,'o')
}
const aliases={USJ:'USJ 環球影城 日本環球影城 大阪環球影城 環球城 ユニバ UniversalStudiosJapan',NK01:'南海難波',M06:'勝尾寺 箕面萱野',O14:'西九條',H43:'大阪天滿宮',O07:'大阪城公園',KIX:'KIX 關西機場 関西空港 関空 關空 関西機場 关西机场 KansaiKuko KansaiKukou S47',M20:'難波 Nanba',M27:'我孫子',M30:'中百舌鳥',S17:'Nipponbashi Nihonbashi',M18:'Honmachi',M19:'心斋桥',T25:'谷町九丁目',M23:'天王寺',C14:'九條',T11:'大日',T18:'Tenjinbashisujirokuchome',C10:'Cosmo Square',C09:'夢洲 Yumeshima'}
const index=stations.map(s=>({
 s,keys:[s.id,s.kanji,s.kana,s.romaji,...(aliases[s.id]||'').split(' '),tripLabel(s.id),...servingLines(s).map(l=>number(l,l.stations.indexOf(s.id)))].map(normalize)
}))
function lookup(q){
 const key=normalize(q)
 if(!key)return []
 return index.filter(row=>row.keys.some(k=>k.includes(key))).sort((a,b)=>Number(b.keys.includes(key))-Number(a.keys.includes(key))).map(row=>row.s)
}
function options(list){
 results.innerHTML=list.map(s=>`<button data-station="${s.id}"><span>${s.kanji} <small>${s.kana}</small></span><small>${s.romaji}</small></button>`).join('')||'<div style="padding:14px">查無車站，請試試站號或部分站名</div>'
 results.scrollTop=0
}
function search(){
 closePanel()
 if(input.value.trim())options(lookup(input.value))
 else results.replaceChildren()
}
input.oninput=input.onfocus=search
input.onkeydown=e=>{
 if(e.isComposing)return
 if(e.key==='Enter'){
  const first=lookup(input.value)[0]
  if(first)show(first)
 }
 if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('button')?.focus()}
}
get('legend').onclick=()=>{
 if(results.querySelector('[data-route]'))return hideSearch()
 closePanel()
 input.value=''
 results.innerHTML='<button data-station="USJ"><span>🌐 日本環球影城</span><small>JR-P16 ›</small></button><button data-station="KIX"><span>✈ 關西機場</span><small>南海 / JR ›</small></button>'+routes.map(l=>`<button data-route="${l.id}"><span style="border-left:10px solid ${l.color};padding-left:10px">${l.id}　${l.name}</span><small>${l.stations.length} 站 ›</small></button>`).join('')
 results.scrollTop=0
}
results.onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 if(button.dataset.route)options(routes.find(l=>l.id===button.dataset.route).stations.map(id=>byId.get(id)))
 else show(byId.get(button.dataset.station))
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hideSearch();closePanel()}})
window.addEventListener('resize',()=>{if(selected)positionStation();else draw()})
reset(false)
}
