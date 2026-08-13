import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { normalizeLang, readStoredLanguage, translate, writeStoredLanguage } from '../i18n/i18n'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => readStoredLanguage())

  const setLanguage = useCallback((next) => {
    const lang = normalizeLang(next)
    setLanguageState(lang)
    writeStoredLanguage(lang)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language === 'ta' ? 'ta' : 'en'
  }, [language])

  const t = useCallback((key, vars) => translate(language, key, vars), [language])

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
      isTamil: language === 'ta',
    }),
    [language, setLanguage, t],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}

export function useTranslation() {
  const { t, language, setLanguage, isTamil } = useLanguage()
  return { t, language, setLanguage, isTamil }
}
