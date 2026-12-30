import { trTree, t, TR } from './strings.js'
export const $ = (s, r = document) => r.querySelector(s)
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild }
const P = {
  book: '<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>',
  list: '<path d="M20 6H9M20 12H9M20 18H9M4 6h.01M4 12h.01M4 18h.01" transform="matrix(-1 0 0 1 24 0)"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  check: '<path d="M4 12.500l5 5L20 6.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h16"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1.500" fill="currentColor"/>',
  next: '<path d="M15 6l-6 6 6 6"/>', prev: '<path d="M9 6l6 6-6 6"/>',
  mark: '<path d="M7 4h10v16l-5-4-5 4z"/>', note: '<path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3"/>', share: '<path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V4h12"/>', repeat: '<path d="M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3"/>',
  khatma: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', dhikr: '<circle cx="12" cy="4.500" r="1.800"/><circle cx="17.500" cy="7" r="1.800"/><circle cx="19" cy="12.500" r="1.800"/><circle cx="16" cy="17.500" r="1.800"/><circle cx="8" cy="17.500" r="1.800"/><circle cx="5" cy="12.500" r="1.800"/><circle cx="6.500" cy="7" r="1.800"/><path d="M12 18.500V22"/>',
  heart: '<path d="M12 20S4 14.5 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5.5-8 11-8 11z"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', down: '<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', eye: '<path d="M2.500 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6z"/><circle cx="12" cy="12" r="2.500"/>',
}
export const icon = (n) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`

let tt
export function toast(msg0) {
  const msg = (typeof msg0 === 'string' && TR[msg0]) ? t(msg0) : msg0
  let t = $('#toast'); if (!t) { t = el('<div id="toast" role="status"></div>'); document.body.append(t) }
  t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800)
}
// طبقات (ورقة سفلية أو شاشة كاملة) بترتيب، ليعمل زر الرجوع في أندرويد
const stack = []
export function layer(kind, title, body, { onclose, cls = '' } = {}) {
  const prev = document.activeElement
  const n = el(`<div class="layer ${kind} ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="scrim"></div><div class="panel"><header><h2>${esc(title)}</h2><button class="ib" data-close aria-label="إغلاق">${icon('x')}</button></header><div class="body"></div></div></div>`)
  const b = $('.body', n); typeof body === 'string' ? (b.innerHTML = body) : body && b.append(body)
  const api = { n, body: b, title: (t) => ($('h2', n).textContent = t), close() {
    const i = stack.indexOf(api); if (i < 0) return
    stack.splice(i, 1); n.classList.remove('on'); setTimeout(() => n.remove(), 220); onclose?.(); prev?.focus?.({ preventScroll: true })
  } }
  n.addEventListener('click', (e) => { if (e.target.closest('[data-close]') || e.target.classList.contains('scrim')) api.close() })
  trTree(n)
  document.body.append(n); stack.push(api)
  n.offsetWidth; n.classList.add('on'); $('[data-close]', n).focus({ preventScroll: true })
  return api
}
export const sheet = (t, b, o) => layer('sheet', t, b, o)
export const screen = (t, b, o) => layer('screen', t, b, o)
export const back = () => { const t = stack.at(-1); if (t) { t.close(); return true } return false }
export const closeAll = () => { while (stack.length) stack.at(-1).close() }
export function confirmBox(title, text, yes) {
  return new Promise((res) => {
    let ok = false
    const l = sheet(title, `<p class="para">${esc(text)}</p><div class="row"><button class="btn danger" data-y>${esc(yes)}</button><button class="btn" data-close>إلغاء</button></div>`, { onclose: () => res(ok) })
    $('[data-y]', l.n).onclick = () => { ok = true; l.close() }
  })
}
addEventListener('keydown', (e) => e.key === 'Escape' && back())
