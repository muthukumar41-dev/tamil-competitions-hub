import { useState } from 'react'
import { Link } from 'react-router-dom'
import LanguageSwitcher from '../components/LanguageSwitcher'
import {
  IconClose,
  IconFacebook,
  IconGlobe,
  IconInstagram,
  IconLinkedIn,
  IconMenu,
  IconUser,
} from '../components/icons'
import { useTranslation } from '../context/LanguageContext'

const LINKS = {
  linkedin: 'https://www.linkedin.com/in/namuthukumar/',
  facebook: 'https://www.facebook.com/muthu.211320',
  instagram: 'https://www.instagram.com/kumar_mu04/',
  portfolio: 'https://muthukumar41.vercel.app/',
}

const SOCIAL_ORDER = ['linkedin', 'facebook', 'instagram', 'portfolio']

export default function Contact() {
  const { t } = useTranslation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const icons = { linkedin: IconLinkedIn, facebook: IconFacebook, instagram: IconInstagram, portfolio: IconGlobe }
  const labels = { linkedin: t('linkedin'), facebook: t('facebook'), instagram: t('instagram'), portfolio: t('portfolio') }
  const socials = SOCIAL_ORDER.map((key) => ({
    key,
    label: labels[key],
    href: LINKS[key],
    Icon: icons[key],
  }))

  const highlights = [
    { emoji: '🎓', title: t('highlightGraduateTitle'), body: t('highlightGraduateBody') },
    { emoji: '🎤', title: t('highlightSpeakerTitle'), body: t('highlightSpeakerBody') },
    { emoji: '🏆', title: t('highlightAwardTitle'), body: t('highlightAwardBody') },
    { emoji: '💡', title: t('highlightImpactTitle'), body: t('highlightImpactBody') },
  ]

  return (
    <div className="min-h-screen" style={{ background: '#FFFBF7' }}>
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-100" style={{ boxShadow: '0 1px 0 #f0f0f0' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-3 min-w-0">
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
          </Link>
          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher />
            <Link
              to="/contact"
              className="px-4 py-2 text-sm font-semibold rounded-lg transition-all"
              style={{ background: 'rgba(198,40,40,0.08)', color: '#C62828' }}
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
              style={{ background: 'rgba(198,40,40,0.08)', color: '#C62828' }}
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-16 relative">
          <h1
            className="text-3xl md:text-5xl font-black text-white leading-tight mb-3"
            style={{ fontFamily: 'DM Sans, Noto Sans Tamil, sans-serif', letterSpacing: '-0.02em' }}
          >
            {t('contactUs')}
          </h1>
          <p className="text-lg text-white/85 max-w-xl">{t('contactTagline')}</p>
        </div>
        <svg viewBox="0 0 1440 48" className="w-full" style={{ display: 'block', marginBottom: -1 }}>
          <path d="M0,48 C480,0 960,0 1440,48 L1440,48 L0,48 Z" fill="#FFFBF7" />
        </svg>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 -mt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left — Get In Touch */}
          <aside className="lg:col-span-4">
            <div
              className="bg-white rounded-2xl p-6 md:p-7 h-full"
              style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid rgba(198,40,40,0.08)' }}
            >
              <h2
                className="text-xl font-bold text-gray-900 mb-3"
                style={{ fontFamily: 'DM Sans, Noto Sans Tamil, sans-serif' }}
              >
                {t('getInTouch')}
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">{t('getInTouchBody')}</p>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(198,40,40,0.08)', color: '#C62828' }}
                  >
                    <IconUser size={18} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-0.5">{t('name')}</div>
                    <div className="font-semibold text-gray-900">{t('contactName')}</div>
                  </div>
                </div>

                {socials.map(({ key, label, href, Icon }) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 group rounded-xl p-1 -m-1 hover:bg-gray-50 transition-colors"
                  >
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors"
                      style={{ background: 'rgba(198,40,40,0.08)', color: '#C62828' }}
                    >
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-0.5">{label}</div>
                      <div className="text-sm font-medium text-gray-800 group-hover:underline break-all" style={{ color: '#8E1919' }}>
                        {href.replace(/^https?:\/\//, '')}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </aside>

          {/* Right — Photo + About */}
          <section className="lg:col-span-8 space-y-6">
            <div
              className="bg-white rounded-2xl p-6 md:p-8"
              style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid rgba(198,40,40,0.08)' }}
            >
              <div className="flex flex-col sm:flex-row gap-6 md:gap-8 items-start">
                <div className="w-full sm:w-56 md:w-64 flex-shrink-0 mx-auto sm:mx-0">
                  <div
                    className="overflow-hidden rounded-2xl bg-gray-100"
                    style={{ boxShadow: '0 8px 28px rgba(142,25,25,0.15)', aspectRatio: '3 / 4' }}
                  >
                    <img
                      src="/muthukumar-profile.png"
                      alt={t('contactName')}
                      className="w-full h-full object-cover object-top"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <h2
                    className="text-xl md:text-2xl font-bold text-gray-900 mb-4"
                    style={{ fontFamily: 'DM Sans, Noto Sans Tamil, sans-serif' }}
                  >
                    {t('aboutMe')}
                  </h2>
                  <div className="space-y-4 text-gray-700 text-sm md:text-[15px] leading-relaxed">
                    <p>{t('aboutMePara1')}</p>
                    <p>{t('aboutMePara2')}</p>
                    <p>{t('aboutMePara3')}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl p-5"
                  style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid rgba(198,40,40,0.08)' }}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, rgba(198,40,40,0.12), rgba(212,175,55,0.18))' }}
                      aria-hidden="true"
                    >
                      {item.emoji}
                    </span>
                    <div className="min-w-0">
                      <h3
                        className="font-bold text-gray-900 text-sm md:text-base mb-1.5"
                        style={{ fontFamily: 'DM Sans, Noto Sans Tamil, sans-serif' }}
                      >
                        {item.title}
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{item.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-gray-100 py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-[10px]" style={{ background: '#C62828' }}>
              {t('brandTamil')}
            </div>
            <span className="font-semibold text-gray-700">{t('appName')}</span>
          </div>
          <p className="text-sm text-gray-400">{t('footerRights')}</p>
          <div className="flex gap-4">
            <Link to="/" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{t('home')}</Link>
            <Link to="/contact" className="text-sm font-medium transition-colors" style={{ color: '#C62828' }}>{t('contactUs')}</Link>
            <Link to="/volunteer/login" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{t('volunteerLogin')}</Link>
            <Link to="/admin/login" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{t('adminLogin')}</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
