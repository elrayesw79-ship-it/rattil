// تصحيح التلاوة: يتابع القارئ كلمة كلمة، وعند الخطأ يُسمعه الموضع بصوت الشيخ الحصري.
import * as eng from './engine.js'
import * as audio from './audio.js'
import { S, save } from './store.js'
import { Q, ayahOf, ayahStart, ayahEnd, ayahAtPos, ayahIndex, fromEngine, surahName, word, num, ayahText } from './quran.js'
import { view, paint, show } from './mushaf.js'
import { el, $, icon, toast, sheet, esc } from './ui.js'

const KIND = {
  wrong_word: 'كلمة مختلفة', omitted_word: 'كلمة منسيّة', added_word: 'كلمة زائدة', skipped_passage: 'موضع متروك',
  missing_shadda: 'شدّة ناقصة', madd_natural: 'مقدار المد', tafkheem: 'تفخيم أو ترقيق', ghunna: 'غنّة', qalqalah: 'قلقلة',
  short_vowel: 'حركة', long_vowel: 'حرف مد', vowel_length: 'طول الحركة',
}
export const kind = (c) => KIND[c] ?? (c.startsWith('consonant') ? 'مخرج حرف' : 'لفظ')
const MEM = new Set(['wrong_word', 'omitted_word', 'added_word', 'skipped_passage'])
let R = null, bar, host, done = () => {}
export const reciting = () => !!R
export function initRecite(h, onend) { host = h; done = onend; eng.setHandlers(onEvent, (p) => R && status(p.stage === 'model' ? `تنزيل محرك التصحيح ${num(Math.round(p.f * 100))}٪` : 'تجهيز المحرك')) }

export async function begin(from) {
  if (R) return
  audio.stop(); audio.unlock()
  const { s } = ayahOf(from), to = Q.sFirst[s - 1] + Q.S[s - 1][3] - 1
  R = { s, start: from, from, to, last: ayahStart(from) - 1, far: ayahStart(from) - 1, found: new Map(), log: [], busy: true, tries: new Map(), t0: Date.now() }
  view.sel = -1; view.err.clear(); view.hide = S.hide ? { from: ayahStart(from), to: ayahEnd(to), seen: ayahStart(from) - 1 } : null
  document.body.classList.add('reciting')
  bar = el(`<div class="rec" role="region" aria-label="تصحيح التلاوة">
    <div class="fix" hidden></div>
    <div class="rec-row"><button class="ib big" data-a="end" aria-label="إنهاء التلاوة">${icon('stop')}</button>
    <div class="rec-mid"><div class="lvl" aria-hidden="true"><i></i></div><p role="status">تجهيز المحرك</p></div>
    <button class="ib big" data-a="hide" aria-pressed="${S.hide}" aria-label="إخفاء الآيات للتسميع">${icon('eye')}</button></div></div>`)
  host.append(bar); bar.addEventListener('click', onClick); paint(); show(ayahStart(from))
  const me = R
  try {
    const mic = eng.openMic(); mic.catch(() => {})   // تُطلب داخل اللمسة
    await eng.boot(); await mic
    if (R !== me) { eng.closeMic(); return }
    eng.onLevel((v) => bar && $('.lvl i', bar).style.setProperty('--v', v))
    listenFrom(from)
  } catch (e) {
    if (R !== me) return
    teardown()
    const m = e.message
    sheet('تعذّر بدء التصحيح', `<p class="para">${m === 'mic-denied' ? 'التطبيق لا يملك إذن الميكروفون. فعّله من إعدادات الهاتف ثم ابدأ من جديد.' : m === 'mic-unavailable' ? 'لم يُعثر على ميكروفون متاح. أغلق التطبيقات التي تستخدمه ثم ابدأ من جديد.' : 'لم يُحمَّل محرك التصحيح. تحقّق من الاتصال بالإنترنت ثم ابدأ من جديد.'}</p><p class="dim ltr">${esc(m)}</p>`)
  }
}
function listenFrom(i) {
  const a = ayahOf(i), b = ayahOf(R.to)
  R.from = i; R.busy = false; R.found.clear(); R.last = ayahStart(i) - 1
  const policy = { confirm: S.fixMode === 'instant' ? { after: 'next-word' } : { after: 'delay', ms: 2500 }, pronunciation: S.tajweed }
  R.id = eng.listen({ surah: a.s, fromAyah: a.a, toAyah: b.a }, policy)
  status(`اقرأ من الآية ${num(a.a)}`)
}
const status = (t) => { const p = bar && $('.rec-mid p', bar); if (p && p.textContent !== t) p.textContent = t }

