// ترجمة معاني القرآن: تُجلب الترجمة كاملة مرة واحدة لكل لغة وتُحفظ للعمل دون اتصال.
// المصدر: مشروع quran-api (fawazahmed0) الذي يجمع ترجمات منشورة معتمدة.
import { langByCode } from './i18n.js'
import { ayahOf, Q } from './quran.js'

const CDN = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions'
const RAW = 'https://raw.githubusercontent.com/fawazahmed0/quran-api/1/editions'
const mem = {}            // code -> Array مفهرس بترتيب المصحف
const pending = {}

async function fetchEdition(ed) {
  const cache = await caches.open('rattil-trans').catch(() => null)
  const key = `${RAW}/${ed}.min.json`
  const hit = await cache?.match(key)
  if (hit) return hit.json()
  let err
  for (const base of [CDN, RAW]) {
    try {
      const r = await fetch(`${base}/${ed}.min.json`)
      if (!r.ok) throw new Error(r.status)
      cache?.put(key, r.clone()).catch(() => {})
      return r.json()
    } catch (e) { err = e }
  }
  throw err
}
/** يحمّل لغة كاملة (مرة واحدة) ويفهرسها بترتيب المصحف العالمي */
export async function loadLang(code) {
  if (mem[code]) return mem[code]
  const l = langByCode[code]; if (!l) throw new Error('lang')
  pending[code] ??= (async () => {
    const data = await fetchEdition(l.ed)
    const arr = new Array(Q.ayahs)
    for (const v of data.quran) { const i = idx(v.chapter, v.verse); if (i >= 0) arr[i] = v.text }
    mem[code] = arr; return arr
  })()
  try { return await pending[code] } finally { delete pending[code] }
}
let starts
function idx(ch, vs) {
  starts ??= Q.sFirst
  return ch >= 1 && ch <= 114 ? starts[ch - 1] + vs - 1 : -1
}
export const isLoaded = (code) => !!mem[code]
export async function translate(code, i) {
  const arr = await loadLang(code)
  return arr[i] ?? ''
}
