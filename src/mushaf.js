// عرض صفحات المصحف: ٦٠٤ حاويات خفيفة، ولا تُرسم إلا الصفحة الحالية وجاراتها.
import { S, save } from './store.js'
import { Q, pageLines, word, marker, isAyahEnd, ayahAtPos, ayahOf, ayahStart, ayahEnd, ayahIndex, pageAtPos, pageOfAyah, pageStart, pageEnd, surahName, juzAtPos, num } from './quran.js'
import { el, $ } from './ui.js'

const LINE_EM = 16.2         // عرض السطر المرجعي بوحدة em لخط حفص (مقاس على أسطر المصحف كلها)
let root, scr, pages = [], per = 1, W = 0, onpage = () => {}, ontap = () => {}
export const view = { page: 1, sel: -1, cur: -1, play: -1, playWord: -1, err: new Map(), hide: null }
const BASMALA = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ'
const frame = `<svg viewBox="0 0 600 64" preserveAspectRatio="none" aria-hidden="true"><path class="f1" d="M22 2H578L598 32 578 62H22L2 32z"/><path class="f2" d="M30 8H570L586 32 570 56H30L14 32z"/></svg><i class="ros r"></i><i class="ros l"></i>`
const head = (s) => `<div class="surah">${frame}<b>سُورَةُ ${Q.S[s - 1][0]}</b></div>`
const span = (p) => `<span class="w" data-i="${p}">${word(p)}</span>` + (isAyahEnd(p) ? `<span class="e" data-i="${p}">${marker(ayahOf(ayahAtPos(p)).a)}</span>` : '')

function build(p) {
  const s = pageStart(p), { s: su } = ayahOf(ayahAtPos(s)), flow = S.view === 'flow'
  let h = `<div class="ph"><span>سورة ${surahName(su)}</span><span>الجزء ${num(juzAtPos(s))}</span></div><div class="${flow ? 'flow' : 'lines' + (p < 3 ? ' open' : '')}">`
  if (flow) {
    let par = ''
    for (const r of pageLines(p)) {
      if (r.t === 'line') for (let i = r.from; i < r.to; i++) par += span(i) + ' '
      else { if (par) h += `<p>${par}</p>`; par = ''; h += r.t === 'surah' ? head(r.s) : `<div class="bas">${BASMALA}</div>` }
    }
    h += `<p>${par}</p>`
  } else for (const r of pageLines(p)) {
    if (r.t === 'line') { let t = ''; for (let i = r.from; i < r.to; i++) t += span(i); h += `<div class="ln"${isAyahEnd(r.to - 1) && (r.to === pageEnd(p) || ayahOf(ayahAtPos(r.to)).a === 1) ? ' data-last' : ''}>${t}</div>` }
    else h += r.t === 'surah' ? head(r.s) : `<div class="bas">${BASMALA}</div>`
  }
  return h + `</div><div class="pf">${num(p)}</div>`
}
function fit(n) {
  if (S.view === 'flow') { n.style.setProperty('--fs', S.fontSize + 'px'); return }
  const box = $('.lines', n), w = box.clientWidth, h = n.clientHeight
  const f = Math.min(w / LINE_EM, Math.max(w / LINE_EM * 0.72, (h - 74) / 15 / 1.72))
  n.style.setProperty('--fs', f + 'px')
  const inner = Math.min(w, f * LINE_EM); box.style.setProperty('--lw', inner + 'px')
  const lines = [...box.querySelectorAll('.ln')]
  lines.forEach((l) => (l.style.fontSize = ''))
  const need = lines.map((l) => { let t = 0; for (const c of l.children) t += c.getBoundingClientRect().width; return t + (l.children.length - 1) * f * 0.13 })
  lines.forEach((l, k) => { if (need[k] > inner) l.style.fontSize = (f * inner) / need[k] + 'px'; l.classList.toggle('short', need[k] < inner * ('last' in l.dataset ? 0.74 : 0.6)) })
}
function mount(p) {
  const n = pages[p - 1]; if (!n || n.dataset.on) return
  n.innerHTML = build(p); n.dataset.on = 1; fit(n); paint(n)
}
function around(p) {
  for (let i = p - per - 1; i <= p + per * 2; i++) if (i > 0 && i < 605) mount(i)
  for (const n of root.querySelectorAll('.page[data-on]')) { const d = n.dataset.p - p; if (d < -6 || d > 6) { n.innerHTML = ''; delete n.dataset.on } }
}
export function paint(scope) {
  const { sel, cur, play, playWord, err, hide } = view
  for (const n of scope ? [scope] : root.querySelectorAll('.page[data-on]')) for (const x of n.querySelectorAll('.w,.e')) {
    const i = +x.dataset.i, ay = ayahAtPos(i), isW = x.className[0] === 'w'
    let c = isW ? 'w' : 'e'
    if (ay === sel || ay === play) c += ' sel'
    if (isW) {
      if (i === cur || i === playWord) c += ' cur'
      if (err.has(i)) c += ' err'
      if (hide && i >= hide.from && i < hide.to && i > hide.seen && !err.has(i)) c += ' hid'
    } else { const b = marked.get(ay); if (b) c += ' bm b' + b }
    if (x.className !== c) x.className = c
  }
}
export const marked = new Map()
export function refreshMarks() { marked.clear(); S.bookmarks.forEach((b) => marked.set(b.i, b.c)); for (const k in S.notes) if (!marked.has(+k)) marked.set(+k, 'n'); root && paint() }

