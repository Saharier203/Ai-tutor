import {
  BarChart3,
  Bell,
  BookOpen,
  BookOpenCheck,
  CreditCard,
  FileText,
  History,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  PlayCircle,
  Settings,
  ShieldCheck,
  TrendingUp,
  UserRound,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import BrandMark from '../components/BrandMark'
import { useAuth } from '../app/AuthProvider'

type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard, end: true },
  { to: '/subjects', label: 'বিষয়সমূহ', icon: BookOpen },
  { to: '/exams/new', label: 'পরীক্ষা শুরু', icon: PlayCircle },
  { to: '/exams/history', label: 'পরীক্ষার ইতিহাস', icon: History },
  { to: '/results', label: 'ফলাফল', icon: BarChart3 },
  { to: '/answer-sheets', label: 'উত্তরপত্র', icon: FileText },
  { to: '/performance', label: 'পারফরম্যান্স', icon: TrendingUp },
  { to: '/learning', label: 'শিক্ষা উপকরণ', icon: BookOpenCheck },
  { to: '/subscription', label: 'সাবস্ক্রিপশন', icon: CreditCard },
  { to: '/notifications', label: 'নোটিফিকেশন', icon: Bell },
  { to: '/support', label: 'সহায়তা', icon: LifeBuoy },
  { to: '/profile', label: 'প্রোফাইল', icon: UserRound },
  { to: '/account', label: 'অ্যাকাউন্ট সেটিংস', icon: Settings },
]

const mobileBottomItems: NavItem[] = [
  { to: '/dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard, end: true },
  { to: '/subjects', label: 'বিষয়', icon: BookOpen },
  { to: '/exams/new', label: 'পরীক্ষা', icon: PlayCircle },
  { to: '/exams/history', label: 'ইতিহাস', icon: History },
  { to: '/profile', label: 'প্রোফাইল', icon: UserRound },
]

function navLinkClass(isActive: boolean): string {
  return `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition-colors ${
    isActive
      ? 'bg-[#EFF7FC] text-[#005A7C]'
      : 'text-[#4F5B62] hover:bg-[#F1F4F7] hover:text-[#08749D]'
  }`
}

export default function StudentLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const initial = (user?.name?.trim().charAt(0) || 'শ').toUpperCase()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#F7F9FD]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[#DCE3E8] bg-white lg:flex">
        <div className="border-b border-[#EEF1F4] px-5 py-4">
          <Link to="/dashboard" aria-label="প্রস্তুতি ড্যাশবোর্ড">
            <BrandMark size="sm" />
          </Link>
        </div>

        <div className="flex items-center gap-3 border-b border-[#EEF1F4] px-5 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFEEDF] text-[14px] font-semibold text-[#663E00]">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-[#181C1F]">{user?.name}</p>
            <p className="truncate text-[11px] text-[#4F5B62]">{user?.email}</p>
          </div>
        </div>

        <nav aria-label="শিক্ষার্থী নেভিগেশন" className="flex-1 space-y-1 overflow-y-auto p-3">
          {(user?.role === 'admin' || user?.role === 'staff') && (
            <NavLink to="/admin" className={({ isActive }) => navLinkClass(isActive)}>
              <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
              Admin Panel
            </NavLink>
          )}
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => navLinkClass(isActive)}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[#EEF1F4] p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE3E8] px-3 py-2.5 text-[13px] font-semibold text-[#4F5B62] transition-colors hover:border-[#A9CADB] hover:text-[#08749D]"
          >
            <LogOut className="h-4 w-4" />
            লগ আউট
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-[#DCE3E8] bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Link to="/dashboard" aria-label="প্রস্তুতি ড্যাশবোর্ড" className="lg:hidden">
              <BrandMark size="sm" />
            </Link>
            <p className="hidden text-[13px] font-semibold text-[#181C1F] lg:block">
              শিক্ষার্থী প্যানেল
            </p>

            <div className="flex items-center gap-2.5">
              <Link
                to="/notifications"
                aria-label="নোটিফিকেশন"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE3E8] text-[#4F5B62] transition-colors hover:border-[#A9CADB] hover:text-[#08749D]"
              >
                <Bell className="h-4 w-4" />
              </Link>
              <div className="hidden text-right sm:block lg:hidden">
                <p className="text-[11px] text-[#4F5B62]">শিক্ষার্থী</p>
                <p className="max-w-[220px] truncate text-[13px] font-semibold text-[#181C1F]">
                  {user?.name}
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFEEDF] text-[13px] font-semibold text-[#663E00]">
                {initial}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="লগ আউট"
                className="flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE3E8] px-2.5 text-[12px] font-semibold text-[#4F5B62] transition-colors hover:border-[#A9CADB] hover:text-[#08749D] lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">লগ আউট</span>
              </button>
            </div>
          </div>

          {/* Mobile/tablet horizontal nav (all destinations) */}
          <nav
            aria-label="শিক্ষার্থী নেভিগেশন"
            className="mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:px-5 lg:hidden [&::-webkit-scrollbar]:hidden"
          >
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[12px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#EFF7FC] text-[#005A7C]'
                      : 'text-[#4F5B62] hover:bg-[#F1F4F7] hover:text-[#08749D]'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-[1280px] px-4 py-6 pb-24 sm:px-6 sm:py-8 lg:pb-10">
          <Outlet />
        </main>

        <footer className="mx-auto hidden max-w-[1280px] px-4 pb-8 text-[12px] text-[#4F5B62] sm:px-6 lg:block">
          <span className="inline-flex items-center gap-1.5">
            <BookOpenCheck className="h-3.5 w-3.5 text-[#08749D]" />
            প্রস্তুতি — নিজের গতিতে প্রস্তুতি
          </span>
        </footer>
      </div>

      {/* Mobile bottom navigation (primary destinations) */}
      <nav
        aria-label="মোবাইল প্রাথমিক নেভিগেশন"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DCE3E8] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="grid grid-cols-5">
          {mobileBottomItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-semibold transition-colors ${
                  isActive ? 'text-[#005A7C]' : 'text-[#4F5B62]'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
