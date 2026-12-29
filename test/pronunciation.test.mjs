// كم مرة يوقف البرنامج قارئًا مصيبًا، وكم خطأ في الحركات والحروف يكشف؟
// الخطأ يُصنع بتغيير حركة أو حرف في النص المرجعي، فتصير التلاوة الصحيحة مخالفة له في ذلك الموضع وحده.
// AUDIO: قالب رابط الملفات {r} القارئ، {s} السورة، {a} الآية. ASSETS: عنوان النموذج.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createTilawa } from '@tilawa/core/node'
import { stops, policy } from '../src/judge.js'
const RAW = readFileSync('node_modules/@tilawa/core/assets/ref-v6-45.json', 'utf8'), level = process.env.LEVEL ?? 'pron'
const URL_ = process.env.AUDIO ?? 'https://everyayah.com/data/{r}/{s}{a}.mp3', pad = (n) => String(n).padStart(3, '0')
const RECITERS = (process.env.RECITERS ?? 'Husary_64kbps,Husary_Muallim_128kbps,Minshawy_Murattal_128kbps,Abdul_Basit_Murattal_64kbps,Alafasy_64kbps').split(',')
const SETS = [[1, 7], [36, 20], [67, 20], [78, 25], [91, 15], [93, 11], [108, 3], [112, 4], [113, 5], [114, 6]]
const PHONE = 'aecho=0.8:0.6:35|60:0.25|0.15,highpass=f=180,lowpass=f=3800[a];anoisesrc=c=pink:a=0.02:r=16000[n];[a][n]amix=inputs=2:duration=first:normalize=0'
const pcmOf = (args, input) => { const b = execFileSync('ffmpeg', ['-loglevel', 'error', ...args, '-ac', '1', '-ar', '16000', '-f', 'f32le', 'pipe:1'], { input, maxBuffer: 1 << 29 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }
const join = (l) => { const o = new Float32Array(l.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of l) { o.set(x, p); p += x.length } return o }
async function audio(r, s, n) {
  const l = []; for (let a = 1; a <= n; a++) { const u = URL_.replace('{r}', r).replace('{s}', pad(s)).replace('{a}', pad(a)), q = await fetch(u); if (!q.ok) throw new Error(q.status + ' ' + u); l.push(pcmOf(['-i', 'pipe:0'], Buffer.from(await q.arrayBuffer()))) }
  return pcmOf(['-f', 'f32le', '-ar', '16000', '-ac', '1', '-i', 'pipe:0', '-filter_complex', '[0]' + PHONE], Buffer.from(join(l).buffer))
}
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, pick = (a) => a[Math.floor(rnd() * a.length)]
const SWAP = { ص: 'س', س: 'ص', ح: 'ه', ه: 'ح', ع: 'ء', ط: 'ت', ت: 'ط', ق: 'ك', ك: 'ق', ذ: 'ز', ث: 'س', ض: 'د' }
function mutate(e) {
  const t = e[1], o = []
  for (let i = 1; i < t.length; i++) if ('aiu'.includes(t[i]) && !(e[0].startsWith('ٱ') && i < 2)) o.push(['حركة', i, pick([...'aiu'].filter((v) => v !== t[i]))])
  for (let i = 0; i < t.length; i++) if (SWAP[t[i]]) o.push(['حرف', i, SWAP[t[i]]])
  if (!o.length) return null
  const k = pick([...new Set(o.map((x) => x[0]))]), [, i, c] = pick(o.filter((x) => x[0] === k)), n = structuredClone(e); n[1] = t.slice(0, i) + c + t.slice(i + 1)
  for (const z of [7, 8]) if (Array.isArray(n[z])) n[z] = n[z].map((v) => { const j = i + (v.endsWith(t.slice(0, -1)) ? v.length - t.length + 1 : 0); return v[j] === t[i] ? v.slice(0, j) + c + v.slice(j + 1) : v })
  return [k, n]
}
async function run(ref, s, n, pcm) {
  const T = await createTilawa({ telemetry: false, reference: ref, ...(process.env.ASSETS && { assetBase: process.env.ASSETS }) }), text = new Map(ref.packedAyahs.filter((a) => a[0] === s).map((a) => [a[1], a[2]]))
  const q = T.startMemorization({ surah: s, fromAyah: 1, toAyah: n }, { confirm: { after: 'next-word' }, pronunciation: policy(level) }), out = new Map()
  q.subscribe((e) => {
    if (e.type !== 'checker') return; const w = e.location
    if (stops({ cls: e.errorClass, state: e.state, due: e.due, conf: e.confidence, exp: e.expected, obs: e.observed, text: ref.dict[text.get(w.ayah)[w.word - 1]][0] }, level)) out.set(`${w.ayah}:${w.word}`, `${e.errorClass} ${e.expected ?? ''}>${e.observed ?? ''} ${e.confidence.toFixed(2)}`)
  })
  for (let i = 0; i < pcm.length; i += 3200) await q.pushAudio(pcm.subarray(i, i + 3200), 16000)
  await q.end(); await T.dispose(); return out
}
let falses = 0, mins = 0; const C = {}
for (const r of RECITERS) {
  let f = 0, m = 0
  for (const [s, n] of SETS) {
    let pcm; try { pcm = await audio(r, s, n) } catch (e) { console.log('تُخطّى', r, s, e.message); continue }
    const ref = JSON.parse(RAW), bad = await run(ref, s, n, pcm); m += pcm.length / 960000; f += bad.size
    for (const [k, v] of bad) console.log(`  إيقاف خاطئ ${r} ${s}:${k} ${v}`)
    if (r !== RECITERS[0]) continue
    const pl = new Map(); let c = 3
    for (const a of ref.packedAyahs) if (a[0] === s && a[1] <= n) for (let w = 0; w < a[2].length; w++) if (--c <= 0) { const x = mutate(ref.dict[a[2][w]]); if (!x) continue; ref.dict.push(x[1]); a[2][w] = ref.dict.length - 1; pl.set(`${a[1]}:${w + 1}`, x[0]); c = 6 }
    const hit = await run(ref, s, n, pcm); for (const [k, t] of pl) { const z = (C[t] ??= { n: 0, ok: 0 }); z.n++; z.ok += hit.has(k); if (!hit.has(k)) console.log('  لم يُكشف', s + ':' + k, t) }
  }
  console.log(`${r}: ${f} إيقاف خاطئ في ${m.toFixed(1)} دقيقة`); falses += f; mins += m
}
console.log(`\nالخلاصة (${level}، صوت بجودة الهاتف): ${falses} إيقاف خاطئ في ${mins.toFixed(0)} دقيقة. ${Object.entries(C).map(([k, v]) => `${k}: كُشف ${v.ok} من ${v.n}`).join('، ')}`)