export function initMushaf(host, h) {
  onpage = h.onpage; ontap = h.ontap; root = host
  scr = el('<div class="scroller" tabindex="0" aria-label="صفحات المصحف"></div>')
  for (let p = 1; p <= 604; p++) { const n = document.createElement('section'); n.className = 'page'; n.dataset.p = p; n.setAttribute('aria-label', 'صفحة ' + p); scr.append(n); pages.push(n) }
  host.append(scr)
  let t
  scr.addEventListener('scroll', () => {
    const p = Math.min(604, Math.max(1, Math.round(-scr.scrollLeft / (W / per)) + 1))
    if (p !== view.page) { view.page = p; around(p); onpage(p) }
    clearTimeout(t); t = setTimeout(() => { if (S.page !== view.page) save({ page: view.page }) }, 200)
  }, { passive: true })
  scr.addEventListener('click', (e) => { const w = e.target.closest('.w,.e'); ontap(w ? +w.dataset.i : -1) })
  scr.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') goPage(view.page + per); if (e.key === 'ArrowRight') goPage(view.page - per) })
  new ResizeObserver(() => scr.clientWidth !== W || scr.clientHeight !== scr._h ? relayout() : 0).observe(scr)
  view.page = S.page; refreshMarks(); relayout()
}
export function relayout() {
  const p = view.page
  W = scr.clientWidth; scr._h = scr.clientHeight
  per = W > 900 && W > scr.clientHeight * 1.15 ? 2 : 1
  scr.style.setProperty('--pw', W / per + 'px'); scr.dataset.per = per
  pages.forEach((n) => { if (n.dataset.on) { n.innerHTML = ''; delete n.dataset.on } })
  goPage(p, true)
}
export function goPage(p, instant = true) {
  p = Math.min(604, Math.max(1, p)); if (per === 2) p = p % 2 ? p : p - 1
  const jump = instant || Math.abs(p - view.page) > 3 || matchMedia('(prefers-reduced-motion:reduce)').matches
  if (jump) { view.page = p; around(p); onpage(p) } else mount(p)
  scr.scrollTo({ left: -((p - 1) * W) / per, behavior: jump ? 'instant' : 'smooth' })
  if (jump) save({ page: p })
}
export function show(pos, smooth = false) {
  const p = pageAtPos(pos)
  if (p < view.page || p >= view.page + per) goPage(p, !smooth)
  const w = pages[p - 1].querySelector(`[data-i="${pos}"]`)
  if (w) { const n = pages[p - 1], r = w.getBoundingClientRect(), b = n.getBoundingClientRect(); if (r.top < b.top + 60 || r.bottom > b.bottom - 150) n.scrollBy({ top: r.top - b.top - b.height / 3, behavior: 'smooth' }) }
}
export const goAyah = (i) => { view.sel = i; show(ayahStart(i)); paint() }
export const firstAyahOnPage = (p = view.page) => { let i = ayahAtPos(pageStart(p)); if (ayahStart(i) < pageStart(p) && ayahEnd(i) < pageEnd(p)) i++; return i }
export { pageOfAyah, ayahIndex }
