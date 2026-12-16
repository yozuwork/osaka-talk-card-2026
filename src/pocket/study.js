import { shared as cloudSave } from '../save.js'
// 收藏單字學習：FSRS 間隔重複（沿用 YozuMemoryCard 的 ts-fsrs 排程方式）
import { createEmptyCard, fsrs, generatorParameters, Rating, State } from 'ts-fsrs'
import { studyKey } from '../save.js'

const scheduler = fsrs(generatorParameters({ request_retention: 0.9, enable_fuzz: true, enable_short_term: true }))
export const NEW_PER_DAY = 20
export const grades = [
  { rating: Rating.Again, label: '重來', cls: 'again' },
  { rating: Rating.Hard, label: '困難', cls: 'hard' },
  { rating: Rating.Good, label: '普通', cls: 'good' },
  { rating: Rating.Easy, label: '簡單', cls: 'easy' },
]

// 存檔格式：{ cards: { [日文]: 排程 }, days: { 'YYYY-MM-DD': { newDone, reviews } } }
export function loadStudy() {
  try {
    const d = JSON.parse(cloudSave.getItem(studyKey) || '{}') || {}
    return { cards: d.cards || {}, days: d.days || {} }
  } catch { return { cards: {}, days: {} } }
}
function saveStudy(d) { cloudSave.setItem(studyKey, JSON.stringify(d)) }

const toCard = s => ({ ...s, due: new Date(s.due), last_review: s.last_review ? new Date(s.last_review) : undefined })
const fromCard = c => ({ ...c, due: c.due.getTime(), last_review: c.last_review ? c.last_review.getTime() : undefined })
export const today = (now = Date.now()) => {
  const d = new Date(now - 4 * 3600e3) // 一天從凌晨 4 點開始
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}
const dayStats = (d, now) => (d.days[today(now)] ||= { newDone: 0, reviews: 0, again: 0 })

export function stateOf(d, ja) { return d.cards[ja] ? d.cards[ja].state : State.New }

// 今日佇列：到期的學習中／複習卡（最早到期先）＋ 今日額度內的新卡
export function buildQueue(words, extraNew = 0, now = Date.now()) {
  const d = loadStudy()
  const stats = d.days[today(now)] || { newDone: 0 }
  const due = [], fresh = []
  for (const w of words) {
    const s = d.cards[w[1]]
    if (!s) fresh.push(w)
    else if (s.due <= now) due.push([w, s.due])
  }
  due.sort((a, b) => a[1] - b[1])
  const room = Math.max(0, NEW_PER_DAY + extraNew - stats.newDone)
  return [...due.map(x => x[0]), ...fresh.slice(0, room)]
}

export function counts(words, now = Date.now()) {
  const d = loadStudy()
  let fresh = 0, learning = 0, review = 0, later = 0
  for (const w of words) {
    const s = d.cards[w[1]]
    if (!s) fresh++
    else if (s.due > now) later++
    else if (s.state === State.Review) review++
    else learning++
  }
  const stats = d.days[today(now)] || { newDone: 0, reviews: 0 }
  return { fresh, learning, review, later, newLeft: Math.min(fresh, Math.max(0, NEW_PER_DAY - stats.newDone)), reviewsToday: stats.reviews || 0 }
}

export function preview(ja, now = Date.now()) {
  const s = loadStudy().cards[ja]
  const card = s ? toCard(s) : createEmptyCard(new Date(now))
  const p = scheduler.repeat(card, new Date(now))
  return Object.fromEntries(grades.map(g => [g.rating, p[g.rating].card.due.getTime() - now]))
}

// 評分並回傳可用來「復原」的快照
export function rate(ja, rating, now = Date.now()) {
  const d = loadStudy()
  const before = d.cards[ja] ? { ...d.cards[ja] } : null
  const card = before ? toCard(before) : createEmptyCard(new Date(now))
  const next = scheduler.next(card, new Date(now), rating).card
  d.cards[ja] = fromCard(next)
  const st = dayStats(d, now)
  if (!before) st.newDone++
  st.reviews++
  if (rating === Rating.Again) st.again = (st.again || 0) + 1
  saveStudy(d)
  return { ja, before, wasNew: !before, again: rating === Rating.Again, day: today(now) }
}

export function undo(snap) {
  if (!snap) return
  const d = loadStudy()
  if (snap.before) d.cards[snap.ja] = snap.before
  else delete d.cards[snap.ja]
  const st = d.days[snap.day]
  if (st) {
    st.reviews = Math.max(0, st.reviews - 1)
    if (snap.wasNew) st.newDone = Math.max(0, st.newDone - 1)
    if (snap.again) st.again = Math.max(0, (st.again || 0) - 1)
  }
  saveStudy(d)
}

export function formatInterval(ms) {
  const m = Math.max(1, Math.round(ms / 60000))
  if (m < 60) return m + ' 分'
  const h = Math.round(m / 60)
  if (h < 24) return h + ' 小時'
  const day = Math.round(h / 24)
  if (day < 30) return day + ' 天'
  const mon = Math.round(day / 30)
  return mon < 12 ? mon + ' 個月' : (Math.round(day / 36.5) / 10) + ' 年'
}
