// ينزّل نموذج التعرّف على التلاوة (Tilawa v6، رخصة MIT) إلى public/tilawa ليُحزم داخل التطبيق، مع التحقق من البصمة.
import { createHash } from 'node:crypto'
import { mkdir, writeFile, readFile, copyFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { MODEL_REGISTRY as R } from '@tilawa/core'
const out = 'public/tilawa', src = process.env.TILAWA_BASE ?? 'https://tilawa.dev/v6/'
const files = [R.tiers.find((t) => t.tier === 'lite'), R.verifier]
for (const f of files) {
  const rel = f.base + (f.file ?? f.manifest.file), to = join(out, rel)
  const ok = (b) => createHash('sha256').update(b).digest('hex') === f.sha256
  if (await readFile(to).then(ok, () => false)) { console.log('موجود', rel); continue }
  const res = await fetch(src + rel); if (!res.ok) throw new Error(`${res.status} ${src + rel}`)
  const b = Buffer.from(await res.arrayBuffer()); if (!ok(b)) throw new Error('بصمة غير مطابقة: ' + rel)
  await mkdir(dirname(to), { recursive: true }); await writeFile(to, b); console.log('نُزّل', rel, b.length)
}
await mkdir(join(out, 'reference'), { recursive: true })
await copyFile('node_modules/@tilawa/core/assets/ref-v6-45.json', join(out, 'reference/ref-v6-45.json'))
