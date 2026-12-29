// متى يوقف البرنامج القارئ؟ قاعدة واحدة يستعملها التطبيق واختبار الدقة معًا.
// words: الكلمات | pron: ومعها الحركات والحروف والشدة | tajweed: ومعها المدود والغنة والقلقلة والتفخيم
const WORDS = ['wrong_word', 'omitted_word', 'added_word', 'skipped_passage']
const PAIRS = ['h_ha', 'ain_hamza', 'sad_sin', 'dad_dal', 'ta_ta', 'qaf_kaf', 'dhal_zay', 'tha_sin', 'zha_dhal', 'kha_ha', 'shin_sin'].map((x) => 'consonant_' + x)
const PRON = ['short_vowel', 'long_vowel', ...PAIRS, 'consonant_other', 'missing_shadda']
export const policy = (level) => (level === 'words' ? false : level === 'tajweed' ? true : { classes: PRON })
/** موضع الإبدال إن كان المسموع يخالف الصواب في صوت واحد فقط، وإلا −1. يستبعد أخطاء تقطيع الكلمات */
export function swapAt(exp = '', obs = '') {
  const a = [...exp], b = [...obs]; if (a.length !== b.length) return -1
  const d = a.flatMap((c, i) => (c === b[i] ? [] : [i])); return d.length === 1 ? d[0] : -1
}
/** المسموع يحوي حروف الكلمة متتابعة، أي أن المحرك يحكم على الكلمة نفسها لا على جارتها */
const inside = (exp = '', obs = '') => { const c = (s) => s.replace(/[aiuāīū]/g, ''); return c(obs).includes(c(exp)) }
/** شدة أول الكلمة من الإدغام مثل «طِبَاقٗا مَّا»: تسقط إذا وقف القارئ قبلها، وهذا صواب */
const fromJoin = (w = '') => /^[\u0621-\u064a][\u064b-\u0650]*\u0651/.test(w) && (w.match(/\u0651/g) ?? []).length === 1
export function stops(e, level) {
  const { cls, state, conf = 1 } = e, sure = state === 'confirmed'
  if (WORDS.includes(cls)) return sure || !!e.due
  if (level === 'words') return false
  // همزة الوصل: في الوصل يأخذ أولها حركة ما قبلها، مثل «أَحَدٌ ٱللَّهُ» تُقرأ «أحدُنِ اللهُ»، فلا يُحاسب عليه القارئ
  if (e.text?.startsWith('ٱ') && swapAt(e.exp, e.obs) >= 0 && swapAt(e.exp, e.obs) <= 1) return false
  if (cls === 'short_vowel') return sure && swapAt(e.exp, e.obs) >= 0
  if (PAIRS.includes(cls)) return sure || (state === 'uncertain' && conf >= 0.8)
  if (cls === 'consonant_other') return sure && conf >= 0.9 && swapAt(e.exp, e.obs) >= 0
  if (cls === 'long_vowel') return sure
  if (cls === 'missing_shadda') return sure && conf >= 0.9 && inside(e.exp, e.obs) && !fromJoin(e.text)
  return level === 'tajweed' && sure && conf >= 0.8
}
const V = { a: 'فتحة', i: 'كسرة', u: 'ضمة', ā: 'ألف مد', ī: 'ياء مد', ū: 'واو مد' }
const L = { ɫ: 'لام مفخمة', ʀ: 'راء مفخمة', ŋ: 'نون مخفاة', ɱ: 'ميم مخفاة', Q: 'ق', T: 'ط', B: 'ب', J: 'ج', D: 'د', ء: 'همزة' }
/** «سمعت ضمة والصواب فتحة» */
export function detail({ exp, obs }) {
  const i = swapAt(exp, obs); if (i < 0) return ''
  const n = (c) => V[c] ?? L[c] ?? `«${c}»`; return `سمعت ${n([...obs][i])} والصواب ${n([...exp][i])}`
}
