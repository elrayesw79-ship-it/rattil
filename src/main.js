import '@fontsource-variable/readex-pro'
import '@fontsource-variable/noto-naskh-arabic'
import './style.css'
import { App } from '@capacitor/app'
import { Browser } from '@capacitor/browser'
import { Share } from '@capacitor/share'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { LocalNotifications } from '@capacitor/local-notifications'
import { KeepAwake } from '@capacitor-community/keep-awake'
import { SystemBars, SystemBarsStyle } from '@capacitor/core'
import { S, save, flush, loadStore, native, exportData, importData } from './store.js'
import * as Qr from './quran.js'
import { Q, num, surahName, ayahOf, ayahIndex, ayahStart, ayahEnd, ayahText, pageOfAyah, juzStart, pageAtPos, word, ayahAtPos } from './quran.js'
import { $, el, esc, icon, toast, sheet, screen, back, closeAll, confirmBox } from './ui.js'
import * as M from './mushaf.js'
import * as A from './audio.js'
import * as R from './recite.js'
import { BOOKS, read, meaning } from './tafsir.js'
import { LANGS, langByCode } from './i18n.js'
import { translate, loadLang } from './translation.js'
import { t, t2, UILANGS, uiDir, trTree } from './strings.js'

const DONATE = 'https://www.paypal.me/WElrayes'
const COPYRIGHT = 'جميع الحقوق محفوظة \u00a9 د. وائل الريس \u0662\u0660\u0662\u0666'
const DUA = 'تقبّل الله منه وجعله في ميزان حسناته'
const openLink = (url) => (native ? Browser.open({ url }).catch(() => toast('تعذّر فتح الرابط')) : window.open(url, '_blank', 'noopener'))
const app = $('#app'), ref = (i) => { const a = ayahOf(i); return `${surahName(a.s)} ${num(a.a)}` }
const COLORS = [['1', 'أزرق'], ['2', 'ذهبي'], ['3', 'أخضر'], ['4', 'وردي']]
const days = (n) => n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : num(n) + (n <= 10 ? ' أيام' : ' يومًا')
const pagesTxt = (n) => n === 1 ? 'صفحة واحدة' : n === 2 ? 'صفحتان' : num(n) + (n <= 10 ? ' صفحات' : ' صفحة')
const err = (t) => () => toast(t)
const NOAUDIO = 'تعذّر تشغيل الصوت. تحقّق من الاتصال أو نزّل السورة'

function applyLangDir() {
  const d = uiDir()
  document.documentElement.dir = d
  document.documentElement.lang = S.lang || 'ar'
  document.body.classList.toggle('ltr-ui', d === 'ltr')
}
// شاشة اختيار اللغة عند أول فتح (لغير متقني العربية)
function langScreen(done) {
  const g = el(`<div class="gate lang-screen" role="dialog" aria-modal="true" aria-label="Language / اللغة">
    <div class="gate-box">
      <img src="./icon.svg" alt="" width="72" height="72">
      <h1 style="justify-content:center">رتّل</h1>
      <p class="sub">اختر لغتك · Choose your language</p>
      <ul class="list langs">${UILANGS.map((l) => `<li><button data-l="${l.c}" dir="${l.dir}"><b>${l.native}</b><small>${l.en}</small></button></li>`).join('')}</ul>
    </div></div>`)
  document.body.append(g)
  g.addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]'); if (!b) return
    const code = b.dataset.l
    // غير العربية: اجعل ترجمة المعاني بلغته افتراضيًا إن توفّرت
    const patch = { lang: code }
    if (code !== 'ar' && !S.trans && langByCode[code]) patch.trans = code
    save(patch); applyLangDir()
    g.classList.add('out'); setTimeout(() => g.remove(), 220); done()
  })
}
function theme() {
  const dark = S.theme === 'night' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches)
  document.documentElement.dataset.theme = dark ? 'night' : 'day'
  $('meta[name=theme-color]').content = dark ? '#0f1830' : '#1f3f77'
  if (native) SystemBars.setStyle({ style: SystemBarsStyle.Dark }).catch(() => {})
}
function shell() {
  app.append(el(`<div class="top"><button class="ib" data-n="search" aria-label="بحث">${icon('search')}</button><button class="where" data-n="index"><b></b><small></small></button><button class="ib" data-n="listen" aria-label="استماع">${icon('play')}</button><button class="ib donate" data-n="donate" aria-label="تبرّع (اختياري)">${icon('heart')}</button></div>`))
  const host = el('<main></main>'); app.append(host)
  app.append(el('<div class="play" hidden></div>'))
  app.append(el(`<nav aria-label="الأقسام"><button data-n="index">${icon('list')}<span>الفهرس</span></button><button data-n="khatma">${icon('khatma')}<span>الختمة</span></button>
    <button class="mic" data-n="recite">${icon('mic')}<span>صحّح تلاوتي</span></button><button data-n="adhkar">${icon('dhikr')}<span>الأذكار</span></button><button data-n="more">${icon('more')}<span>المزيد</span></button></nav>`))
  trTree(app.querySelector('.top')); trTree(app.querySelector('nav'))
  app.addEventListener('click', (e) => { const n = e.target.closest('[data-n]')?.dataset.n; if (n) NAV[n]() })
  M.initMushaf(host, {
    onpage(p) { const s = Qr.pageStart(p), a = ayahOf(ayahAtPos(s)); $('.where b').textContent = t('سورة') + ' ' + surahName(a.s); $('.where small').textContent = `${t('صفحة')} ${num(p)} · ${t('الجزء')} ${num(Qr.juzAtPos(s))}` },
    ontap(pos) { if (R.reciting()) return; if (pos < 0) { document.body.classList.toggle('bare'); return } ayahSheet(ayahAtPos(pos), pos) },
  })
  R.initRecite(app, () => { keepAwake() })
}
const NAV = {
  recite: () => reciteSheet(M.view.sel >= 0 && pageOfAyah(M.view.sel) === M.view.page ? M.view.sel : M.firstAyahOnPage()),
  listen: () => listenSheet(M.firstAyahOnPage()), index, search: searchScreen, khatma, adhkar, more, donate,
}
// ---- صحّح تلاوتي
const seg = (name, cur, opts) => `<div class="seg" role="radiogroup" data-s="${name}">${opts.map(([v, t]) => `<button role="radio" aria-checked="${String(cur) === String(v)}" data-v="${v}">${t}</button>`).join('')}</div>`
function bindSeg(root, f) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('.seg button'); if (!b) return
    const g = b.parentNode; g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', x === b))
    const k = g.dataset.s, v = b.dataset.v; const val = typeof S[k] === 'number' ? +v : typeof S[k] === 'boolean' ? v === 'true' : v
    if (k in S) save({ [k]: val }); f?.(k, val)
  })
}
const FIX = () => `<h3>يوقفك عند الخطأ في</h3>${seg('level', S.level, [['words', 'الكلمات فقط'], ['pron', 'الكلمات والتشكيل والحروف'], ['tajweed', 'ومعها التجويد']])}<p class="dim">فحص التجويد (المدود والغنة والقلقلة) يخطئ أكثر من غيره، فقد يوقفك وأنت مصيب.</p>
  <h3>عند الخطأ</h3>${seg('fixMode', S.fixMode, [['instant', 'أوقفني كالشيخ'], ['quiet', 'لوّن ولا تقاطعني']])}<p class="dim">كالشيخ: «حسبك» عند الخطأ الأول لتعيد الآية، فإن أخطأت ثانية تلاها الحصري، ولا تنتقل حتى تصح.</p>
  <h3>ما يتلوه الحصري عند الخطأ الثاني</h3>${seg('fixPlay', S.fixPlay, [['ayah', 'الآية كاملة'], ['phrase', 'بين وقفين'], ['word', 'الكلمة وحدها']])}
  <h3>تلاوة الحصري</h3>${seg('fixVoice', S.fixVoice, [['husary', 'المرتّل'], ['muallim', 'المصحف المعلّم']])}`
