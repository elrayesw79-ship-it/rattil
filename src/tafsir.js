import { ayahOf, bare, imlai, ayahStart } from './quran.js'
export const BOOKS = {
  muyassar: { n: 'التفسير الميسر', local: 1 }, gharib: { n: 'معاني الكلمات', local: 1 }, irab: { n: 'الإعراب الميسر', local: 1 },
  saadi: { n: 'تفسير السعدي', slug: 'ar-tafseer-al-saddi' }, mukhtasar: { n: 'المختصر في التفسير', slug: 'ar-tafsir-al-mukhtasar' },
  jalalayn: { n: 'تفسير الجلالين', slug: 'ar-tafsir-al-jalalayn' }, kathir: { n: 'تفسير ابن كثير', slug: 'ar-tafsir-ibn-kathir' },
  tabari: { n: 'تفسير الطبري', slug: 'ar-tafsir-al-tabari' }, qurtubi: { n: 'تفسير القرطبي', slug: 'ar-tafseer-al-qurtubi' },
  baghawi: { n: 'تفسير البغوي', slug: 'ar-tafsir-al-baghawi' }, wasit: { n: 'التفسير الوسيط', slug: 'ar-tafsir-al-wasit' },
}
const mem = {}
export async function read(book, i) {
  const { s, a } = ayahOf(i), b = BOOKS[book]
  if (b.local) { mem[book + s] ??= await (await fetch(`./data/${book}/${s}.json`)).json(); return mem[book + s][a - 1] }
  const path = `spa5k/tafsir_api${'%'}main/tafsir/${b.slug}/${s}/${a}.json`
  const urls = [`https://raw.githubusercontent.com/${path.replace('%', '/')}`, `https://cdn.jsdelivr.net/gh/${path.replace('%', '@')}`]
  const cache = await caches.open('rattil-tafsir').catch(() => null), hit = await cache?.match(urls[0])
  if (hit) return (await hit.json()).text
  let err
  for (const u of urls) try {
    const r = await fetch(u); if (r.status === 404) return ''
    if (!r.ok) throw new Error(r.status); cache?.put(urls[0], r.clone()).catch(() => {}); return (await r.json()).text
  } catch (e) { err = e }
  throw err
}
/** معنى الكلمة الملموسة من كتاب الغريب، إن ورد لها شرح */
export async function meaning(pos, i) {
  const t = await read('gharib', i); if (!t) return null
  const w = pos - ayahStart(i), me = bare(imlai(pos) ?? ''); let best = null
  for (const part of t.split('\n\n')) {
    const m = part.match(/^﴿(.+?)﴾\s*:?\s*([\s\S]*)$/); if (!m) continue
    const sk = (x) => bare(x).replace(/[اوي]/g, ''), ws = m[1].split(/\s+/).map(sk)
    if (ws.includes(sk(me)) && (!best || ws.length < best.len)) best = { len: ws.length, k: m[1], v: m[2], w }
  }
  return best
}
