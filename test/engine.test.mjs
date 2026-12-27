// يقيس محرك التصحيح على صوت الشيخ الحصري: تلاوة سليمة، ثم التلاوة نفسها بعد حذف كلمة أو إبدالها.
// يحتاج: npm run model، و ffmpeg، واتصالًا بالإنترنت.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createTilawa } from '@tilawa/core/node'
const RATE = 16000, pad = (n) => String(n).padStart(3, '0')
async function ayah(s, a) {
  const r = await fetch(`https://everyayah.com/data/Husary_64kbps/${pad(s)}${pad(a)}.mp3`); if (!r.ok) throw new Error('audio ' + r.status)
  const b = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', String(RATE), '-f', 'f32le', 'pipe:1'], { input: Buffer.from(await r.arrayBuffer()), maxBuffer: 1 << 28 })
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - (b.length % 4)))
}
const seg = (s, a) => { const f = JSON.parse(readFileSync(`public/data/timing/husary/${s}.json`))[a - 1], o = []; for (let i = 0; i < f.length; i += 4) o.push({ w0: f[i], w1: f[i + 1], t0: f[i + 2] / 1000, t1: f[i + 3] / 1000 }); return o }
const join = (l) => { const o = new Float32Array(l.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of l) { o.set(x, p); p += x.length } return o }
const cut = (x, t0, t1) => x.slice(Math.round(t0 * RATE), Math.round(t1 * RATE))
const engine = await createTilawa({ telemetry: false })
async function run(s, from, to, pcm) {
  const q = engine.startMemorization({ surah: s, fromAyah: from, toAyah: to }, { confirm: { after: 'next-word' } }); let last = null
  q.subscribe((e) => { if (e.type === 'position' && e.state === 'locked' && e.observed[0]) last = e.observed[0].word })
  for (let i = 0; i < pcm.length; i += 4096) await q.pushAudio(pcm.subarray(i, i + 4096), RATE)
  await q.end(); return { last, bad: q.mistakes().map((m) => `${m.errorClass} ${m.location.ayah}:${m.location.word}`) }
}
let clean = 0, falseN = 0, total = 0, caught = 0
for (const [s, from, to] of [[1, 1, 7], [36, 1, 12], [67, 1, 6], [112, 1, 4], [2, 255, 257]]) {
  const A = []; for (let a = from; a <= to; a++) A.push(await ayah(s, a))
  const ok = await run(s, from, to, join(A)); clean++; falseN += ok.bad.length
  console.log(`سليمة ${s}:${from}-${to} وصل إلى ${ok.last?.ayah}:${ok.last?.word}، إنذارات: ${ok.bad.join('، ') || 'لا شيء'}`)
  { // ترك آية كاملة
    const r = await run(s, from, to, join(A.filter((_, k) => k !== 1))), hit = r.bad.some((m) => +m.split(' ')[1].split(':')[0] === from + 1)
    total++; caught += hit; console.log(`  ترك الآية ${s}:${from + 1} -> ${hit ? 'كُشف' : 'لم يُكشف'} [${r.bad.join('، ')}]`)
  }
  for (let a = from; a <= Math.min(to, from + 3); a++) {
    const g = seg(s, a); if (g.length < 4) continue
    const k = Math.floor(g.length / 2), x = g[k], y = g[0], pcm = A[a - from]
    for (const [name, mid] of [['حذف', new Float32Array(0)], ['إبدال', cut(pcm, y.t0, y.t1)]]) {
      const B = [...A]; B[a - from] = join([cut(pcm, 0, x.t0), mid, pcm.slice(Math.round(x.t1 * RATE))])
      const r = await run(s, from, to, join(B)), hit = r.bad.some((m) => { const [ay, w] = m.split(' ')[1].split(':').map(Number); return ay === a && Math.abs(w - x.w0) <= 1 })
      total++; caught += hit; console.log(`  ${name} كلمة ${s}:${a}:${x.w0} -> ${hit ? 'كُشف' : 'لم يُكشف'} [${r.bad.join('، ')}]`)
    }
  }
}
console.log(`\nالخلاصة: كُشف ${caught} من ${total} خطأ مصطنع، و${falseN} إنذار خاطئ في ${clean} مقاطع سليمة`)
await engine.dispose()
if (caught / total < 0.6 || falseN > 3) process.exitCode = 1
