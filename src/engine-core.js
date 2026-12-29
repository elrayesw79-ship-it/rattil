// يغلّف محرك Tilawa: تحميل النموذج، وجلسة واحدة نشطة. يعمل داخل Worker أو في الصفحة نفسها.
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'
import { createTilawa, loadWebModel } from '@tilawa/core/web'
import { MODEL_REGISTRY, memoryStorage, withBase } from '@tilawa/core'

export function createHost(post) {
  let tilawa, session, sid = 0
  const api = {
    async init({ base, app, bundled }) {
      const wasmPaths = { wasm: new URL(wasmUrl, app).href }
      if (bundled) { // النموذج داخل التطبيق: لا حاجة للشبكة
        const reference = await (await fetch(base + 'reference/ref-v6-45.json')).json()
        const model = await loadWebModel({ tier: 'lite', registry: withBase(MODEL_REGISTRY, base), storage: memoryStorage(), wasmPaths })
        tilawa = await createTilawa({ reference, model, telemetry: false })
      } else tilawa = await createTilawa({ assetBase: base, wasmPaths, telemetry: false, onProgress: (p) => post({ type: 'progress', stage: p.stage, f: p.fraction }) })
      post({ type: 'ready' })
    },
    start({ id, passage, policy }) {
      session?.dispose(); sid = id
      const s = (session = tilawa.startMemorization(passage, policy))
      s.subscribe((e) => {
        if (id !== sid || e.type === 'capabilities') return
        post(e.type === 'position'
          ? { type: 'pos', id, state: e.state, word: e.observed[0]?.word ?? null }
          : { type: 'check', id, key: e.id, state: e.state, cls: e.errorClass, due: !!e.due, word: e.location, conf: e.confidence, exp: e.expected, obs: e.observed })
      })
      post({ type: 'started', id })
    },
    pcm({ id, data, rate }) {
      if (id !== sid || session?.state !== 'active') return
      session.pushAudio(data, rate).catch((e) => id === sid && e.name !== 'SessionEndedError' && post({ type: 'error', message: String(e.message || e) }))
    },
    async end({ id }) { if (id === sid && session) { await session.end().catch(() => {}); post({ type: 'ended', id }) } },
    drop() { sid = -1; session?.dispose(); session = null },
  }
  return async (m) => { try { await api[m.cmd](m) } catch (e) { post({ type: 'error', fatal: m.cmd === 'init', message: String(e?.cause?.message || e?.message || e) }) } }
}
