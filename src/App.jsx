import { useEffect, useRef } from 'react'
import { initMetro } from './metro.js'

export default function App() {
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    initMetro()
  }, [])

  return (
    <>
      <svg id="view" aria-label="大阪地鐵九線示意圖"><g id="map"></g></svg>
      <header>
        <div className="row">
          <div className="box row" id="find">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="10" cy="10" r="7" /><path d="M15 15L22 22" /></svg>
            <input id="query" type="search" placeholder="站名、假名、拼音或站號" aria-label="搜尋車站" autoComplete="off" />
          </div>
          <button id="legend">路線</button>
        </div>
        <div className="box" id="results"></div>
        <div id="tripControls">
          <button id="mode" aria-pressed="false" aria-controls="periods">旅行模式</button>
          <div id="periods" hidden role="group" aria-label="旅行日期"></div>
        </div>
      </header>
      <div id="hint">大阪站名地圖 · 點站名聽發音</div>
      <aside className="box" aria-live="polite"></aside>
      <nav>
        <button id="usj" title="日本環球影城" aria-label="前往環球城站"></button>
        <button id="airport" aria-label="前往關西機場站" title="關西機場"></button>
        <button id="saved" aria-label="查看收藏車站" title="收藏車站"></button>
        <button id="plus" aria-label="放大">＋</button>
        <button id="minus" aria-label="縮小">−</button>
        <button id="fit" aria-label="全圖" title="全圖">⛶</button>
        <button id="center" aria-label="回到市中心" title="市中心">◎</button>
      </nav>
      <input id="importFile" type="file" accept="application/json,.json" hidden />
    </>
  )
}
