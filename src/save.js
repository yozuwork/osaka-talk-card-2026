// 共用存檔：收藏車站存在 localStorage，匯出成 JSON / 從 JSON 匯入
export const storageKey = 'osaka.metro.favorites.v1'
export const seedKey = 'osaka.metro.trip.dec2026'

export function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(ids) ? ids : []
  } catch { return [] }
}

export function exportSave(favorites = readSaved()) {
  const list = [...favorites]
  const data = { app: 'osaka-talk-card-2026', version: 1, exportedAt: new Date().toISOString(), favorites: list }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'osaka-trip-save-' + new Date().toISOString().slice(0, 10) + '.json'
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  return list.length
}

// 開檔案選擇器，讀檔後寫入 localStorage；isValid 用來過濾站號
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
      localStorage.setItem(storageKey, JSON.stringify(valid))
      localStorage.setItem(seedKey, '1')
      done({ ok: true, count: valid.length, skipped: ids.length - valid.length, ids: valid })
    } catch {
      done({ ok: false })
    }
  }
  input.click()
}
