// جسر الصفحة إلى المحرك + التقاط الميكروفون.
let send, ready, onmsg = () => {}, prog = () => {}
export const setHandlers = (m, p) => { onmsg = m; prog = p ?? prog }
export function boot() {
  return (ready ??= new Promise((ok, no) => {
    const app = new URL('./', location.href).href
    const init = { cmd: 'init', app, base: __MODEL_BUNDLED__ ? app + 'tilawa/' : 'https://tilawa.dev/v6/', bundled: __MODEL_BUNDLED__ }
    const got = (m) => {
      if (m.type === 'ready') ok()
      else if (m.type === 'progress') prog(m)
      else if (m.type === 'error' && m.fatal) { ready = null; no(new Error(m.message)) }
      else onmsg(m)
    }
    const inline = async () => { const { createHost } = await import('./engine-core.js'); const h = createHost(got); send = (m) => h(m); send(init) }
    try {
      const w = new Worker(new URL('./engine.worker.js', import.meta.url), { type: 'module' })
      w.onmessage = (e) => got(e.data)
      w.onerror = (e) => { e.preventDefault?.(); w.terminate(); inline().catch(no) } // بعض المتصفحات لا تشغّل Worker هنا
      send = (m, t) => w.postMessage(m, t ?? []); send(init)
    } catch { inline().catch(no) }
  }))
}
let id = 0, stream, ctx, open = false, level = () => {}
export const onLevel = (f) => (level = f)
const TAP = `registerProcessor('tap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(4096);this.n=0}
process(i){const c=i[0]&&i[0][0];if(c)for(let k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===4096){this.port.postMessage(this.b.slice(0));this.n=0}}return true}})`
export async function openMic() {
  if (stream?.active && ctx?.state !== 'closed') { await ctx.resume(); return }
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('mic-unavailable')
  try { navigator.audioSession && (navigator.audioSession.type = 'play-and-record') } catch {}
  ctx = new AudioContext(); ctx.resume().catch(() => {})
  const c = ctx
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
  } catch (e) { c.close(); throw new Error(e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'mic-denied' : 'mic-unavailable') }
  const url = URL.createObjectURL(new Blob([TAP], { type: 'application/javascript' }))
  await c.audioWorklet.addModule(url); URL.revokeObjectURL(url)
  const tap = new AudioWorkletNode(c, 'tap'), mute = c.createGain(); mute.gain.value = 0
  c.createMediaStreamSource(stream).connect(tap); tap.connect(mute).connect(c.destination)
  tap.port.onmessage = ({ data }) => {
    if (!open) return
    let e = 0; for (const v of data) e += v * v
    level(Math.min(1, Math.max(0, (10 * Math.log10(e / data.length + 1e-10) + 60) / 45)))
    send({ cmd: 'pcm', id, data, rate: c.sampleRate }, [data.buffer])
  }
}
export function closeMic() { open = false; stream?.getTracks().forEach((t) => t.stop()); ctx?.close().catch(() => {}); stream = ctx = null }
export function listen(passage, policy) { send({ cmd: 'start', id: ++id, passage, policy }); open = true; return id }
export const pause = () => { open = false; level(0) }
export const resume = () => { open = true }
export const drop = () => { open = false; level(0); send?.({ cmd: 'drop' }) }
export const finish = () => { open = false; level(0); send({ cmd: 'end', id }) }
