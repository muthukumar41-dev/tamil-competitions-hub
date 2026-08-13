import { IconCalendar, IconClock, IconDownload, IconEye, IconMapPin } from './icons'
import TamilThumbnail from './TamilThumbnail'
import { formatDate, formatTime } from '../utils/format'
import { brochureDownloadUrl } from '../services/competitionService'
import { useTranslation } from '../context/LanguageContext'
import { useLocalizedLabel } from '../hooks/useLocalizedLabel'

export default function CompetitionCard({ competition, onView }) {
  const { t } = useTranslation()
  const { districtLabel } = useLocalizedLabel()
  const id = competition.competitionId ?? competition.id
  const name = competition.competitionName ?? competition.name
  const district = districtLabel(competition)
  const downloadHref = competition.brochureDownloadUrl || brochureDownloadUrl(id)

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      <div className="relative overflow-hidden" style={{ height: 160 }}>
        <TamilThumbnail />
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 text-sm leading-snug mb-1">{name}</h3>
        <span
          className="self-start text-xs font-semibold px-2 py-0.5 rounded-full mb-3"
          style={{ background: '#FFEBEE', color: '#C62828' }}
        >
          {district}
        </span>
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-2 text-gray-500 text-xs">
            <IconCalendar />
            <span>{formatDate(competition.date)}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-500 text-xs">
            <IconClock />
            <span>{formatTime(competition.time)}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-500 text-xs">
            <IconMapPin />
            <span className="line-clamp-2">{competition.venue}</span>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={onView}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-semibold transition-colors hover:bg-gray-50"
            style={{ borderColor: '#C62828', color: '#C62828' }}
          >
            <IconEye />
            {t('viewBrochure')}
          </button>
          <a
            href={downloadHref}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-white transition-all hover:opacity-90"
            style={{ background: '#C62828' }}
          >
            <IconDownload />
            {t('download')}
          </a>
        </div>
      </div>
    </div>
  )
}
