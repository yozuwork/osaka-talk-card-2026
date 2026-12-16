// 共用存檔：收藏車站存在 shared，匯出成 JSON / 從 JSON 匯入
export const storageKey = 'osaka.metro.favorites.v1'
export const phrasesKey = 'osaka.pocket.phrases.v1'
export const seenKey = 'osaka.pocket.seen.v1'
export const savedWordsKey = 'osaka.pocket.savedWords.v1'
export const notesKey = 'osaka.pocket.notes.v1'
export const studyKey = 'osaka.pocket.study.v1'
export const seedKey = 'osaka.metro.trip.dec2026'

export function readSaved() {
  try {
    const ids = JSON.parse(shared.getItem(storageKey) || '[]')
    return Array.isArray(ids) ? ids : []
  } catch { return [] }
}

function readJSON(key) {
  try { return JSON.parse(shared.getItem(key) || 'null') || undefined } catch { return undefined }
}

function readPhrases() {
  try { return JSON.parse(shared.getItem(phrasesKey) || 'null') || undefined } catch { return undefined }
}

export function exportSave(favorites = readSaved()) {
  const list = [...favorites]
  const data = { app: 'osaka-talk-card-2026', version: 1, exportedAt: new Date().toISOString(), favorites: list, phrases: readPhrases(), seen: readJSON(seenKey), savedWords: readJSON(savedWordsKey), notes: readJSON(notesKey), study: readJSON(studyKey) }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'osaka-trip-save-' + new Date().toISOString().slice(0, 10) + '.json'
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  return list.length
}

// 開檔案選擇器，讀檔後寫入 shared；isValid 用來過濾站號
export function pickSave(done, isValid = () => true) {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'application/json,.json'
  input.onchange = async () => {
    const file = input.files[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      const ids = Array.isArray(data) ? data : data.favorites
      if (!Array.isArray(ids)) throw new Error('format')
      const valid = ids.filter(id => typeof id === 'string' && isValid(id))
      shared.setItem(storageKey, JSON.stringify(valid))
      shared.setItem(seedKey, '1')
      const phrases = data && typeof data.phrases === 'object' && !Array.isArray(data.phrases) ? data.phrases : null
      if (phrases) shared.setItem(phrasesKey, JSON.stringify(phrases))
      if (data && data.study && typeof data.study === 'object') shared.setItem(studyKey, JSON.stringify(data.study))
      if (data && Array.isArray(data.notes)) shared.setItem(notesKey, JSON.stringify(data.notes))
      if (data && Array.isArray(data.savedWords)) shared.setItem(savedWordsKey, JSON.stringify(data.savedWords))
      if (phrases && data.seen && typeof data.seen === 'object') shared.setItem(seenKey, JSON.stringify(data.seen))
      done({ ok: true, phrases: !!phrases, count: valid.length, skipped: ids.length - valid.length, ids: valid })
    } catch {
      done({ ok: false })
    }
  }
  input.click()
}

import { getDatabase, ref, child, onValue, runTransaction } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js'

const fields = new Map([
  [storageKey,'favorites'], [seedKey,'seed'], [phrasesKey,'phrases'],
  [seenKey,'seen'], [savedWordsKey,'words'], [notesKey,'notes'],
  [studyKey,'study'], ['osaka.pocket.studyDir','direction']
])
let root, stop, cache = {}, pending = 0, failed = false
let queue = Promise.resolve()
function notice(text) {
  let el = document.getElementById('cloud-status')
  if (!el) {
    el = document.createElement('button')
    el.id = 'cloud-status'
    el.style.cssText = 'position:fixed;top:env(safe-area-inset-top,0);left:50%;transform:translateX(-50%);background:#442938;color:white;padding:9px 14px;border:0;border-radius:12px;z-index:2147483647;font-size:13px'
    el.onclick = () => { if (!pending) location.reload() }
    document.body.append(el)
  }
  el.textContent = text
}
export function disconnect() {
  stop?.()
  stop = null
  root = null
  cache = {}
  document.getElementById('cloud-status')?.remove()
}
export function connect(app) {
  disconnect()
  failed = false
  stale.clear()
  root = ref(getDatabase(app,'https://yozupanel-default-rtdb.asia-southeast1.firebasedatabase.app'),'osakaTalk2026')
  return new Promise((resolve,reject) => {
    let first = true
    stop = onValue(root, snapshot => {
      const data = snapshot.val() || {}
      if (first) {
        first = false
        cache = {...data}
        // Only offer local migration for an empty database. Keep the originals.
        try {
          const local = [...fields.keys()].filter(k => window.localStorage.getItem(k) !== null)
          if (!snapshot.exists() && local.length && confirm('將此裝置的既有大阪存檔分享給兩個帳號？取消會保留本機存檔並從空白雲端開始。')) {
            for (const k of local) shared.setItem(k,window.localStorage.getItem(k))
          }
        } catch { notice('本機匯入未完成，請檢查存檔') }
        resolve()
        return
      }
      if (failed) return
      for (const [key,name] of fields) {
        if (cache[name] === data[name] || busy.has(name)) continue
        if (name !== 'favorites') stale.add(name)
        cache[name] = data[name]
        window.dispatchEvent(new StorageEvent('storage',{key,newValue:data[name] ?? null}))
        notice('共用資料已更新，點此重新載入')
      }
    }, error => {
      failed = true
      reject(error)
      notice('無法讀取共用資料，請重新登入')
    })
  })
}
const busy = new Map(), stale = new Set()
window.addEventListener('beforeunload', e => {
  if (pending) { e.preventDefault(); e.returnValue = true }
})
export const shared = {
  getItem(key) { return cache[fields.get(key)] ?? null },
  setItem(key,value) {
    const name = fields.get(key)
    if (!root || !name || failed) throw Error('共用存檔尚未就緒')
    if (stale.has(name)) { alert('共用資料已變動，這次修改未儲存。請重新載入再修改。'); return }
    const target = root
    const old = cache[name] ?? null
    if (old === value) return
    cache[name] = value
    pending++
    busy.set(name,(busy.get(name)||0)+1)
    queue = queue.then(async () => {
      if (failed || target !== root) return
      const result = await runTransaction(child(target,name),
        current => current === old ? value : undefined, {applyLocally:false})
      if (!result.committed) throw Error('conflict')
    }).catch(error => {
      failed = true
      notice(error.message === 'conflict' ? '有其他人同時修改，本次未儲存。點此重新載入' : '同步失敗，請備份後點此重試')
    }).finally(() => {
      pending--
      if (busy.get(name) === 1) busy.delete(name)
      else busy.set(name,busy.get(name)-1)
    })
  }
}
