import { useTranslation } from '../context/LanguageContext'

export default function TamilThumbnail() {
  const { t } = useTranslation()
  return (
    <div
      className="w-full h-full flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #C62828 0%, #8E1919 100%)' }}
    >
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-10 bg-white" />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full opacity-10 bg-white" />
      <div className="absolute top-1/2 left-4 w-3 h-3 rounded-full opacity-20 bg-white" />
      <div className="absolute bottom-6 right-8 w-2 h-2 rounded-full opacity-20 bg-white" />
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="68" width="76" height="12" rx="3" fill="white" fillOpacity="0.25" />
        <rect x="34" y="48" width="28" height="20" rx="2" fill="white" fillOpacity="0.35" />
        <rect x="10" y="56" width="22" height="12" rx="2" fill="white" fillOpacity="0.25" />
        <rect x="64" y="58" width="22" height="10" rx="2" fill="white" fillOpacity="0.25" />
        <path d="M44 30 Q44 44 48 46 Q52 44 52 30 Z" fill="white" fillOpacity="0.9" />
        <rect x="46" y="44" width="4" height="5" fill="white" fillOpacity="0.9" />
        <rect x="43" y="48" width="10" height="2.5" rx="1.25" fill="white" fillOpacity="0.9" />
        <path d="M44 33 Q39 33 39 37 Q39 41 44 40" stroke="white" strokeOpacity="0.9" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path d="M52 33 Q57 33 57 37 Q57 41 52 40" stroke="white" strokeOpacity="0.9" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <text x="22" y="52" textAnchor="middle" dominantBaseline="middle" fill="white" fillOpacity="0.7" fontSize="10">★</text>
        <text x="74" y="54" textAnchor="middle" dominantBaseline="middle" fill="white" fillOpacity="0.7" fontSize="10">★</text>
        <text x="48" y="22" textAnchor="middle" dominantBaseline="middle" fill="white" fillOpacity="0.5" fontSize="8">✦</text>
      </svg>
      <div className="absolute bottom-3 left-0 right-0 text-center">
        <span className="text-white/70 text-xs font-medium tracking-widest uppercase">{t('competition')}</span>
      </div>
    </div>
  )
}
