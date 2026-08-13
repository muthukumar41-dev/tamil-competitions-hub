import en from './en'
import ta from './ta'

export const LANG_KEY = 'tch_lang'
export const SUPPORTED_LANGS = ['en', 'ta']

const dictionaries = { en, ta }

export function normalizeLang(lang) {
  return lang === 'ta' ? 'ta' : 'en'
}

export function getDictionary(lang) {
  return dictionaries[normalizeLang(lang)] || en
}

export function translate(lang, key, vars = {}) {
  const dict = getDictionary(lang)
  let text = dict[key] ?? en[key] ?? key
  Object.entries(vars).forEach(([k, v]) => {
    text = text.replaceAll(`{{${k}}}`, String(v ?? ''))
  })
  return text
}

export function readStoredLanguage() {
  try {
    const stored = localStorage.getItem(LANG_KEY)
    return normalizeLang(stored || 'en')
  } catch {
    return 'en'
  }
}

export function writeStoredLanguage(lang) {
  try {
    localStorage.setItem(LANG_KEY, normalizeLang(lang))
  } catch {
    /* ignore */
  }
}
