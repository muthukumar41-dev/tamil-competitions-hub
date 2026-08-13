import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LanguageSwitcher from '../components/LanguageSwitcher'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../context/LanguageContext'
import { useLocalizedLabel } from '../hooks/useLocalizedLabel'
import {
  IconEdit,
  IconGrid,
  IconLogout,
  IconMapPinBig,
  IconMenu,
  IconPlus,
  IconTrash,
  IconTrophy,
  IconUsers,
  IconX,
} from '../components/icons'
import { getAdminCompetitions, getDashboardStats, brochureViewUrl, createCompetition } from '../services/competitionService'
import { createVolunteer, deleteVolunteer, getVolunteers, resetVolunteerPassword, updateVolunteer } from '../services/volunteerService'
import { getDistricts } from '../services/districtService'
import { formatDate, formatTime } from '../utils/format'

export default function AdminDashboard() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { districtLabel, statusLabel } = useLocalizedLabel()
  const [tab, setTab] = useState('dashboard')
  const [volunteers, setVolunteers] = useState([])
  const [competitions, setCompetitions] = useState([])
  const [districts, setDistricts] = useState([])
  const [stats, setStats] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [editingVolunteer, setEditingVolunteer] = useState(null)
  const [addVolunteerOpen, setAddVolunteerOpen] = useState(false)
  const [addStateOpen, setAddStateOpen] = useState(false)
  const [newVol, setNewVol] = useState({ name: '', districtId: '' })
  const [stateForm, setStateForm] = useState({ name: '', date: '', time: '', venue: '', brochure: null })
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [credentialsModal, setCredentialsModal] = useState(null)
  const [copyFeedback, setCopyFeedback] = useState('')

  const loadAll = useCallback(async () => {
    try {
      const [vols, comps, dists, dashStats] = await Promise.all([
        getVolunteers().catch(() => []),
        getAdminCompetitions().catch(() => []),
        getDistricts().catch(() => []),
        getDashboardStats().catch(() => null),
      ])
      setVolunteers(Array.isArray(vols) ? vols : [])
      setCompetitions(Array.isArray(comps) ? comps : [])
      setDistricts(Array.isArray(dists) ? dists : [])
      setStats(dashStats)
    } catch {
      /* keep previous */
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  function handleLogout() {
    logout()
    navigate('/')
  }

  async function handleDeleteVolunteer(id) {
    if (!window.confirm(t('confirmDeactivateVolunteer'))) return
    try {
      await deleteVolunteer(id)
      await loadAll()
    } catch {
      window.alert(t('failedDeactivateVolunteer'))
    }
  }

  async function saveEditVolunteer(e) {
    e.preventDefault()
    if (!editingVolunteer) return
    setSubmitting(true)
    setFormError('')
    try {
      await updateVolunteer(editingVolunteer.userId, {
        name: editingVolunteer.name,
        districtId: Number(editingVolunteer.districtId),
        status: editingVolunteer.status,
      })
      setEditingVolunteer(null)
      await loadAll()
    } catch (err) {
      setFormError(err?.response?.data?.message || t('failedUpdateVolunteer'))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAddVolunteer(e) {
    e.preventDefault()
    setSubmitting(true)
    setFormError('')
    try {
      const created = await createVolunteer({
        name: newVol.name,
        districtId: Number(newVol.districtId),
      })
      setNewVol({ name: '', districtId: '' })
      setAddVolunteerOpen(false)
      setCredentialsModal({
        titleKey: 'volunteerCreatedTitle',
        volunteerId: created.volunteerId,
        username: created.username,
        temporaryPassword: created.temporaryPassword,
      })
      setCopyFeedback('')
      await loadAll()
    } catch (err) {
      setFormError(err?.response?.data?.message || t('unableToCreateVolunteer'))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResetPassword(volunteer) {
    if (!window.confirm(t('confirmResetPassword', { name: volunteer.name, code: volunteer.volunteerCode }))) return
    setSubmitting(true)
    try {
      const result = await resetVolunteerPassword(volunteer.userId)
      setCredentialsModal({
        titleKey: 'passwordResetTitle',
        volunteerId: result.volunteerId,
        username: result.username,
        temporaryPassword: result.temporaryPassword,
      })
      setCopyFeedback('')
      await loadAll()
    } catch (err) {
      window.alert(err?.response?.data?.message || t('failedResetPassword'))
    } finally {
      setSubmitting(false)
    }
  }

  async function copyCredentials() {
    if (!credentialsModal) return
    const text = [
      `${t('volunteerId')}: ${credentialsModal.volunteerId}`,
      `${t('username')}: ${credentialsModal.username}`,
      `${t('temporaryPassword')}: ${credentialsModal.temporaryPassword}`,
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopyFeedback(t('copied'))
      setTimeout(() => setCopyFeedback(''), 2000)
    } catch {
      setCopyFeedback(t('copyFailed'))
    }
  }

  function closeCredentialsModal() {
    setCredentialsModal(null)
    setCopyFeedback('')
  }

  async function handleAddStateCompetition(e) {
    e.preventDefault()
    setSubmitting(true)
    setFormError('')
    try {
      if (!stateForm.brochure) {
        setFormError(t('pleaseUploadBrochure'))
        setSubmitting(false)
        return
      }
      const fd = new FormData()
      fd.append('CompetitionName', stateForm.name)
      fd.append('CompetitionScope', 'State')
      fd.append('Date', stateForm.date)
      fd.append('Time', stateForm.time)
      fd.append('Venue', stateForm.venue)
      fd.append('Brochure', stateForm.brochure)
      await createCompetition(fd)
      setStateForm({ name: '', date: '', time: '', venue: '', brochure: null })
      setAddStateOpen(false)
      await loadAll()
    } catch (err) {
      setFormError(err?.response?.data?.message || t('failedCreateStateCompetition'))
    } finally {
      setSubmitting(false)
    }
  }

  const navItems = [
    { id: 'dashboard', labelKey: 'dashboard', icon: <IconGrid /> },
    { id: 'volunteers', labelKey: 'manageVolunteers', icon: <IconUsers /> },
    { id: 'all-competitions', labelKey: 'allCompetitions', icon: <IconTrophy /> },
  ]

  const totalVolunteers = stats?.totalVolunteers ?? volunteers.length
  const totalCompetitions = stats?.totalCompetitions ?? competitions.length
  const totalDistricts = stats?.totalDistricts ?? new Set(competitions.map((c) => c.districtName)).size

  function SidebarContent() {
    return (
      <div className="flex flex-col h-full">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-xs" style={{ background: '#C62828' }}>தமி</div>
            <div>
              <div className="font-bold text-gray-900 text-sm">{t('tamilCompetitions')}</div>
              <div className="text-xs text-gray-400">{t('adminPortal')}</div>
            </div>
          </div>
          <div className="mt-4">
            <LanguageSwitcher />
          </div>
        </div>
        <div className="p-4 flex-1">
          <div className="mb-4 px-3 py-3 rounded-xl bg-gray-50">
            <div className="text-xs text-gray-400 mb-0.5">{t('loggedInAs')}</div>
            <div className="font-semibold text-gray-900 text-sm">{t('administrator')}</div>
            <div className="text-xs mt-0.5 font-medium" style={{ color: '#C62828' }}>{t('fullAccess')}</div>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { setTab(item.id); setSidebarOpen(false) }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all"
                style={tab === item.id
                  ? { background: '#C62828', color: 'white' }
                  : { color: '#4B5563' }}
              >
                {item.icon}
                {t(item.labelKey)}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t border-gray-100">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <IconLogout />
            {t('logout')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-100 min-h-screen sticky top-0">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="w-64 bg-white h-full shadow-xl flex flex-col"><SidebarContent /></div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="md:hidden flex items-center justify-between bg-white border-b border-gray-100 px-4 h-16">
          <button type="button" onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-gray-100"><IconMenu /></button>
          <span className="font-bold text-gray-900">{t('adminDashboard')}</span>
          <LanguageSwitcher />
        </div>

        <div className="p-6 md:p-8 max-w-6xl">
          {tab === 'dashboard' && (
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1" style={{ fontFamily: 'DM Sans, sans-serif' }}>{t('adminDashboard')}</h1>
              <p className="text-gray-500 text-sm mb-8">{t('adminOverview')}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
                {[
                  { id: 'volunteers', labelKey: 'totalVolunteers', value: totalVolunteers, icon: <IconUsers />, color: '#3B82F6' },
                  { id: 'competitions', labelKey: 'totalCompetitions', value: totalCompetitions, icon: <IconTrophy />, color: '#C62828' },
                  { id: 'districts', labelKey: 'totalDistricts', value: totalDistricts, icon: <IconMapPinBig />, color: '#10B981' },
                ].map((stat) => (
                  <div key={stat.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-medium text-gray-500">{t(stat.labelKey)}</span>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${stat.color}18`, color: stat.color }}>
                        {stat.icon}
                      </div>
                    </div>
                    <div className="text-4xl font-black text-gray-900" style={{ fontFamily: 'DM Sans, sans-serif' }}>{stat.value}</div>
                  </div>
                ))}
              </div>
              <h2 className="font-bold text-gray-900 mb-4">{t('recentCompetitions')}</h2>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        {[t('competition'), t('district'), t('uploadedBy'), t('date')].map((h) => (
                          <th key={h} className="text-left px-5 py-3.5 font-semibold text-gray-500 text-xs uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {competitions.slice(0, 5).map((c) => (
                        <tr key={c.competitionId} className="hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-4 font-medium text-gray-900">{c.competitionName}</td>
                          <td className="px-5 py-4">
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: '#FFEBEE', color: '#C62828' }}>{districtLabel(c)}</span>
                          </td>
                          <td className="px-5 py-4 text-gray-500">{c.createdByVolunteerName}</td>
                          <td className="px-5 py-4 text-gray-500 whitespace-nowrap">{formatDate(c.date)}</td>
                        </tr>
                      ))}
                      {competitions.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-5 py-8 text-center text-gray-400">{t('noCompetitionsYet')}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'volunteers' && (
            <div>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900" style={{ fontFamily: 'DM Sans, sans-serif' }}>{t('manageVolunteers')}</h1>
                  <p className="text-gray-500 text-sm mt-1">{t('volunteersRegistered', { count: volunteers.length })}</p>
                </div>
                <button
                  type="button"
                  onClick={() => { setFormError(''); setAddVolunteerOpen(true) }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white text-sm transition-all hover:opacity-90"
                  style={{ background: '#C62828' }}
                >
                  <IconPlus />
                  <span className="hidden sm:inline">{t('addVolunteer')}</span>
                </button>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        {[t('volId'), t('volunteerName'), t('username'), t('district'), t('status'), t('actions')].map((h) => (
                          <th key={h} className="text-left px-5 py-3.5 font-semibold text-gray-500 text-xs uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {volunteers.map((v) => (
                        <tr key={v.userId} className="hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-4">
                            <span className="text-xs font-mono font-semibold text-gray-600 bg-gray-100 px-2.5 py-1 rounded">{v.volunteerCode}</span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                style={{ background: '#C62828' }}
                              >
                                {(v.name || '?').charAt(0)}
                              </div>
                              <span className="font-medium text-gray-900">{v.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-gray-500 font-mono text-xs">{v.username}</td>
                          <td className="px-5 py-4">
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: '#FFEBEE', color: '#C62828' }}>{districtLabel(v)}</span>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${v.status === 'Active' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                              <svg width="6" height="6" viewBox="0 0 6 6" fill="currentColor"><circle cx="3" cy="3" r="3" /></svg>
                              {statusLabel(v.status)}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() => { setFormError(''); setEditingVolunteer({ ...v }) }}
                                className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors"
                                title={t('edit')}
                              >
                                <IconEdit />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleResetPassword(v)}
                                disabled={submitting}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-amber-50 text-amber-700 transition-colors border border-amber-100"
                                title={t('resetPassword')}
                              >
                                {t('reset')}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteVolunteer(v.userId)}
                                className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                                title={t('deactivate')}
                              >
                                <IconTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {volunteers.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-5 py-8 text-center text-gray-400">{t('noVolunteersYet')}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'all-competitions' && (
            <div>
              <div className="flex items-center justify-between mb-8 gap-3 flex-wrap">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1" style={{ fontFamily: 'DM Sans, sans-serif' }}>{t('allCompetitions')}</h1>
                  <p className="text-gray-500 text-sm">{t('competitionsIncludesFinished', { count: competitions.length })}</p>
                </div>
                <button
                  type="button"
                  onClick={() => { setFormError(''); setAddStateOpen(true) }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white text-sm transition-all hover:opacity-90"
                  style={{ background: '#C62828' }}
                >
                  <IconPlus />
                  {t('addStateLevel')}
                </button>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        {[t('compId'), t('competitionName'), t('district'), t('uploadedBy'), t('volId'), t('date'), t('time'), t('venue'), t('brochure')].map((h) => (
                          <th key={h} className="text-left px-4 py-3.5 font-semibold text-gray-500 text-xs uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {competitions.map((c) => (
                        <tr key={c.competitionId} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-4">
                            <span className="text-xs font-mono font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                              C{String(c.competitionId).padStart(3, '0')}
                            </span>
                          </td>
                          <td className="px-4 py-4 font-medium text-gray-900 max-w-[180px]">
                            <span className="line-clamp-2">{c.competitionName}</span>
                          </td>
                          <td className="px-4 py-4">
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap" style={{ background: '#FFEBEE', color: '#C62828' }}>{districtLabel(c)}</span>
                          </td>
                          <td className="px-4 py-4 text-gray-700 whitespace-nowrap font-medium">{c.createdByVolunteerName}</td>
                          <td className="px-4 py-4">
                            <span className="text-xs font-mono font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{c.createdByVolunteerCode}</span>
                          </td>
                          <td className="px-4 py-4 text-gray-500 whitespace-nowrap">{formatDate(c.date)}</td>
                          <td className="px-4 py-4 text-gray-500 whitespace-nowrap">{formatTime(c.time)}</td>
                          <td className="px-4 py-4 text-gray-500 max-w-[160px]">
                            <span className="line-clamp-1">{c.venue}</span>
                          </td>
                          <td className="px-4 py-4">
                            {c.brochureUrl || c.brochureDownloadUrl ? (
                              <a
                                href={c.brochureUrl || brochureViewUrl(c.competitionId)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-green-50 text-green-700 hover:bg-green-100"
                              >
                                <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor"><circle cx="4" cy="4" r="4" /></svg>
                                {t('view')}
                              </a>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-500">
                                {t('none')}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {competitions.length === 0 && (
                        <tr>
                          <td colSpan={9} className="px-4 py-8 text-center text-gray-400">{t('noCompetitionsYet')}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {editingVolunteer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{t('editVolunteer')}</h3>
                <span className="text-xs font-mono font-semibold text-gray-400">{editingVolunteer.volunteerCode}</span>
              </div>
              <button type="button" onClick={() => setEditingVolunteer(null)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IconX /></button>
            </div>
            <form onSubmit={saveEditVolunteer} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('name')}</label>
                <input
                  type="text"
                  value={editingVolunteer.name}
                  onChange={(e) => setEditingVolunteer((prev) => (prev ? { ...prev, name: e.target.value } : null))}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('district')}</label>
                <select
                  value={editingVolunteer.districtId ?? ''}
                  onChange={(e) => setEditingVolunteer((prev) => (prev ? { ...prev, districtId: e.target.value } : null))}
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-400 appearance-none"
                  required
                >
                  <option value="">{t('selectDistrict')}</option>
                  {districts.map((d) => (
                    <option key={d.districtId} value={d.districtId}>{districtLabel(d)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('username')}</label>
                <input
                  type="text"
                  value={editingVolunteer.username || ''}
                  readOnly
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm bg-gray-50 text-gray-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('status')}</label>
                <select
                  value={editingVolunteer.status}
                  onChange={(e) => setEditingVolunteer((prev) => (prev ? { ...prev, status: e.target.value } : null))}
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-400 appearance-none"
                >
                  <option value="Active">{t('active')}</option>
                  <option value="Inactive">{t('inactive')}</option>
                </select>
              </div>
              {formError && (
                <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-700">{formError}</div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={submitting} className="flex-1 h-11 rounded-xl font-bold text-white text-sm disabled:opacity-60" style={{ background: '#C62828' }}>
                  {submitting ? t('saving') : t('saveChanges')}
                </button>
                <button type="button" onClick={() => setEditingVolunteer(null)} className="px-5 h-11 rounded-xl font-semibold text-gray-600 text-sm border border-gray-200 hover:bg-gray-50">{t('cancel')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {addVolunteerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900 text-lg">{t('addVolunteer')}</h3>
              <button type="button" onClick={() => setAddVolunteerOpen(false)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IconX /></button>
            </div>
            <form onSubmit={handleAddVolunteer} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('volunteerName')}</label>
                <input
                  type="text"
                  value={newVol.name}
                  onChange={(e) => setNewVol((v) => ({ ...v, name: e.target.value }))}
                  placeholder={t('volunteerNamePlaceholder')}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('district')}</label>
                <select
                  value={newVol.districtId}
                  onChange={(e) => setNewVol((v) => ({ ...v, districtId: e.target.value }))}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-400 appearance-none"
                >
                  <option value="">{t('selectDistrict')}</option>
                  {districts.map((d) => (
                    <option key={d.districtId} value={d.districtId}>{districtLabel(d)}</option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-gray-400">
                {t('credentialsAutoHint')}
              </p>
              {formError && (
                <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-700">{formError}</div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={submitting} className="flex-1 h-11 rounded-xl font-bold text-white text-sm disabled:opacity-60" style={{ background: '#C62828' }}>
                  {submitting ? t('creating') : t('createVolunteer')}
                </button>
                <button type="button" onClick={() => setAddVolunteerOpen(false)} className="px-5 h-11 rounded-xl font-semibold text-gray-600 text-sm border border-gray-200 hover:bg-gray-50">{t('cancel')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {addStateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900 text-lg">{t('addStateLevelCompetition')}</h3>
              <button type="button" onClick={() => setAddStateOpen(false)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IconX /></button>
            </div>
            <form onSubmit={handleAddStateCompetition} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('competitionName')}</label>
                <input
                  type="text"
                  value={stateForm.name}
                  onChange={(e) => setStateForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('scope')}</label>
                <input type="text" value={t('stateLevel')} disabled className="w-full h-11 px-4 rounded-xl border border-gray-100 text-sm bg-gray-50 text-gray-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('date')}</label>
                  <input type="date" value={stateForm.date} onChange={(e) => setStateForm((f) => ({ ...f, date: e.target.value }))} required className="w-full h-11 px-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('time')}</label>
                  <input type="time" value={stateForm.time} onChange={(e) => setStateForm((f) => ({ ...f, time: e.target.value }))} required className="w-full h-11 px-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-400" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('venue')}</label>
                <input type="text" value={stateForm.venue} onChange={(e) => setStateForm((f) => ({ ...f, venue: e.target.value }))} required className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-red-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('brochure')}</label>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/*" onChange={(e) => setStateForm((f) => ({ ...f, brochure: e.target.files?.[0] || null }))} required className="w-full text-sm" />
              </div>
              {formError && (
                <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-700">{formError}</div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={submitting} className="flex-1 h-11 rounded-xl font-bold text-white text-sm disabled:opacity-60" style={{ background: '#C62828' }}>
                  {submitting ? t('saving') : t('submit')}
                </button>
                <button type="button" onClick={() => setAddStateOpen(false)} className="px-5 h-11 rounded-xl font-semibold text-gray-600 text-sm border border-gray-200 hover:bg-gray-50">{t('cancel')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {credentialsModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900 text-lg">{t(credentialsModal.titleKey)}</h3>
              <button type="button" onClick={closeCredentialsModal} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IconX /></button>
            </div>
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 mb-4">
              {t('credentialsOnceWarning')}
            </p>
            <div className="space-y-3 text-sm">
              <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
                <div className="text-xs text-gray-500 mb-1">{t('volunteerId')}</div>
                <div className="font-mono font-semibold text-gray-900">{credentialsModal.volunteerId}</div>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
                <div className="text-xs text-gray-500 mb-1">{t('username')}</div>
                <div className="font-mono font-semibold text-gray-900">{credentialsModal.username}</div>
              </div>
              <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
                <div className="text-xs text-gray-500 mb-1">{t('temporaryPassword')}</div>
                <div className="font-mono font-semibold text-gray-900 break-all">{credentialsModal.temporaryPassword}</div>
              </div>
            </div>
            <div className="flex gap-3 pt-5">
              <button
                type="button"
                onClick={copyCredentials}
                className="flex-1 h-11 rounded-xl font-bold text-white text-sm"
                style={{ background: '#C62828' }}
              >
                {copyFeedback || t('copyCredentials')}
              </button>
              <button
                type="button"
                onClick={closeCredentialsModal}
                className="px-5 h-11 rounded-xl font-semibold text-gray-600 text-sm border border-gray-200 hover:bg-gray-50"
              >
                {t('done')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
