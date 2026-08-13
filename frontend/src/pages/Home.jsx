import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import CompetitionCard from '../components/CompetitionCard'
import BrochureModal from '../components/BrochureModal'
import LanguageSwitcher from '../components/LanguageSwitcher'
import { IconClose, IconMenu, IconSearch, IconTrophy, IconX } from '../components/icons'
import { useTranslation } from '../context/LanguageContext'
import { useLocalizedLabel } from '../hooks/useLocalizedLabel'
import { getCompetitions, getDashboardStats } from '../services/competitionService'
import { getDistricts } from '../services/districtService'

export default function Home() {
  const { t } = useTranslation()
  const { districtLabel } = useLocalizedLabel()
  const [districts, setDistricts] = useState([])
  const [competitions, setCompetitions] = useState([])
  const [selectedDistrict, setSelectedDistrict] = useState('all')
  const [searchDistrict, setSearchDistrict] = useState('all')
  const [viewComp, setViewComp] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState(null)
  const resultsRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    async function loadDistricts() {
      try {
        const list = await getDistricts()
        if (!cancelled) setDistricts(Array.isArray(list) ? list : [])
      } catch {
        if (!cancelled) setDistricts([])
      }
    }
    loadDistricts()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const filter = searchDistrict || 'all'
        const [comps, dashStats] = await Promise.all([
          getCompetitions(filter),
          getDashboardStats().catch(() => null),
        ])
        if (cancelled) return
        setCompetitions(Array.isArray(comps) ? comps : [])
        setStats(dashStats)
      } catch {
        if (!cancelled) {
          setCompetitions([])
          setError(t('unableToLoadCompetitions'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
    // Intentionally depend only on searchDistrict — language changes should not refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchDistrict])

  function handleSearch() {
    setSearchDistrict(selectedDistrict)
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
  }

  const selectedDistrictName = searchDistrict === 'state'
    ? t('stateLevel')
    : searchDistrict === 'all' || !searchDistrict
      ? null
      : districtLabel(districts.find((d) => String(d.districtId) === String(searchDistrict)))

  const districtCount = stats?.totalDistricts ?? districts.length
  const competitionCount = stats?.upcomingCompetitions ?? stats?.totalCompetitions ?? competitions.length
  const volunteerCount = stats?.totalVolunteers
  const foundLabel = competitions.length === 1
    ? t('competitionsFound', { count: competitions.length })
    : t('competitionsFoundPlural', { count: competitions.length })

  return (
    <div className="min-h-screen bg-white">
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-100" style={{ boxShadow: '0 1px 0 #f0f0f0' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm tracking-tight flex-shrink-0"
              style={{ background: '#C62828' }}
              title={t('brandTamil')}
            >
              {t('brandTamil')}
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-base font-black" style={{ color: '#C62828', fontFamily: 'DM Sans, Noto Sans Tamil, sans-serif' }}>
                {t('brandTamil')}
              </div>
              <span className="font-bold text-gray-900 text-sm sm:text-base truncate block" style={{ fontFamily: 'DM Sans, Noto Sans Tamil, sans-serif' }}>
                {t('appName')}
              </span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher />
            <Link
              to="/contact"
              className="px-4 py-2 text-sm font-semibold rounded-lg transition-all hover:bg-gray-50"
              style={{ color: '#C62828' }}
            >
              {t('contactUs')}
            </Link>
            <Link
              to="/volunteer/login"
              className="px-4 py-2 text-sm font-semibold rounded-lg border transition-all hover:bg-gray-50"
              style={{ borderColor: '#C62828', color: '#C62828' }}
            >
              {t('volunteerLogin')}
            </Link>
            <Link
              to="/admin/login"
              className="px-4 py-2 text-sm font-semibold rounded-lg text-white transition-all hover:opacity-90"
              style={{ background: '#C62828' }}
            >
              {t('adminLogin')}
            </Link>
          </div>
          <div className="flex md:hidden items-center gap-2">
            <LanguageSwitcher />
            <button type="button" className="p-2 rounded-lg hover:bg-gray-100" onClick={() => setMobileMenuOpen((o) => !o)}>
              {mobileMenuOpen ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-2">
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg"
              style={{ color: '#C62828' }}
            >
              {t('contactUs')}
            </Link>
            <Link
              to="/volunteer/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg border"
              style={{ borderColor: '#C62828', color: '#C62828' }}
            >
              {t('volunteerLogin')}
            </Link>
            <Link
              to="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-left px-4 py-2.5 text-sm font-semibold rounded-lg text-white"
              style={{ background: '#C62828' }}
            >
              {t('adminLogin')}
            </Link>
          </div>
        )}
      </nav>

      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #C62828 0%, #8E1919 100%)' }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, #fff 0%, transparent 50%)' }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/20 text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6">
              <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
              {t('tagline')}
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-5" style={{ fontFamily: 'DM Sans, Noto Sans Tamil, sans-serif', letterSpacing: '-0.02em' }}>
              {t('heroTitleLine1')}<br />{t('heroTitleLine2')}
            </h1>
            <p className="text-lg text-white/80 mb-10 max-w-xl leading-relaxed">
              {t('heroSubtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
              <div className="flex-1 relative">
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full h-14 pl-5 pr-10 rounded-xl text-gray-900 font-medium bg-white border-0 outline-none appearance-none text-sm shadow-lg"
                  style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}
                >
                  <option value="all">{t('all')}</option>
                  <option value="state">{t('stateLevel')}</option>
                  {districts.map((d) => (
                    <option key={d.districtId} value={d.districtId}>{districtLabel(d)}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSearch}
                className="h-14 px-8 rounded-xl font-bold text-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
                style={{ background: '#fff', color: '#C62828', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}
              >
                <IconSearch />
                {t('search')}
              </button>
            </div>
          </div>
        </div>
        <svg viewBox="0 0 1440 60" className="w-full" style={{ display: 'block', marginBottom: -1 }}>
          <path d="M0,60 C480,0 960,0 1440,60 L1440,60 L0,60 Z" fill="white" />
        </svg>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-2 mb-12">
        <div className="grid grid-cols-3 gap-4 md:gap-6 max-w-2xl">
          {[
            { label: t('districts'), value: districtCount || '—' },
            { label: t('competitions'), value: competitionCount || '—' },
            { label: t('volunteers'), value: volunteerCount ?? '—' },
          ].map((s) => (
            <div key={s.label} className="text-center py-5">
              <div className="text-3xl md:text-4xl font-black text-gray-900 mb-1" style={{ fontFamily: 'DM Sans, Noto Sans Tamil, sans-serif' }}>{s.value}</div>
              <div className="text-sm text-gray-500 font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section ref={resultsRef} className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900" style={{ fontFamily: 'DM Sans, Noto Sans Tamil, sans-serif' }}>
              {selectedDistrictName ? t('competitionsIn', { name: selectedDistrictName }) : t('allCompetitions')}
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              {loading ? t('loading') : foundLabel}
            </p>
          </div>
          {searchDistrict && searchDistrict !== 'all' && (
            <button
              type="button"
              onClick={() => { setSearchDistrict('all'); setSelectedDistrict('all') }}
              className="flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              style={{ color: '#C62828' }}
            >
              <IconX />
              {t('clear')}
            </button>
          )}
        </div>

        {loading && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg font-medium">{t('loadingCompetitions')}</p>
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-20 text-red-600">
            <p className="text-lg font-medium">{error}</p>
          </div>
        )}

        {!loading && !error && competitions.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <div className="flex justify-center"><IconTrophy /></div>
            <p className="mt-4 text-lg font-medium">
              {selectedDistrictName
                ? t('noCompetitionsFor', { name: selectedDistrictName })
                : t('noCompetitionsFound')}
            </p>
            <p className="text-sm mt-1">{t('tryDifferentDistrict')}</p>
          </div>
        )}

        {!loading && !error && competitions.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {competitions.map((comp) => (
              <CompetitionCard
                key={comp.competitionId}
                competition={comp}
                onView={() => setViewComp(comp)}
              />
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-[10px]" style={{ background: '#C62828' }}>{t('brandTamil')}</div>
            <span className="font-semibold text-gray-700">{t('appName')}</span>
          </div>
          <p className="text-sm text-gray-400">{t('footerRights')}</p>
          <div className="flex gap-4">
            <Link to="/contact" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{t('contactUs')}</Link>
            <Link to="/volunteer/login" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{t('volunteerLogin')}</Link>
            <Link to="/admin/login" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{t('adminLogin')}</Link>
          </div>
        </div>
      </footer>

      {viewComp && <BrochureModal competition={viewComp} onClose={() => setViewComp(null)} />}
    </div>
  )
}