export function onEvent(m) {
  if (!R || (m.id && m.id !== R.id)) return
  if (m.type === 'error') { toast('توقّف المحرك: ' + m.message); return end() }
  if (m.type === 'ended') return R.finish?.()
  if (R.busy) return
  if (m.type === 'pos') {
    if (m.state === 'lost') return status('لم أتبيّن الموضع، أعد من أول الآية')
    if (m.state !== 'locked' || !m.word) return
    const pos = fromEngine(m.word)
    if (pos < ayahStart(R.start) || pos >= ayahEnd(R.to)) return
    R.last = pos; R.far = Math.max(R.far, pos); view.cur = pos
    if (view.hide) view.hide.seen = Math.max(view.hide.seen, pos)
    const a = ayahOf(ayahAtPos(pos)); status(`سورة ${surahName(a.s)}، الآية ${num(a.a)}`)
    paint(); show(pos, true)
    clearTimeout(R.fin)
    if (pos === ayahEnd(R.to) - 1) R.fin = setTimeout(() => R && !R.busy && end(), 2500)
    return
  }
  if (m.type === 'check') {
    const pos = fromEngine(m.word), mem = MEM.has(m.cls); m.key = R.id + m.key
    if (m.state === 'resolved' || m.state === 'uncertain') { if (R.found.delete(m.key)) { const l = R.log.findIndex((x) => x.key === m.key); if (l >= 0) R.log.splice(l, 1); recolor() } return }
    if (m.state !== 'confirmed' && !(m.due && mem)) return
    if (R.found.has(m.key)) return
    R.found.set(m.key, pos)
    R.log.push({ key: m.key, pos, cls: m.cls, fixed: false }); recolor()
    // ملاحظات النطق تجريبية: تُلوَّن فقط ولا توقف القارئ
    if (S.fixMode === 'instant' && mem && !R.ending) correct(pos, m.cls)
  }
}
function recolor() { view.err.clear(); R.log.forEach((x) => !x.fixed && view.err.set(x.pos, x.cls)); paint() }

