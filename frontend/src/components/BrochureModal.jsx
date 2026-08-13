import { IconCalendar, IconClock, IconDownload, IconMapPin, IconX } from './icons'
import { formatDate, formatTime } from '../utils/format'
import { brochureDownloadUrl, brochureViewUrl } from '../services/competitionService'
import { useTranslation } from '../context/LanguageContext'
import { useLocalizedLabel } from '../hooks/useLocalizedLabel'

function isPdf(competition) {
  const type = (competition.brochureType || competition.brochureContentType || '').toLowerCase()
  const name = (competition.brochureOriginalName || '').toLowerCase()
  if (type === 'pdf' || type.includes('pdf')) return true
  if (type === 'image' || type.startsWith('image/')) return false
  return name.endsWith('.pdf')
}

export default function BrochureModal({ competition, onClose }) {
  const { t } = useTranslation()
  const { districtLabel } = useLocalizedLabel()
  const id = competition.competitionId ?? competition.id
  const name = competition.competitionName ?? competition.name
  const district = districtLabel(competition)
  const viewUrl = competition.brochureUrl || brochureViewUrl(id)
  const downloadUrl = competition.brochureDownloadUrl || brochureDownloadUrl(id)
  const pdf = isPdf(competition)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h3 className="font-semibold text-gray-900 text-lg leading-tight">{name}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{district}</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
            <IconX />
          </button>
        </div>
        <div className="p-5">
          <div className="rounded-xl overflow-hidden bg-gray-50 mb-5" style={{ height: 360 }}>
            {pdf ? (
              <iframe title={`${name} brochure`} src={viewUrl} className="w-full h-full border-0" />
            ) : (
              <img
                src={viewUrl}
                alt={`${name} brochure`}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm mb-5">
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-gray-500 mb-1"><IconCalendar /><span>{t('date')}</span></div>
              <p className="font-medium text-gray-900 text-xs">{formatDate(competition.date)}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-gray-500 mb-1"><IconClock /><span>{t('time')}</span></div>
              <p className="font-medium text-gray-900 text-xs">{formatTime(competition.time)}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-gray-500 mb-1"><IconMapPin /><span>{t('venue')}</span></div>
              <p className="font-medium text-gray-900 text-xs line-clamp-2">{competition.venue}</p>
            </div>
          </div>
          <a
            href={downloadUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-white transition-all active:scale-95"
            style={{ background: '#C62828' }}
          >
            <IconDownload />
            {t('downloadBrochure')}
          </a>
        </div>
      </div>
    </div>
  )
}