function reciteSheet(i) {
  let from = i; const a = ayahOf(i)
  const l = sheet('صحّح تلاوتي', `<p class="para">سورة ${surahName(a.s)}</p>
    <div class="pick"><label for="fa">ابدأ من الآية</label><select id="fa">${Array.from({ length: Q.S[a.s - 1][3] }, (_, x) => `<option ${x + 1 === a.a ? 'selected' : ''}>${num(x + 1)}</option>`).join('')}</select></div>
    <p class="q first"></p>
    <button class="btn pri wide" data-go>${icon('mic')}ابدأ التلاوة</button>
    ${FIX()}
    <h3>التسميع غيبًا</h3>${seg('hide', S.hide, [['false', 'أظهر الآيات'], ['true', 'أخفها حتى أقرأها']])}
    <p class="dim">صوتك لا يغادر الهاتف.</p>`)
  const upd = () => { $('.first', l.n).textContent = ayahText(from).split(' ').slice(0, 7).join(' ') }; upd()
  $('#fa', l.n).onchange = (e) => { from = ayahIndex(a.s, e.target.selectedIndex + 1); upd() }
  bindSeg(l.n); $('[data-go]', l.n).onclick = () => { l.close(); keepAwake(true); R.begin(from) }
}
// ---- ورقة الآية
function ayahSheet(i, pos) {
  M.view.sel = i; M.paint()
  const has = () => S.bookmarks.find((b) => b.i === i)
  const l = sheet(ref(i), '', { onclose: () => { if (!A.player.on) { M.view.sel = -1; M.paint() } } })
  l.body.innerHTML = `<div class="acts"><button data-a="play">${icon('play')}استمع</button><button data-a="fix">${icon('mic')}صحّح من هنا</button><button data-a="mark">${icon('mark')}علامة</button><button data-a="note">${icon('note')}ملاحظة</button><button data-a="share">${icon('share')}مشاركة</button></div>
    <div class="slot"></div><div class="mean" hidden></div><div class="trans"></div>
    <div class="tabs" role="tablist">${Object.entries(BOOKS).map(([k, b]) => `<button role="tab" data-b="${k}">${b.n}</button>`).join('')}</div><div class="taf" tabindex="0"></div>
    <div class="row"><button class="btn" data-a="prev">الآية السابقة</button><button class="btn" data-a="next">الآية التالية</button></div>`
  const slot = $('.slot', l.n), taf = $('.taf', l.n)
  const tr = $('.trans', l.n)
  async function showTrans() {
    if (!S.trans) { tr.innerHTML = `<button class="btn trans-add" data-a="tr">${icon('book')}أظهر ترجمة المعاني بلغتك</button>`; return }
    const L = langByCode[S.trans]
    tr.innerHTML = `<div class="trans-h"><span>ترجمة المعاني · ${esc(L.ar)}</span><button class="link" data-a="tr">تغيير</button></div><p class="trans-t" dir="${L.dir}" lang="${L.c}">…</p><small class="trans-by">${esc(L.by)}</small>`
    try { const t = await translate(S.trans, i); if (S.trans) $('.trans-t', tr).textContent = t || '—' }
    catch { const p = $('.trans-t', tr); if (p) p.innerHTML = '<span class="dim">تعذّر جلب الترجمة أول مرة. اتصل بالإنترنت ثم أعد فتح الآية؛ بعدها تعمل دون اتصال.</span>' }
  }
  showTrans()
  const show = async (b) => {
    save({ tafsir: b }); l.n.querySelectorAll('[data-b]').forEach((x) => { const on = x.dataset.b === b; x.setAttribute('aria-selected', on); on && x.scrollIntoView({ block: 'nearest', inline: 'center' }) })
    taf.dataset.b = b; taf.textContent = 'تحميل'
    try { const t = await read(b, i); if (taf.dataset.b === b) taf.innerHTML = t ? esc(t).replace(/﴿(.+?)﴾/gs, '<b>﴿$1﴾</b>').split(/\n+/).map((x) => `<p>${x}</p>`).join('') : '<p class="dim">لا شرح لهذه الآية في هذا الكتاب.</p>' }
    catch { if (taf.dataset.b === b) taf.innerHTML = '<p class="dim">هذا الكتاب يُقرأ عبر الإنترنت أول مرة. اتصل ثم اختره ثانية. الميسر ومعاني الكلمات والإعراب تعمل دون اتصال.</p>' }
  }
  show(BOOKS[S.tafsir] ? S.tafsir : 'muyassar')
  if (pos >= 0) meaning(pos, i).then((m) => { if (m) { const n = $('.mean', l.n); n.hidden = false; n.innerHTML = `<b class="q">${esc(m.k)}</b><span>${esc(m.v)}</span>` } }).catch(() => {})
  const noteView = () => { slot.innerHTML = S.notes[i] ? `<p class="note">${esc(S.notes[i])}</p>` : '' }; noteView()
  l.n.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-b]'); if (b) return show(b.dataset.b)
    const a = e.target.closest('[data-a]')?.dataset.a
    if (a === 'tr') return transPicker(() => showTrans())
    if (a === 'play') { l.close(); listenSheet(i, i) }
    if (a === 'fix') { l.close(); reciteSheet(i) }
    if (a === 'next' || a === 'prev') { const n = i + (a === 'next' ? 1 : -1); if (n >= 0 && n < Q.ayahs) { l.close(); M.goAyah(n); ayahSheet(n, -1) } }
    if (a === 'mark') {
      slot.innerHTML = `<div class="cols">${COLORS.map(([c, n]) => `<button class="dot b${c}" data-c="${c}" aria-label="${n}" aria-pressed="${has()?.c === c}"></button>`).join('')}${has() ? '<button class="btn" data-c="0">احذف العلامة</button>' : ''}</div>`
    }
    const c = e.target.closest('[data-c]')?.dataset.c
    if (c) { S.bookmarks = S.bookmarks.filter((x) => x.i !== i); if (c !== '0') S.bookmarks.unshift({ i, c, t: Date.now() }); save(); M.refreshMarks(); noteView(); toast(c === '0' ? 'حُذفت العلامة' : 'حُفظت العلامة') }
    if (a === 'note') { slot.innerHTML = `<label class="dim" for="nt">ملاحظتك على الآية</label><textarea id="nt" rows="3">${esc(S.notes[i] ?? '')}</textarea><button class="btn pri" data-a="savenote">احفظ الملاحظة</button>`; $('#nt', l.n).focus() }
    if (a === 'savenote') { const v = $('#nt', l.n).value.trim(); v ? (S.notes[i] = v) : delete S.notes[i]; save(); M.refreshMarks(); noteView(); toast('حُفظت الملاحظة') }
    if (a === 'share') slot.innerHTML = `<div class="row"><button class="btn" data-a="txt">${icon('copy')}نص مع التفسير</button><button class="btn" data-a="img">${icon('share')}صورة</button></div>`
    if (a === 'txt') { const t = `﴿${ayahText(i)}﴾\n[${ref(i)}]\n\nالتفسير الميسر: ${await read('muyassar', i)}`; try { await Share.share({ text: t }) } catch (x) { if (!/cancel|abort/i.test(x.message)) navigator.clipboard?.writeText(t).then(() => toast('نُسخ النص'), err('تعذّرت المشاركة')) } }
    if (a === 'img') shareImage(i)
  })
}
async function shareImage(i) {
  await document.fonts.load('60px Hafs')
  const c = document.createElement('canvas'), W = 1080, x = c.getContext('2d'); let f = 74, lines
  const wrap = () => { x.font = `${f}px Hafs`; lines = ['']; for (const w of ayahText(i, true).split(' ')) { const t = (lines.at(-1) + ' ' + w).trim(); x.measureText(t).width > W - 170 ? lines.push(w) : (lines[lines.length - 1] = t) } }
  for (wrap(); lines.length * f * 1.75 > 1250 && f > 26; f -= 4) wrap()
  const H = Math.max(1080, lines.length * f * 1.75 + 330); c.width = W; c.height = H
  x.fillStyle = '#1f3f77'; x.fillRect(0, 0, W, H); x.fillStyle = '#fbfcfd'; x.fillRect(36, 36, W - 72, H - 72); x.strokeStyle = '#b98a2c'; x.lineWidth = 3; x.strokeRect(52, 52, W - 104, H - 104)
  x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#10182b'; x.font = `${f}px Hafs`
  const y0 = (H - 90 - lines.length * f * 1.75) / 2 + f * 0.9; lines.forEach((t, k) => x.fillText(t, W / 2, y0 + k * f * 1.75))
  x.font = '34px "Readex Pro Variable"'; x.fillStyle = '#1f3f77'; x.fillText('سورة ' + ref(i), W / 2, H - 120)
  const name = 'ayah.png'
  try {
    if (native) { const { uri } = await Filesystem.writeFile({ directory: Directory.Cache, path: name, data: c.toDataURL('image/png').split(',')[1] }); await Share.share({ files: [uri] }) }
    else { const blob = await new Promise((r) => c.toBlob(r)), file = new File([blob], name, { type: 'image/png' }); if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }); else saveBlob(blob, name) }
  } catch (e) { if (!/cancel|abort/i.test(e.name + e.message)) toast('تعذّرت مشاركة الصورة') }
}
const saveBlob = (b, n) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click() }
// ---- الاستماع
const recSel = () => `<select id="rc" aria-label="القارئ">${Object.entries(A.RECITERS).map(([k, r]) => `<option value="${k}" ${S.reciter === k ? 'selected' : ''}>${r.n}</option>`).join('')}</select>`
function listenSheet(i, to) {
  const a = ayahOf(i), n = Q.S[a.s - 1][3], opt = (v) => Array.from({ length: n }, (_, x) => `<option ${x + 1 === v ? 'selected' : ''}>${num(x + 1)}</option>`).join('')
  const l = sheet('استماع وتكرار', `<p class="para">سورة ${surahName(a.s)}</p><div class="pick"><label for="rc">القارئ</label>${recSel()}</div>
    <div class="pick"><label for="lf">من الآية</label><select id="lf">${opt(a.a)}</select><label for="lt">إلى</label><select id="lt">${opt(to >= 0 ? ayahOf(to).a : n)}</select></div>
    <button class="btn pri wide" data-go>${icon('play')}شغّل</button>
    <h3>كرّر كل آية</h3>${seg('repeatAyah', S.repeatAyah, [1, 2, 3, 5, 10].map((x) => [x, x === 1 ? 'مرة' : num(x)]))}
    <h3>كرّر المقطع كله</h3>${seg('repeatRange', S.repeatRange, [1, 2, 3, 5, 10].map((x) => [x, x === 1 ? 'مرة' : num(x)]))}
    <h3>سكتة بعد الآية لتردّدها</h3>${seg('gap', S.gap, [[0, 'بلا سكتة'], [1, 'بقدر الآية'], [1.5, 'أطول']])}
    <h3>السرعة</h3>${seg('rate', S.rate, [[0.75, 'بطيئة'], [1, 'عادية'], [1.25, 'أسرع']])}
    <h3>أوقف التلاوة بعد</h3>${seg('sleep', 0, [[0, 'لا توقف'], [15, '١٥ د'], [30, '٣٠ د'], [60, '٦٠ د']])}
    <div class="row"><button class="btn" data-dl></button></div>`)
  const dl = $('[data-dl]', l.n), draw = () => { const st = A.downloading(S.reciter, a.s); dl.innerHTML = st ? `تنزيل ${num(st.done)} من ${num(st.total)}، اضغط للإيقاف` : S.downloads[`${S.reciter}:${a.s}`] ? `${icon('trash')}احذف السورة المنزّلة` : `${icon('down')}نزّل السورة للاستماع دون اتصال` }; draw()
  dl.onclick = async () => { const st = A.downloading(S.reciter, a.s); if (st) { st.cancel = true; return } if (S.downloads[`${S.reciter}:${a.s}`]) { await A.removeDownload(S.reciter, a.s); return draw() } A.download(S.reciter, a.s, draw).catch(err('لم يكتمل التنزيل. تحقّق من الاتصال')) ; draw() }
  $('#rc', l.n).onchange = (e) => { save({ reciter: e.target.value }); draw() }
  $('#lf', l.n).onchange = (e) => { const t = $('#lt', l.n); if (t.selectedIndex < e.target.selectedIndex) t.selectedIndex = e.target.selectedIndex }
  bindSeg(l.n, (k, v) => k === 'sleep' && A.sleepAt(+v))
  $('[data-go]', l.n).onclick = () => { const f = $('#lf', l.n).selectedIndex + 1, t = Math.max(f, $('#lt', l.n).selectedIndex + 1); A.unlock(); l.close(); A.playRange(ayahIndex(a.s, f), ayahIndex(a.s, t)).catch(err(NOAUDIO)) }
}
let lastI = -1
A.onPlayer((p) => {
  const b = $('.play'), rec = R.reciting()
  M.view.play = p.on ? p.i : -1; M.view.playWord = p.on ? p.word : -1; M.paint()
  if (p.on && p.i !== lastI) { M.show(ayahStart(p.i), true); A.mediaTitle('سورة ' + ref(p.i)) } else if (p.on && p.word >= 0 && !rec) M.show(p.word, true)
  lastI = p.on ? p.i : -1
  b.hidden = !p.on || rec; document.body.classList.toggle('playing', !b.hidden)
  if (b.hidden) return
  const k = `${p.i}${p.paused}`; if (b.dataset.k === k) return; b.dataset.k = k
  b.innerHTML = `<button class="ib" data-p="stop" aria-label="إيقاف">${icon('stop')}</button><div><b>${ref(p.i)}</b><small>${A.RECITERS[S.reciter].n}</small></div><button class="ib" data-p="prev" aria-label="الآية السابقة">${icon('prev')}</button><button class="ib big" data-p="t" aria-label="${p.paused ? 'تشغيل' : 'توقف مؤقت'}">${icon(p.paused ? 'play' : 'pause')}</button><button class="ib" data-p="next" aria-label="الآية التالية">${icon('next')}</button>`
})
document.addEventListener('click', (e) => { const p = e.target.closest('[data-p]')?.dataset.p; if (p === 'stop') A.stop(); if (p === 't') A.toggle(); if (p === 'next') A.skip(1)?.catch(err(NOAUDIO)); if (p === 'prev') A.skip(-1)?.catch(err(NOAUDIO)) })
// ---- الفهرس
function index() {
  const l = screen('الفهرس', `<div class="tabs" role="tablist">${[['s', 'السور'], ['j', 'الأجزاء والأرباع'], ['m', 'العلامات والملاحظات'], ['x', 'مواضع الأخطاء']].map(([k, t]) => `<button role="tab" data-t="${k}">${t}</button>`).join('')}</div><div class="cont"></div>`)
  const c = $('.cont', l.n), cur = ayahOf(M.firstAyahOnPage()).s
  const T = {
    s: () => `<form class="jump"><label for="pg">انتقل إلى صفحة</label><input id="pg" inputmode="numeric" placeholder="١ إلى ٦٠٤"><button class="btn">انتقل</button></form><ul class="list idx">${Q.S.map((s, k) => `<li><button data-g="${Q.sFirst[k]}" ${k + 1 === cur ? 'aria-current="true"' : ''}><i>${num(k + 1)}</i><b>${surahName(k + 1)}</b><small>${s[1] ? 'مكية' : 'مدنية'}، ${num(s[3])} ${s[3] > 10 ? 'آية' : 'آيات'}</small><em>${num(Qr.surahPage(k + 1))}</em></button></li>`).join('')}</ul>`,
    j: () => `<ul class="list idx">${Array.from({ length: 30 }, (_, k) => { const st = juzStart(k + 1), en = k < 29 ? juzStart(k + 2) : Q.n, qs = Q.quarters.filter((q) => q >= st && q < en); return `<li class="jz"><h3>الجزء ${num(k + 1)}</h3>${qs.map((q) => { const i = ayahAtPos(q); return `<button data-g="${i}"><b class="q">${ayahText(i).split(' ').slice(q - ayahStart(i), q - ayahStart(i) + 5).join(' ')}</b><small>${ref(i)}</small><em>${num(pageAtPos(q))}</em></button>` }).join('')}</li>` }).join('')}</ul>`,
    m: () => { const ids = [...new Set([...S.bookmarks.map((b) => b.i), ...Object.keys(S.notes).map(Number)])]; return ids.length ? `<ul class="list idx">${ids.map((i) => { const b = S.bookmarks.find((x) => x.i === i); return `<li><button data-g="${i}"><i class="dot b${b?.c ?? 'n'}"></i><b class="q">${ayahText(i).split(' ').slice(0, 6).join(' ')}</b><small>${ref(i)}${S.notes[i] ? '، ' + esc(S.notes[i].slice(0, 60)) : ''}</small><em>${num(pageOfAyah(i))}</em></button></li>` }).join('')}</ul>` : '<p class="empty">اضغط على أي آية في المصحف ثم اختر «علامة» أو «ملاحظة» لتجدها هنا.</p>' },
    x: () => { const m = Object.entries(S.mistakes).map(([p, v]) => ({ pos: +p, cls: v.c, n: v.n })).sort((a, b) => b.n - a.n || a.pos - b.pos); return m.length ? `<p class="dim">الأكثر تكرارًا أولًا. اضغط الكلمة لتنتقل إلى موضعها، أو استمع إليها بصوت الحصري.</p><ul class="list">${R.mistakeRows(m)}</ul><div class="row"><button class="btn danger" data-clr>امسح السجل</button></div>` : '<p class="empty">الكلمات التي يصحّحها لك البرنامج تُجمع هنا لتراجعها. ابدأ من زر «صحّح تلاوتي».</p>' },
  }
  const go = (k) => { c.innerHTML = T[k](); l.n.querySelectorAll('[data-t]').forEach((b) => b.setAttribute('aria-selected', b.dataset.t === k)); l.body.scrollTop = 0; $('[aria-current]', c)?.scrollIntoView({ block: 'center' }) }
  R.bindMistakes(l)
  l.n.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-t]'); if (t) return go(t.dataset.t)
    const g = e.target.closest('[data-g]'); if (g) { l.close(); M.goAyah(+g.dataset.g) }
    if (e.target.closest('[data-clr]') && await confirmBox('امسح سجل الأخطاء', 'تُحذف كل المواضع المحفوظة ولا يمكن استرجاعها.', 'امسح')) { S.mistakes = {}; save(); go('x') }
  })
  l.n.addEventListener('submit', (e) => { e.preventDefault(); const p = +$('#pg', l.n).value.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); if (p >= 1 && p <= 604) { l.close(); M.goPage(p) } else toast('اكتب رقمًا من ١ إلى ٦٠٤') })
  go('s')
}
function searchScreen() {
  const l = screen('البحث في القرآن', '<input type="search" id="sq" placeholder="كلمة أو جزء من آية" aria-label="ابحث" autocomplete="off"><p class="dim" role="status"></p><ul class="list idx"></ul>'); let t
  $('#sq', l.n).focus()
  $('#sq', l.n).oninput = (e) => { clearTimeout(t); t = setTimeout(() => {
    const { total, hits } = Qr.search(e.target.value)
    $('.dim', l.n).textContent = e.target.value.trim().length < 2 ? '' : total ? `عدد الآيات: ${num(total)}${total > hits.length ? `، المعروض أول ${num(hits.length)}` : ''}` : 'لا نتائج. اكتب الكلمة بالإملاء المعتاد دون تشكيل.'
    $('.list', l.n).innerHTML = hits.map((h) => { let s = ''; for (let p = Math.max(ayahStart(h.i), h.from - 6), n = Math.min(ayahEnd(h.i), h.to + 8); p < n; p++) s += p >= h.from && p < h.to ? `<mark>${word(p)}</mark> ` : word(p) + ' '; return `<li><button data-g="${h.i}" class="hit"><b class="q">${s}</b><small>${ref(h.i)}</small></button></li>` }).join('')
  }, 160) }
  l.n.addEventListener('click', (e) => { const g = e.target.closest('[data-g]'); if (g) { l.close(); M.goAyah(+g.dataset.g) } })
}
// ---- الختمة
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() }
function ward(k) { const left = 604 - k.done, d = Math.max(1, k.days - Math.round((today() - k.start) / 864e5) - (k.last === today() ? 1 : 0)), n = Math.ceil(left / d); return { left, d, n, from: k.done + 1, to: Math.min(604, k.done + n) } }
function khatma() {
  const l = screen('الختمة', '')
  const draw = () => {
    l.body.innerHTML = S.khatmas.map((k, x) => { const w = ward(k), pc = Math.round(k.done / 6.04); return `<section class="kh"><h3>${esc(k.name)}</h3><div class="bar" role="img" aria-label="أنجزت ${pc} بالمئة"><i style="width:${pc}%"></i></div>
      ${w.left ? `<p class="para">${k.last === today() ? 'أتممت ورد اليوم. الورد التالي' : 'ورد اليوم'} من صفحة ${num(w.from)} إلى ${num(w.to)}، ${pagesTxt(w.n)}. بقي ${days(w.d)}.</p><div class="row"><button class="btn pri" data-r="${x}">اقرأ الورد</button><button class="btn" data-d="${x}">أتممته</button><button class="ib" data-x="${x}" aria-label="احذف الختمة">${icon('trash')}</button></div>` : `<p class="para">اكتملت الختمة، تقبّل الله منك.</p><div class="row"><button class="btn" data-x="${x}">احذفها من القائمة</button></div>`}</section>` }).join('') + `
      <form class="kh"><h3>ابدأ ختمة</h3><div class="pick"><label for="kn">الاسم</label><input id="kn" maxlength="40" value="ختمة ${num(S.khatmas.length + 1)}"></div><div class="pick"><label for="kd">المدة</label><select id="kd">${[7, 10, 15, 30, 60, 90, 180, 365].map((d) => `<option value="${d}" ${d === 30 ? 'selected' : ''}>${days(d)}</option>`).join('')}</select></div>
      <div class="pick"><label for="kp">ابدأ من</label><select id="kp"><option value="0">أول المصحف</option><option value="${M.view.page - 1}">الصفحة الحالية (${num(M.view.page)})</option></select></div>${native ? '<div class="pick"><label for="kt">ذكّرني يوميًا الساعة</label><input id="kt" type="time"></div>' : ''}<button class="btn pri wide">أنشئ الختمة</button></form>`
  }; draw()
  l.n.addEventListener('submit', async (e) => { e.preventDefault(); const t = $('#kt', l.n)?.value; S.khatmas.unshift({ id: Date.now() % 1e9, name: $('#kn', l.n).value.trim() || 'ختمة', days: +$('#kd', l.n).value, start: today(), done: +$('#kp', l.n).value, t }); save(); draw(); toast('أُنشئت الختمة'); if (t) remind(S.khatmas[0]) })
  l.n.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return
    if (b.dataset.r) { l.close(); M.goPage(ward(S.khatmas[b.dataset.r]).from) }
    if (b.dataset.d) { const k = S.khatmas[b.dataset.d]; k.done = ward(k).to; k.last = today(); save(); draw() }
    if (b.dataset.x) { const k = S.khatmas[b.dataset.x]; if (await confirmBox('احذف الختمة', `يُحذف تقدّمك في «${k.name}».`, 'احذف')) { S.khatmas.splice(b.dataset.x, 1); save(); if (native) LocalNotifications.cancel({ notifications: [{ id: k.id }] }).catch(() => {}); draw() } }
  })
}
async function remind(k) {
  if (!native) return
  const p = await LocalNotifications.requestPermissions(); if (p.display !== 'granted') return toast('لم يُسمح بالإشعارات، فعّلها من إعدادات الهاتف')
  const [hour, minute] = k.t.split(':').map(Number)
  await LocalNotifications.schedule({ notifications: [{ id: k.id, title: k.name, body: 'حان وقت وردك من القرآن', schedule: { on: { hour, minute }, allowWhileIdle: true } }] })
}
// ---- الأذكار
let AD
async function adhkar() {
  const l = screen('الأذكار والأدعية', '<input type="search" id="aq" placeholder="ابحث في الأبواب" aria-label="ابحث في الأبواب"><ul class="list idx"></ul>')
  AD ??= await (await fetch('./data/adhkar.json')).json()
  const draw = (q = '') => { $('.list', l.n).innerHTML = AD.map((c, k) => Qr.fold(c.t).includes(Qr.fold(q)) ? `<li><button data-k="${k}"><b>${c.t}</b><em>${num(c.i.length)}</em></button></li>` : '').join('') }; draw()
  $('#aq', l.n).oninput = (e) => draw(e.target.value)
  l.n.addEventListener('click', (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) dhikr(+k) })
}
function dhikr(k) {
  const c = AD[k], day = today(); if (S.dhikr.day !== day) S.dhikr = { day }
  const l = screen(c.t, c.i.map(([t, n], x) => `<section class="zk"><p>${esc(t)}</p><button data-z="${x}"></button></section>`).join(''))
  const draw = (x) => { const left = Math.max(0, c.i[x][1] - (S.dhikr[`${k}.${x}`] ?? 0)), b = $(`[data-z="${x}"]`, l.n); b.innerHTML = left ? `<b>${num(left)}</b>` : icon('check'); b.className = left ? '' : 'ok'; b.setAttribute('aria-label', left ? `بقي ${left}` : 'اكتمل') }
  c.i.forEach((_, x) => draw(x))
  l.n.addEventListener('click', (e) => { const b = e.target.closest('[data-z]'); if (!b) return; const x = +b.dataset.z, id = `${k}.${x}`, v = S.dhikr[id] ?? 0; S.dhikr[id] = v >= c.i[x][1] ? 0 : v + 1; if (S.dhikr[id] === c.i[x][1]) navigator.vibrate?.(40); save(); draw(x) })
}
// ---- التبرع (اختياري)
function donate() {
  const l = sheet('تبرّع لدعم التطبيق', `<p class="para">رتّل تطبيق <b>مجاني</b>، والتبرّع <b>اختياري تمامًا</b> ولا يلزمك شيء. من أراد أن يعين على نشره ومواصلة تطويره فجزاه الله خيرًا.</p>
    <button class="btn pri wide" data-go>${icon('heart')}تبرّع عبر PayPal</button>
    <p class="dim">يفتح صفحة PayPal في المتصفح. لا يجمع التطبيق أي بيانات دفع.</p>`)
  $('[data-go]', l.n).onclick = () => { l.close(); openLink(DONATE) }
}
// ---- اختيار لغة التطبيق
function uiLangPicker() {
  const l = sheet('App language · لغة التطبيق', `<ul class="list langs">${UILANGS.map((x) => `<li><button data-l="${x.c}" dir="${x.dir}"><b>${x.native}</b><small>${x.en}</small>${(S.lang || 'ar') === x.c ? `<em>${icon('check')}</em>` : ''}</button></li>`).join('')}</ul>`)
  l.n.addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]'); if (!b) return
    if ((S.lang || 'ar') !== b.dataset.l) { save({ lang: b.dataset.l }); flush(); location.reload() } else l.close()
  })
}
// ---- اختيار لغة ترجمة المعاني
function transPicker(onPick) {
  const rows = [['', 'بلا ترجمة', 'النص العربي وحده']].concat(LANGS.map((l) => [l.c, `${l.native} · ${l.ar}`, l.by]))
  const l = sheet('لغة ترجمة المعاني', `<p class="dim">تُجلب الترجمة أول مرة من الإنترنت ثم تعمل دون اتصال. الترجمات منشورة لمترجمين معتمدين.</p>
    <ul class="list idx tlist">${rows.map(([c, n, by]) => `<li><button data-c="${c}"><b>${esc(n)}</b>${by ? `<small>${esc(by)}</small>` : ''}${S.trans === c ? `<em>${icon('check')}</em>` : ''}</button></li>`).join('')}</ul>`)
  l.n.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]'); if (!b) return
    save({ trans: b.dataset.c }); if (b.dataset.c) loadLang(b.dataset.c).catch(() => {})
    l.close(); onPick?.()
  })
}
// ---- شاشة الأحكام والشروط (تظهر أول مرة) ----
function gate(done) {
  const g = el(`<div class="gate" role="dialog" aria-modal="true" aria-label="الأحكام والشروط">
    <div class="gate-box">
      <img src="./icon.svg" alt="" width="84" height="84">
      <h1>رتّل<span class="free">مجاني</span></h1>
      <p class="sub">مصحف وتصحيح تلاوة بصوت الشيخ محمود خليل الحصري</p>
      <div class="terms" tabindex="0">
        <h2>الأحكام والشروط</h2>
        <p>${COPYRIGHT}.</p>
        <p>باستخدامك التطبيق فإنك تقرّ بما يلي:</p>
        <ul>
          <li>رتّل تطبيق مجاني يُعين على قراءة القرآن ومراجعته، ولا يُباع ولا يُشترى.</li>
          <li>التصحيح الآلي للتلاوة قد يخطئ أو يفوته خطأ، فهو عون على المراجعة ولا يغني عن التلقّي عن شيخ متقن ولا يُعتمد عليه وحده.</li>
          <li>صوتك أثناء التصحيح يُعالَج داخل جهازك فقط، ولا يُسجَّل ولا يُرسل إلى أي جهة.</li>
          <li>العلامات والملاحظات والختمات محفوظة على جهازك، ويُنصح بحفظ نسخة منها.</li>
          <li>لا يجوز نسخ التطبيق أو بيعه أو نسبته لغير صاحبه.</li>
          <li>التطبيق يُقدَّم كما هو، دون ضمان، للاستعانة به في الخير.</li>
        </ul>
        <p class="dua">${DUA}</p>
      </div>
      <label class="agree"><input type="checkbox" id="agree"><span>قرأتُ الأحكام والشروط وأوافق عليها</span></label>
      <button class="btn pri wide" id="enter" disabled>دخول</button>
      <p class="cr">${COPYRIGHT}</p>
    </div></div>`)
  document.body.append(g)
  const cb = $('#agree', g), btn = $('#enter', g)
  cb.onchange = () => { btn.disabled = !cb.checked }
  btn.onclick = () => { save({ accepted: true }); g.classList.add('out'); setTimeout(() => g.remove(), 220); done() }
}
// ---- المزيد
function more() {
  const l = screen('المزيد', `<div class="by"><img src="./icon.svg" alt="" width="64" height="64"><div><b>رتّل</b><span>قام على هذا العمل</span><strong>د. وائل الريس</strong><em class="dua">${DUA}</em></div></div><button class="btn donate-row" data-a="donate">${icon('heart')}تبرّع لدعم التطبيق (اختياري)</button><h3>لغة التطبيق · App language</h3><button class="btn wide" data-a="uilang"></button><h3>المظهر</h3>${seg('theme', S.theme, [['auto', 'تلقائي'], ['day', 'نهاري'], ['night', 'ليلي']])}
    <h3>عرض المصحف</h3>${seg('view', S.view, [['page', 'كصفحة المصحف'], ['flow', 'خط مكبّر']])}
    <div class="pick" id="fsz"><label for="fs">حجم الخط المكبّر</label><input id="fs" type="range" min="22" max="56" value="${S.fontSize}"></div>
    <h3>ترجمة معاني القرآن</h3><button class="btn wide" data-a="trlang"></button>
    <h3>إبقاء الشاشة مضاءة أثناء القراءة</h3>${seg('awake', S.awake, [['true', 'نعم'], ['false', 'لا']])}
    <hr>${FIX()}<hr>
    <h3>آخر جلسات التصحيح</h3>${S.sessions.length ? `<ul class="list plain">${S.sessions.slice(0, 10).map((s) => `<li>${ref(s.from)} إلى ${ref(s.to)}<small>${num(s.words)} كلمة، الأخطاء: ${num(s.bad)}، ${new Date(s.t).toLocaleDateString('ar-EG')}</small></li>`).join('')}</ul>` : '<p class="dim">تظهر هنا جلساتك بعد أول تلاوة.</p>'}
    <h3>نسخة احتياطية</h3><p class="dim">العلامات والملاحظات والختمات وسجل الأخطاء محفوظة على جهازك فقط.</p><div class="row"><button class="btn" data-a="exp">احفظ نسخة</button><button class="btn" data-a="imp">استرجع نسخة</button><input type="file" accept="application/json,.json" hidden></div>
    <h3>عن البرنامج</h3><p class="dim">ترجمة المعاني بلغات العالم من ترجمات منشورة لمترجمين معتمدين عبر مشروع quran-api. نص المصحف برواية حفص عن عاصم وخطه من مجمع الملك فهد لطباعة المصحف الشريف، عبر Quran.ws. الصوت من EveryAyah وتوقيت كلماته من quran-align (CC BY 4.0). التفاسير من مكتبة QUL. الأذكار من حصن المسلم. محرك التصحيح Tilawa (MIT)، ونصه المرجعي من <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil</a> (CC BY 3.0). صوتك يُعالج داخل الهاتف ولا يُرسل إلى أي جهة.</p><p class="cr">${COPYRIGHT}</p>`)
  bindSeg(l.n, (k) => { if (k === 'theme') theme(); if (k === 'view') M.relayout(); if (k === 'awake') keepAwake() })
  $('#fs', l.n).onchange = (e) => { save({ fontSize: +e.target.value, view: 'flow' }); M.relayout(); l.n.querySelectorAll('[data-s=view] button').forEach((b) => b.setAttribute('aria-checked', b.dataset.v === 'flow')) }
  const f = $('input[type=file]', l.n)
  $('[data-a=imp]', l.n).onclick = () => f.click()
  f.onchange = async () => { try { importData(await f.files[0].text()); theme(); M.refreshMarks(); M.relayout(); l.close(); toast('استُرجعت النسخة') } catch { toast('هذا الملف ليس نسخة من البرنامج') } }
  const cur = UILANGS.find((x) => x.c === (S.lang || 'ar')); $('[data-a=uilang]', l.n).textContent = cur.native + ' · ' + cur.en
  $('[data-a=uilang]', l.n).onclick = uiLangPicker
  const trBtn = $('[data-a=trlang]', l.n), trLabel = () => { trBtn.textContent = S.trans ? `ترجمة المعاني: ${langByCode[S.trans].ar}` : 'اختر لغة لترجمة المعاني' }; trLabel()
  trBtn.onclick = () => transPicker(trLabel)
  $('[data-a=donate]', l.n).onclick = donate
  $('[data-a=exp]', l.n).onclick = async () => {
    const n = 'rattil-backup.json'
    if (native) { try { const { uri } = await Filesystem.writeFile({ directory: Directory.Cache, path: n, data: exportData(), encoding: 'utf8' }); await Share.share({ files: [uri] }) } catch (e) { if (!/cancel/i.test(e.message)) toast('تعذّر حفظ النسخة') } }
    else saveBlob(new Blob([exportData()], { type: 'application/json' }), n)
  }
}
const keepAwake = (force) => (S.awake || force ? KeepAwake.keepAwake() : KeepAwake.allowSleep()).catch(() => {})

await loadStore(); theme(); applyLangDir(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme)
await Promise.all([Qr.loadQuran(), document.fonts.load('40px Hafs', 'بِسۡمِ')])
if (!S.lang) await new Promise((res) => langScreen(res))
shell(); keepAwake()
if (!S.accepted) gate(() => {})
if (native) App.addListener('backButton', () => { if (R.reciting()) return R.end(); if (!back()) App.exitApp() })
else if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js').catch(() => {})
if (import.meta.env.MODE !== 'production' || __TEST__) Object.assign(window, { __t: { M, A, R, Qr, S } })
