import { useTranslation } from '../context/LanguageContext'

/** Localized district / state label from API payloads or district objects. */
export function useLocalizedLabel() {
  const { t, language } = useTranslation()

  function districtLabel(item) {
    if (!item) return ''
    if (item.competitionScope === 'State') return t('stateLevel')
    if (language === 'ta') {
      return item.nameTamil
        || item.districtNameTamil
        || item.districtName
        || item.nameEnglish
        || item.districtNameEnglish
        || ''
    }
    return item.nameEnglish
      || item.districtNameEnglish
      || item.districtName
      || item.nameTamil
      || item.districtNameTamil
      || ''
  }

  function statusLabel(status) {
    if (status === 'Active') return t('active')
    if (status === 'Inactive') return t('inactive')
    return status || ''
  }

  return { districtLabel, statusLabel, language, t }
}
