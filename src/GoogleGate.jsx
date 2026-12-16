import { connect, disconnect } from './save.js'
import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'
import { getAuth, GoogleAuthProvider, onIdTokenChanged, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js'

const firebaseConfig = {
  apiKey: "AIzaSyBi1ox-UooxYHk33pMoUA7N1y43t9uz_L0",
  authDomain: "yozupanel.firebaseapp.com",
  projectId: "yozupanel",
  storageBucket: "yozupanel.firebasestorage.app",
  messagingSenderId: "849312368858",
  appId: "1:849312368858:web:1f22e7571c3aff52fb3de3"
};
const auth = getAuth(initializeApp(firebaseConfig, 'osaka'))
const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })
const allowed = new Set(['yocool0911@gmail.com', 'yozuwork@gmail.com'])

function Gate({ load }) {
  const [Page, setPage] = useState(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(true)
  useEffect(() => {
    let revision = 0
    const stop = onIdTokenChanged(auth, async user => {
      const current = ++revision
      setPage(null)
      setBusy(true)
      try {
        if (!user) { disconnect(); return }
        const token = await user.getIdTokenResult()
        if (current !== revision) return
        if (token.signInProvider !== 'google.com' || token.claims.email_verified !== true ||
            !allowed.has(String(token.claims.email).toLowerCase())) {
          setMessage('這個帳號沒有使用權限，請換一個 Google 帳號。')
          await signOut(auth)
          return
        }
        await connect(auth.app)
        if (current !== revision) return
        const module = await load()
        if (current === revision) setPage(() => module.default)
      } catch {
        if (current === revision) setMessage('無法載入，請檢查網路後重新整理。')
      } finally {
        if (current === revision) setBusy(false)
      }
    })
    return () => { revision++; stop(); disconnect() }
  }, [load])

  async function login() {
    setBusy(true)
    setMessage('')
    try {
      await signInWithPopup(auth, provider)
    } catch (error) {
      setBusy(false)
      setMessage(error.code === 'auth/popup-blocked' ? '請允許彈出視窗後再試。' :
        error.code === 'auth/popup-closed-by-user' ? '已取消登入。' : '登入失敗，請重試。' + error.code)
    }
  }

  if (Page) return <>
    <Page />
    <button type="button" style={{position:'fixed', bottom:'calc(74px + env(safe-area-inset-bottom))', right:10, zIndex:1000, border:'1px solid #ddd', borderRadius:20, background:'white', color:'#555', padding:'7px 12px'}}
      onClick={async () => { await signOut(auth); location.reload() }}>登出</button>
  </>
  return <main style={{position:'fixed', inset:0, display:'grid', placeItems:'center', background:'#fff8f7', color:'#392934', textAlign:'center', fontFamily:'system-ui'}}>
    <section>
      <small style={{letterSpacing:4}}>OSAKA · 2026</small>
      <h1>{document.title}</h1>
      <button disabled={busy} onClick={login} style={{background:'#392934', color:'white', border:0, borderRadius:24, padding:'14px 32px', fontSize:16}}>
        {busy ? '確認登入中…' : '使用 Google 帳號登入'}
      </button>
      <p role="status">{message || '僅限受邀帳號使用'}</p>
    </section>
  </main>
}

export function start(load) {
  createRoot(document.getElementById('root')).render(<Gate load={load} />)
}
