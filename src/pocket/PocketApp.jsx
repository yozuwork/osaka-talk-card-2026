import { useEffect, useRef } from 'react'
import { initPocket } from './pocket.js'
import './pocket.css'

export default function PocketApp() {
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    initPocket()
  }, [])

  return (
    <>
      <main></main>
      <iframe id="metro" hidden title="大阪站名地圖"
        style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0 }} />
    </>
  )
}
