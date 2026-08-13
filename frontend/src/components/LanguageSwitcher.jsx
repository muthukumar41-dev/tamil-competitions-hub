import { useTranslation } from '../context/LanguageContext'

export default function LanguageSwitcher({ className = '' }) {
  const { language, setLanguage, t } = useTranslation()

  return (
    <div
      className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium select-none ${className}`}
      role="group"
      aria-label={t('language')}
    >
      <span aria-hidden="true" className="text-gray-400">🌐</span>
      <button
        type="button"
        onClick={() => setLanguage('ta')}
        className="px-1.5 py-0.5 rounded transition-colors"
        style={language === 'ta'
          ? { color: '#C62828', fontWeight: 700 }
          : { color: '#6B7280' }}
        aria-pressed={language === 'ta'}
      >
        {t('tamil')}
      </button>
      <span className="text-gray-300">|</span>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className="px-1.5 py-0.5 rounded transition-colors"
        style={language === 'en'
          ? { color: '#C62828', fontWeight: 700 }
          : { color: '#6B7280' }}
        aria-pressed={language === 'en'}
      >
        {t('english')}
      </button>
    </div>
  )
}
