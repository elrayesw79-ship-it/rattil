// نص المصحف: كل شيء مقطع من مصفوفة كلمات واحدة، والمواضع أرقام تبدأ من صفر.
let D, marksAt, foldKeys
export const Q = {}
export async function loadQuran() {
  D = await (await fetch('./data/quran.json')).json()
  marksAt = new Map()
  for (const [pos, k] of D.m) (marksAt.get(pos) ?? marksAt.set(pos, []).get(pos)).push(D.mt[k])
  Q.W = D.w; Q.S = D.s; Q.n = D.w.length
  let i = 0; Q.sFirst = D.s.map((s) => { const f = i; i += s[3]; return f })
  Q.ayahs = i
  Q.quarters = [0]                       // بدايات الأرباع: أول المصحف، علامات ۞، وأول كل جزء
  const q = new Set([0, ...D.j]); for (const [pos, k] of D.m) if (D.mt[k][0] === 'division') q.add(pos)
  Q.quarters = [...q].sort((a, b) => a - b)
}
const last = (arr, x) => { let lo = 0, hi = arr.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; arr[m] <= x ? (lo = m) : (hi = m - 1) } return lo }
export const num = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])
export const surahName = (s) => D.s[s - 1][0].replace(/[\u064b-\u0652]/g, '')
export const ayahIndex = (s, a) => Q.sFirst[s - 1] + a - 1
export const ayahOf = (i) => { const s = last(Q.sFirst, i); return { s: s + 1, a: i - Q.sFirst[s] + 1 } }
export const ayahStart = (i) => D.a[i]
export const ayahEnd = (i) => (i + 1 < D.a.length ? D.a[i + 1] : Q.n)      // حصري
export const ayahAtPos = (pos) => last(D.a, pos)
export const pageAtPos = (pos) => last(D.p, pos) + 1
export const juzAtPos = (pos) => last(D.j, pos) + 1
export const pageOfAyah = (i) => pageAtPos(D.a[i])
export const pageStart = (p) => D.p[p - 1]
export const pageEnd = (p) => (p < 604 ? D.p[p] : Q.n)
export const juzStart = (j) => D.j[j - 1]
export const surahPage = (s) => pageOfAyah(ayahIndex(s, 1))
export const wordInAyah = (pos) => pos - D.a[ayahAtPos(pos)] + 1
export const imlai = (pos) => D.im[pos]
export function word(pos) {
  let t = D.w[pos]
  for (const [, side, sign] of marksAt.get(pos) ?? []) t = side === 'before' ? sign + '\u00a0' + t : t + sign
  return t
}
export const hasWaqf = (pos) => (marksAt.get(pos) ?? []).some((m) => m[0] === 'waqf' && m[2] !== 'ۙ' && m[2] !== 'ۜ')
export const isAyahEnd = (pos) => pos + 1 === Q.n || D.a[ayahAtPos(pos) + 1] === pos + 1
export const marker = (a) => '\u06dd' + num(a)
export const ayahText = (i, withMark = false) => {
  const out = []; for (let p = D.a[i]; p < ayahEnd(i); p++) out.push(word(p))
  return out.join(' ') + (withMark ? '\u00a0' + marker(ayahOf(i).a) : '')
}
export function pageLines(p) {
  const s = pageStart(p), e = pageEnd(p), rows = []
  let li = last(D.l, s)
  while (li < D.l.length && D.l[li] < e) {
    const from = D.l[li], to = Math.min(e, D.l[li + 1] ?? Q.n)
    const ai = ayahAtPos(from)
    if (D.a[ai] === from && ayahOf(ai).a === 1) {
      const n = ayahOf(ai).s
      rows.push({ t: 'surah', s: n }); if (D.s[n - 1][2] && n !== 1) rows.push({ t: 'basmala' })
    }
    rows.push({ t: 'line', from, to }); li++
  }
  return rows
}
// ---- البحث -----
const DROP = /[\p{Mn}\p{Me}\p{Lm}\p{Sk}\p{So}\p{Cf}]/gu
export const fold = (t) => t.normalize('NFKC').replace(DROP, '')
  .replace(/[ٱأإآ]/g, 'ا').replace(/[ىئ]/g, 'ي').replace(/ؤ/g, 'و').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim()
export const bare = (t) => fold(t).replace(/[^\u0621-\u064a ]/g, '')
export function search(query, limit = 200) {
  const q = bare(query)
  if (q.length < 2) return { total: 0, hits: [] }
  if (!foldKeys) {
    foldKeys = []
    for (let i = 0; i < Q.ayahs; i++) { const w = []; for (let p = D.a[i]; p < ayahEnd(i); p++) w.push(bare(D.im[p] ?? D.w[p])); foldKeys.push(' ' + w.join(' ') + ' ') }
  }
  const hits = []; let total = 0
  for (let i = 0; i < Q.ayahs; i++) {
    const at = foldKeys[i].indexOf(q)
    if (at < 0) continue
    total++
    if (hits.length >= limit) continue
    const w0 = foldKeys[i].slice(0, at + 1).split(' ').length - 2
    hits.push({ i, from: D.a[i] + Math.max(0, w0), to: D.a[i] + Math.max(0, w0) + q.split(' ').length })
  }
  return { total, hits }
}
// ---- ترقيم كلمات محرك التعرّف (Tanzil): يختلف في موضع واحد «لوما» (الحجر ٧) يعدّها كلمتين
export const fromEngine = ({ surah, ayah, word }) => {
  if (surah === 15 && ayah === 7) word = word <= 2 ? 1 : word - 1
  const i = ayahIndex(surah, ayah)
  return Math.min(D.a[i] + Math.max(1, word) - 1, ayahEnd(i) - 1)
}