async function correct(pos, cls) {
  R.busy = true; eng.drop(); clearTimeout(R.fin)
  navigator.vibrate?.(60)
  const i = ayahAtPos(pos), me = R, a = ayahOf(i), n = (R.tries.get(pos) ?? 0) + 1; R.tries.set(pos, n)
  view.cur = pos; show(pos, true); paint(); status('استمع إلى الشيخ الحصري')
  const f = $('.fix', bar); f.hidden = false
  f.innerHTML = `<p class="dim">${kind(cls)} في الآية ${num(a.a)}</p><p class="fixw">${word(pos)}</p>
    <div class="row"><button class="btn pri" data-a="again">${icon('mic')}أعد من أول الآية</button><button class="btn" data-a="hear">${icon('repeat')}أسمعني ثانية</button>${n > 1 ? '<button class="btn" data-a="pass">تجاوز</button>' : ''}</div>`
  R.fix = { pos, i }
  lift(pos); await hear(me)
}
// اللوحة تطفو فوق الصفحة، فتُرفع الصفحة بالقدر الذي يُبقي الكلمة ظاهرة
function lift(pos) {
  const w = pos != null && $(`.page [data-i="${pos}"]`), m = $('main'); m.style.transform = ''
  if (w && bar) { const d = w.getBoundingClientRect().bottom + 16 - $('.fix', bar).getBoundingClientRect().top; if (d > 0) m.style.transform = `translateY(${-d}px)` }
}
async function hear(me = R) {
  const x = R.fix, my = (R.hearing = (R.hearing ?? 0) + 1); eng.pause()
  try { await audio.correction(x.pos, x.i) } catch {
    if (R === me && R.fix === x) status('تعذّر تشغيل صوت الشيخ. اتصل بالإنترنت أو نزّل السورة')
    return
  }
  if (R === me && R.fix === x && R.hearing === my) setTimeout(() => R === me && R.fix === x && R.hearing === my && retry(), 350)
}
function closeFix() { R.fix = null; R.hearing = (R.hearing ?? 0) + 1; audio.stop(); $('.fix', bar).hidden = true; lift() }
function retry() {
  const { i } = R.fix; closeFix()
  R.log.forEach((x) => { if (x.pos >= ayahStart(i)) x.fixed = true }) // يُعاد الحكم عليها في الإعادة
  recolor(); if (view.hide) view.hide.seen = Math.max(ayahStart(R.start), ayahStart(i)) - 1
  listenFrom(i); view.cur = -1; paint()
}
function pass() {
  const { i } = R.fix; closeFix()
  if (i >= R.to) return end()
  if (view.hide) view.hide.seen = ayahEnd(i) - 1
  R.far = Math.max(R.far, ayahEnd(i) - 1); listenFrom(i + 1); show(ayahStart(i + 1), true); paint()
}
function onClick(e) {
  const a = e.target.closest('[data-a]')?.dataset.a; if (!a || !R) return
  if (a === 'end') end()
  if (a === 'again') retry()
  if (a === 'pass') pass()
  if (a === 'hear') { audio.stop(); status('استمع إلى الشيخ الحصري'); hear() }
  if (a === 'hide') {
    save({ hide: !S.hide }); e.target.closest('button').setAttribute('aria-pressed', S.hide)
    view.hide = S.hide ? { from: ayahStart(R.start), to: ayahEnd(R.to), seen: Math.max(R.far, ayahStart(R.start) - 1) } : null; paint()
  }
}
function teardown() { clearTimeout(R?.fin); eng.drop(); eng.closeMic(); bar?.remove(); bar = null; lift(); R = null; view.cur = -1; view.hide = null; document.body.classList.remove('reciting'); paint(); done() }
export async function end() {
  if (!R) return
  const r = R; clearTimeout(r.fin); audio.stop(); r.fix = null
  if (!r.busy && !r.ending) { // يصدر المحرك أحكامه الأخيرة عند الإنهاء، فتُسجَّل دون إيقاف القارئ
    r.ending = true; status('مراجعة آخر الكلمات')
    await new Promise((ok) => { r.finish = ok; setTimeout(ok, 6000); eng.finish() })
  } else if (r.ending) return
  if (R !== r) return
  const read = r.far - ayahStart(r.start) + 1, log = r.log.slice(), from = r.start, far = r.far
  teardown()
  if (read < 1) return toast('لم أسمع تلاوة. اقترب من الميكروفون وابدأ من جديد')
  const uniq = [...new Map(log.map((x) => [x.pos, x])).values()].sort((a, b) => a.pos - b.pos)
  for (const x of uniq) { const m = (S.mistakes[x.pos] ??= { n: 0, c: x.cls }); m.n++; m.c = x.cls; m.t = Date.now() }
  S.sessions.unshift({ t: Date.now(), from, to: ayahAtPos(far), words: read, bad: uniq.length }); S.sessions.length = Math.min(S.sessions.length, 60); save()
  uniq.forEach((x) => !x.fixed && view.err.set(x.pos, x.cls)); paint()
  summary(from, ayahAtPos(far), read, uniq)
}
export function mistakeRows(list) {
  return list.map((x) => { const i = ayahAtPos(x.pos), a = ayahOf(i); return `<li><button class="mrow" data-go="${x.pos}"><b class="q">${word(x.pos)}</b><span>${kind(x.cls)}${x.n > 1 ? `، ${num(x.n)} مرات` : ''}${x.fixed ? '، صحّحتها' : ''}<small>${surahName(a.s)} ${num(a.a)}</small></span></button><button class="ib" data-hear="${x.pos}" aria-label="استمع بصوت الحصري">${icon('play')}</button></li>` }).join('')
}
export function bindMistakes(l) {
  l.body.addEventListener('click', (e) => {
    const h = e.target.closest('[data-hear]'), g = e.target.closest('[data-go]')
    if (h) audio.correction(+h.dataset.hear, ayahAtPos(+h.dataset.hear)).catch(() => toast('تعذّر تشغيل الصوت. تحقّق من الاتصال'))
    if (g) { l.close(); view.sel = ayahAtPos(+g.dataset.go); show(+g.dataset.go); paint() }
  })
}
function summary(i0, i1, read, list) {
  const a = ayahOf(i0), b = ayahOf(i1), open = list.filter((x) => !x.fixed).length
  const l = sheet(list.length ? 'مواضع تحتاج مراجعة' : 'تلاوة بلا أخطاء', `
    <p class="para">سورة ${surahName(a.s)} من الآية ${num(a.a)} إلى ${num(b.a)}، ${num(read)} كلمة. ${list.length ? `سُجّل ${num(list.length)} ${list.length > 10 ? 'موضعًا' : 'من المواضع'}${list.length - open ? `، صحّحت منها ${num(list.length - open)}` : ''}.` : 'لم يلتقط البرنامج خطأً في الكلمات.'}</p>
    <ul class="list">${mistakeRows(list)}</ul>
    <p class="dim">التصحيح الآلي يعين على المراجعة ولا يغني عن التلقي عن شيخ متقن.</p>
    <div class="row"><button class="btn pri" data-r>${icon('mic')}أعد التلاوة من الآية ${num(a.a)}</button></div>`)
  bindMistakes(l); $('[data-r]', l.n).onclick = () => { l.close(); view.err.clear(); begin(i0) }
}
