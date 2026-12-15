import { useEffect, useState } from 'react'
import {
  BarChart3, Bell, BookOpen, Bot, ClipboardList, CreditCard, FileText, GraduationCap, LayoutDashboard,
  LibraryBig, LogOut, Menu, MessageSquareWarning, ScrollText, Settings, ShieldCheck, Sparkles, Users, Wallet, X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import BrandMark from '../components/BrandMark'
import { useAuth } from '../app/AuthProvider'
import { exitAdminDemo, hasAdminDemoSession, useAdminState } from '../services/adminDemoService'
import { usePageTitle } from '../hooks/usePageTitle'

type Item = { to: string; label: string; icon: LucideIcon; end?: boolean; badgeKey?: string }
type Group = { label: string; items: Item[] }

const groups: Group[] = [
  { label: 'সারসংক্ষেপ', items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  { label: 'ব্যবহারকারী', items: [{ to: '/admin/users', label: 'User Management', icon: Users }] },
  {
    label: 'একাডেমিক', items: [
      { to: '/admin/academic?tab=classes', label: 'Classes', icon: GraduationCap },
      { to: '/admin/academic?tab=curricula', label: 'Curriculum Versions', icon: BookOpen },
      { to: '/admin/academic?tab=subjects', label: 'Subjects', icon: LibraryBig },
      { to: '/admin/academic?tab=chapters', label: 'Chapters', icon: FileText },
      { to: '/admin/academic?tab=topics', label: 'Topics', icon: ClipboardList },
    ],
  },
  { label: 'প্রশ্ন ও পরীক্ষা', items: [
    { to: '/admin/questions', label: 'Question Bank', icon: FileText },
    { to: '/admin/rubrics', label: 'Model Answers & Rubrics', icon: ScrollText },
    { to: '/admin/exams', label: 'Exam Management', icon: ClipboardList },
  ] },
  { label: 'AI ব্যবস্থাপনা', items: [
    { to: '/admin/ai/generate', label: 'AI Question Generation', icon: Sparkles },
    { to: '/admin/ai/approval', label: 'Question Approval', icon: ShieldCheck, badgeKey: 'pendingQ' },
    { to: '/admin/ai/grading', label: 'Grading Queue', icon: Bot, badgeKey: 'grading' },
    { to: '/admin/ai/usage', label: 'AI Usage & Costs', icon: BarChart3 },
  ] },
  { label: 'সহায়তা ও ব্যবসা', items: [
    { to: '/admin/complaints', label: 'Complaints & Appeals', icon: MessageSquareWarning, badgeKey: 'complaints' },
    { to: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
    { to: '/admin/payments', label: 'Payments', icon: Wallet },
  ] },
  { label: 'কনটেন্ট ও সিস্টেম', items: [
    { to: '/admin/resources', label: 'Learning Resources', icon: LibraryBig },
    { to: '/admin/content', label: 'Website Content', icon: FileText },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ] },
]

function linkCls(isActive: boolean) {
  return `flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors ${isActive ? 'bg-[#EFF7FC] text-[#005A7C]' : 'text-[#4F5B62] hover:bg-[#EFF3F7] hover:text-[#181C1F]'}`
}

export default function AdminLayout() {
  usePageTitle('Admin Panel | PROSTUTI')
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const state = useAdminState()
  const demo = hasAdminDemoSession() && user?.role !== 'admin'
  const badges: Record<string, number> = {
    pendingQ: state.questions.filter((q) => q.status === 'pending').length,
    grading: state.gradings.filter((g) => g.status === 'needs_review' || g.status === 'failed' || g.status === 'queued').length,
    complaints: state.complaints.filter((c) => c.status === 'open').length,
  }
  useEffect(() => { setOpen(false); setProfileOpen(false) }, [location.pathname, location.search])

  function handleExit() {
    if (demo) exitAdminDemo()
    logout()
    navigate('/login', { replace: true })
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-[#EDF1F5] px-4 py-4">
        <Link to="/admin" aria-label="Admin dashboard"><BrandMark size="sm" /></Link>
        <p className="mt-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#08749D]"><ShieldCheck className="h-3.5 w-3.5" /> Admin Panel</p>
      </div>
      <nav aria-label="Admin navigation" className="flex-1 space-y-4 overflow-y-auto p-3">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#93A1AC]">{g.label}</p>
            <div className="space-y-0.5">
              {g.items.map((it) => (
                <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => linkCls(isActive && (it.to.includes('?') ? location.pathname + location.search === it.to : isActive))}>
                  <it.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{it.label}</span>
                  {it.badgeKey && badges[it.badgeKey] ? <span className="rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">{badges[it.badgeKey]}</span> : null}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-[#EDF1F5] p-3">
        <button type="button" onClick={handleExit} className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE3E8] px-3 py-2 text-[13px] font-semibold text-[#4F5B62] hover:border-rose-300 hover:text-rose-600">
          <LogOut className="h-4 w-4" /> লগ আউট
        </button>
        <Link to="/" className="mt-2 block text-center text-[11px] text-[#93A1AC] hover:text-[#08749D]">← Public site / শিক্ষার্থী সাইট</Link>
      </div>
    </div>
  )

  const crumb = location.pathname.replace('/admin', '') || '/dashboard'
  return (
    <div className="min-h-screen bg-[#F7F9FD]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-[#DCE3E8] bg-white lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl">
            <button type="button" aria-label="বন্ধ করুন" onClick={() => setOpen(false)} className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7A85] hover:bg-[#EFF3F7]"><X className="h-4 w-4" /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-[#DCE3E8] bg-white/95 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
            <button type="button" aria-label="মেনু খুলুন" onClick={() => setOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE3E8] lg:hidden"><Menu className="h-5 w-5" /></button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] text-[#93A1AC]">Admin <span aria-hidden>/</span> <span className="font-semibold text-[#3D4A54]">{crumb === '/dashboard' ? 'Dashboard' : crumb.replace('/', '').replace(/-/g, ' ')}</span></p>
              <p className="truncate text-[13px] font-bold text-[#181C1F]">PROSTUTI Admin</p>
            </div>
            <Link to="/admin/notifications" aria-label="Notifications" className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE3E8] text-[#4F5B62] hover:text-[#08749D]">
              <Bell className="h-4 w-4" />
              {badges.complaints > 0 && <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white">{badges.complaints}</span>}
            </Link>
            <div className="relative">
              <button type="button" onClick={() => setProfileOpen((v) => !v)} aria-haspopup="menu" aria-expanded={profileOpen} className="flex items-center gap-2 rounded-lg border border-[#DCE3E8] py-1 pl-1 pr-2 hover:border-[#08749D]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#005A7C] text-[12px] font-bold text-white">{(user?.name ?? 'Admin').charAt(0)}</span>
                <span className="hidden max-w-[140px] truncate text-left text-[12px] font-semibold text-[#24313A] sm:block">{demo ? 'Admin' : user?.name}</span>
              </button>
              {profileOpen && (
                <div role="menu" className="absolute right-0 top-11 z-40 w-52 rounded-xl border border-[#DCE3E8] bg-white p-2 shadow-xl">
                  <p className="px-2 py-1 text-[12px] font-semibold text-[#24313A]">{demo ? 'Admin' : user?.name}</p>
                  <p className="px-2 pb-2 text-[11px] text-[#93A1AC]">{demo ? 'Administrator' : user?.email}</p>
                  <Link to="/admin/settings" className="block rounded-lg px-2 py-1.5 text-[13px] font-medium text-[#3D4A54] hover:bg-[#F7F9FD]">Settings</Link>
                  <button type="button" onClick={handleExit} className="block w-full rounded-lg px-2 py-1.5 text-left text-[13px] font-medium text-rose-600 hover:bg-rose-50">লগ আউট</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6"><Outlet /></main>
      </div>
    </div>
  )
}
