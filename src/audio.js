// تشغيل التلاوة آية آية، مع تتبع الكلمة لتلاوة الحصري، والتنزيل للاستماع دون اتصال.
import { Capacitor } from '@capacitor/core'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { FileTransfer } from '@capacitor/file-transfer'
import { S, save, native } from './store.js'
import { Q, ayahOf, ayahIndex, ayahStart, ayahEnd, hasWaqf } from './quran.js'

export const RECITERS = {
  husary: { n: 'محمود خليل الحصري (مرتل)', f: 'Husary_64kbps', t: 1, alt: 'ar.husary' },
  muallim: { n: 'محمود خليل الحصري (المصحف المعلم)', f: 'Husary_Muallim_128kbps', t: 1 },
  husaryMj: { n: 'محمود خليل الحصري (مجوّد)', f: 'Husary_Mujawwad_64kbps' },
  minshawy: { n: 'محمد صديق المنشاوي (مرتل)', f: 'Minshawy_Murattal_128kbps' },
  minshawyMj: { n: 'محمد صديق المنشاوي (مجوّد)', f: 'Minshawy_Mujawwad_64kbps' },
  basit: { n: 'عبد الباسط عبد الصمد (مرتل)', f: 'Abdul_Basit_Murattal_64kbps' },
  banna: { n: 'محمود علي البنا', f: 'mahmoud_ali_al_banna_32kbps' },
  tablawy: { n: 'محمد محمود الطبلاوي', f: 'Mohammad_al_Tablaway_64kbps' },
  alafasy: { n: 'مشاري راشد العفاسي', f: 'Alafasy_64kbps' },
  hudhaify: { n: 'علي الحذيفي', f: 'Hudhaify_64kbps' },
}
const pad = (n) => String(n).padStart(3, '0')
const file = (s, a) => pad(s) + pad(a) + '.mp3'
const remote = (r, i) => { const { s, a } = ayahOf(i); return `https://everyayah.com/data/${RECITERS[r].f}/${file(s, a)}` }
const dlKey = (r, s) => `${r}:${s}`
let base = null
async function sources(r, i) {
  const { s, a } = ayahOf(i), out = []
  if (S.downloads[dlKey(r, s)]) {
    if (native) { base ??= (await Filesystem.getUri({ directory: Directory.Data, path: 'audio' })).uri; out.push(Capacitor.convertFileSrc(`${base}/${r}/${file(s, a)}`)) }
    else { const m = await (await caches.open('rattil-audio')).match(remote(r, i)); if (m) out.push(URL.createObjectURL(await m.blob())) }
  }
  out.push(remote(r, i))
  if (RECITERS[r].alt) out.push(`https://cdn.islamic.network/quran/audio/64/${RECITERS[r].alt}/${i + 1}.mp3`)
  return out
}
// ---- توقيت الكلمات
const timing = {}
export async function segments(r, i) {
  if (!RECITERS[r].t) return []
  const { s, a } = ayahOf(i), k = `${r}/${s}`
  try { timing[k] ??= await (await fetch(`./data/timing/${k}.json`)).json() } catch { return [] }
  const f = timing[k][a - 1] ?? [], out = []
  for (let x = 0; x < f.length; x += 4) out.push({ w0: f[x], w1: f[x + 1], t0: f[x + 2] / 1000, t1: f[x + 3] / 1000 })
  return out
}
// ---- المشغّل: عنصران يتبادلان الدور لتقليل الفراغ بين الآيات
const A = [new Audio(), new Audio()]; A.forEach((x) => { x.preload = 'auto'; x.preservesPitch = true })
let cur = 0, token = 0, raf = 0
const listeners = new Set()
export const player = { on: false, paused: false, i: -1, from: 0, to: 0, word: -1 }
export const onPlayer = (f) => listeners.add(f)
const emit = () => listeners.forEach((f) => f(player))
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
let unlocked = false
export function unlock() { // iOS يسمح بالصوت لاحقًا إذا بدأ أول مرة من لمسة
  if (unlocked) return; unlocked = true
  A.forEach((x) => { if (!x.src) { x.src = SILENCE; x.play().catch(() => {}) } })
}
async function load(el, r, i) {
  if (el.dataset.k === `${r}:${i}` && el.readyState >= 2) return
  const list = await sources(r, i); let err
  for (const src of list) {
    try {
      await new Promise((ok, no) => {
        const done = (f) => () => { el.oncanplay = el.onerror = null; clearTimeout(t); f(new Error('audio')) }
        const t = setTimeout(done(no), 12000)
        el.oncanplay = done(ok); el.onerror = done(no); el.src = src; el.load()
      })
      el.dataset.k = `${r}:${i}`; return
    } catch (e) { err = e }
  }
  delete el.dataset.k; throw err
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
/** يشغّل مقطعًا من آية (ثوانٍ) أو الآية كاملة، وينتهي الوعد بانتهاء الصوت */
async function playOne(r, i, my, { t0 = 0, t1 = Infinity, rate = 1, track = true } = {}) {
  const el = A[cur]; await load(el, r, i)
  if (my !== token) return
  const segs = track ? await segments(r, i) : [], first = ayahStart(i)
  if (my !== token) return
  el.playbackRate = rate; el.currentTime = t0
  await new Promise((ok, no) => {
    const end = () => { cancelAnimationFrame(raf); clearInterval(poll); el.onended = el.onerror = null; ok() }
    const tick = () => {
      if (my !== token) return end()
      const t = el.currentTime
      if (t >= t1) { el.pause(); return end() }
      const g = segs.find((x) => t >= x.t0 && t < x.t1)
      if (g) { // إن جمع المقطع كلمتين وُزّع زمنه عليهما
        const n = g.w1 - g.w0 + 1, w = first + g.w0 - 1 + Math.min(n - 1, Math.floor(((t - g.t0) / (g.t1 - g.t0)) * n))
        if (w !== player.word) { player.word = w; emit() }
      }
    }
    const loop = () => { tick(); if (my === token) raf = requestAnimationFrame(loop) }
    const poll = setInterval(tick, 200) // يعمل حتى لو توقفت الإطارات والشاشة مطفأة
    el.onended = end; el.onerror = () => { end(); no(new Error('audio')) }
    el.play().then(loop, (e) => { end(); no(e) })
  })
}
export function stop() { token++; A.forEach((x) => x.pause()); if (player.on) { player.on = player.paused = false; player.i = player.word = -1; emit() } }
export function toggle() {
  if (!player.on) return
  player.paused = !player.paused
  player.paused ? A[cur].pause() : A[cur].play().catch(() => {}); emit()
}
export async function playRange(from, to, { repeatAyah = S.repeatAyah, repeatRange = S.repeatRange, start = from } = {}) {
  stop(); unlock(); const my = ++token, r = S.reciter
  Object.assign(player, { on: true, paused: false, from, to, i: start, word: -1 }); emit()
  session()
  try {
    for (let n = 0; n < repeatRange; n++) for (let i = n ? from : start; i <= to; i++) for (let k = 0; k < repeatAyah; k++) {
      Object.assign(player, { i, word: -1 }); emit()
      const nx = i < to ? i + 1 : from
      await playOne(r, i, my, { rate: S.rate }).then(() => {
        if (my === token && repeatAyah === 1 && nx !== i) { load(A[1 - cur], r, nx).catch(() => {}); }
      })
      if (my !== token) return
      if (S.gap) await wait(S.gap * A[cur].duration * 1000 || 0)
      while (player.paused && my === token) await wait(150)
      if (my !== token) return
      if (repeatAyah === 1) cur = 1 - cur
    }
    if (my === token) stop()
  } catch (e) { if (my === token) { stop(); throw e } }
}
export const skip = (d) => { if (!player.on) return; const i = player.i + d; if (i >= 0 && i < Q.ayahs) return playRange(Math.min(player.from, i), Math.max(player.to, i), { start: i }) }
/** حدود التصحيح: من الوقف السابق إلى الوقف التالي حول الكلمة، أو الكلمة، أو الآية */
export async function correction(pos, i, how = S.fixPlay, voice = S.fixVoice) {
  stop(); unlock(); const my = ++token
  const first = ayahStart(i), end = ayahEnd(i), segs = await segments(voice, i)
  let t0 = 0, t1 = Infinity
  if (segs.length && how !== 'ayah') {
    let a = pos, b = pos
    if (how === 'phrase') {
      while (a > first && !hasWaqf(a - 1) && pos - a < 8) a--
      while (b < end - 1 && !hasWaqf(b) && b - pos < 8) b++
    }
    const w0 = a - first + 1, w1 = b - first + 1
    const g = segs.filter((x) => x.w1 >= w0 && x.w0 <= w1)
    if (g.length) { t0 = w0 === 1 ? 0 : Math.max(0, g[0].t0 - 0.06); t1 = w1 === end - first ? Infinity : g.at(-1).t1 + 0.05 }
  }
  Object.assign(player, { on: true, paused: false, i, from: i, to: i, word: -1, fix: true })
  try { await playOne(voice, i, my, { t0, t1 }) } finally { player.fix = false; if (my === token) stop() }
  return my === token - 1
}
/** تنبيه صوتي قصير محفوظ داخل التطبيق (حسبك، أعد، أحسنت) */
export async function say(name) {
  stop(); unlock(); const my = ++token, el = A[cur]
  delete el.dataset.k; el.playbackRate = 1; el.src = `./voice/${name}.mp3`
  await new Promise((ok) => {
    const end = () => { clearInterval(p); clearTimeout(t); el.onended = el.onerror = null; ok() }
    const p = setInterval(() => my !== token && end(), 100), t = setTimeout(end, 9000)
    el.onended = el.onerror = end; el.play().catch(end)
  })
  return my === token
}
let sleepT
export function sleepAt(min) { clearTimeout(sleepT); sleepT = 0; if (min) sleepT = setTimeout(stop, min * 60000) }
function session() {
  try { navigator.audioSession && (navigator.audioSession.type = 'playback') } catch {}
  if (!('mediaSession' in navigator)) return
  const h = (k, f) => { try { navigator.mediaSession.setActionHandler(k, f) } catch {} }
  h('play', toggle); h('pause', toggle); h('nexttrack', () => skip(1)); h('previoustrack', () => skip(-1))
}
export function mediaTitle(title) { try { navigator.mediaSession.metadata = new MediaMetadata({ title, artist: RECITERS[S.reciter].n }) } catch {} }
// ---- التنزيل
const active = new Map()
export const downloading = (r, s) => active.get(dlKey(r, s))
export async function download(r, s, onp) {
  const k = dlKey(r, s); if (active.has(k)) return
  const st = { done: 0, total: Q.S[s - 1][3], cancel: false }; active.set(k, st)
  const list = Array.from({ length: st.total }, (_, x) => x + 1); let fail = null
  try {
    if (native) await Filesystem.mkdir({ directory: Directory.Data, path: `audio/${r}`, recursive: true }).catch(() => {})
    const uri = native && (await Filesystem.getUri({ directory: Directory.Data, path: 'audio' })).uri
    const cache = !native && (await caches.open('rattil-audio'))
    await Promise.all([0, 1, 2, 3].map(async () => {
      while (list.length && !st.cancel && !fail) {
        const a = list.shift(), url = remote(r, ayahIndex(s, a))
        try {
          if (native) await FileTransfer.downloadFile({ url, path: `${uri}/${r}/${file(s, a)}` })
          else { const res = await fetch(url); if (!res.ok) throw new Error(res.status); await cache.put(url, res) }
        } catch (e) { fail = e; return }
        st.done++; onp?.(st)
      }
    }))
    if (fail) throw fail
    if (!st.cancel) { S.downloads[k] = 1; save() }
  } finally { active.delete(k); onp?.(st) }
}
export async function removeDownload(r, s) {
  for (let a = 1; a <= Q.S[s - 1][3]; a++) {
    if (native) await Filesystem.deleteFile({ directory: Directory.Data, path: `audio/${r}/${file(s, a)}` }).catch(() => {})
    else await (await caches.open('rattil-audio')).delete(remote(r, ayahIndex(s, a)))
  }
  delete S.downloads[dlKey(r, s)]; save()
}
