// تخزين محلي بسيط: localStorage مع نسخة احتياطية في Preferences على الهاتف (قد يمسح iOS تخزين الويب).
import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'

const KEY = 'rattil.v1'
const DEFAULTS = {
  page: 1, ayah: null,
  theme: 'auto', view: 'page', fontSize: 28, reciter: 'husary',
  rate: 1, repeatAyah: 1, repeatRange: 1, gap: 0,
  fixMode: 'instant',      // instant: كالشيخ، يوقف ولا يمرّر الآية حتى تصح | quiet: يلوّن دون مقاطعة
  fixPlay: 'ayah',         // ما يتلوه الحصري في المرة الثانية: ayah | phrase | word
  fixVoice: 'husary',      // husary | muallim
  level: 'pron',           // ما يوقف عنده: words | pron (الحركات والحروف) | tajweed
  hide: false, micTip: false,
  tafsir: 'muyassar', awake: true, trans: '',
  lang: '', accepted: false,
  bookmarks: [], notes: {}, khatmas: [], mistakes: {}, dhikr: {}, downloads: {}, sessions: [],
}
export const S = { ...structuredClone(DEFAULTS), ver: 1 }
export const native = Capacitor.isNativePlatform()

export async function loadStore() {
  let raw = null
  try { raw = localStorage.getItem(KEY) } catch {}
  if (!raw && native) { try { raw = (await Preferences.get({ key: KEY })).value } catch {} }
  if (raw) { try { Object.assign(S, JSON.parse(raw)) } catch {} }
  if (S.ver < 2) { S.fixPlay = 'ayah'; S.ver = 2 } // الإصدار الأول كان يُسمع ما بين وقفين
  if (S.ver < 3) { S.fixMode = 'instant'; S.ver = 3 } // صار التوقف يشمل النطق
}
let t
export function save(patch) {
  if (patch) Object.assign(S, patch)
  clearTimeout(t); t = setTimeout(flush, 250)
}
export function flush() {
  clearTimeout(t)
  const raw = JSON.stringify(S)
  try { localStorage.setItem(KEY, raw) } catch {}
  if (native) Preferences.set({ key: KEY, value: raw }).catch(() => {})
}
export const exportData = () => JSON.stringify({ app: 'rattil', v: 1, data: S })
export function importData(text) {
  const o = JSON.parse(text)
  if (o.app !== 'rattil' || typeof o.data !== 'object') throw new Error('format')
  for (const k of Object.keys(DEFAULTS)) if (k in o.data && k !== 'downloads') S[k] = o.data[k]
  flush()
}
addEventListener('pagehide', flush)
document.addEventListener('visibilitychange', () => document.hidden && flush())
