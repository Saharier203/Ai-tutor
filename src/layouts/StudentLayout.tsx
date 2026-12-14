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
  PlusCircle,
  Settings,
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
  { to: '/exams/new', label: 'নতুন পরীক্ষা', icon: PlusCircle },
  { to: '/exams/history', label: 'পরীক্ষার ইতিহাস', icon: History },
  { to: '/results', label: 'ফলাফল', icon: BarChart3 },
  { to: '/answer-sheets', label: 'উত্তরপত্র', icon: FileText },
  { to: '/performance', label: 'পারফরম্যান্স', icon: TrendingUp },
  { to: '/subscription', label: 'সাবস্ক্রিপশন', icon: CreditCard },
  { to: '/profile', label: 'প্রোফাইল', icon: UserRound },
  { to: '/account', label: 'অ্যাকাউন্ট সেটিংস', icon: Settings },
  { to: '/notifications', label: 'নোটিফিকেশন', icon: Bell },
  { to: '/support', label: 'সহায়তা', icon: LifeBuoy },
]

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
      <header className="border-b border-[#DCE3E8] bg-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/dashboard" aria-label="প্রস্তুতি ড্যাশবোর্ড">
            <BrandMark size="sm" />
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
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
              className="flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE3E8] px-2.5 text-[12px] font-semibold text-[#4F5B62] transition-colors hover:border-[#A9CADB] hover:text-[#08749D]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">লগ আউট</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="শিক্ষার্থী নেভিগেশন"
          className="mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:px-5 [&::-webkit-scrollbar]:hidden"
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

      <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="mx-auto max-w-[1280px] px-4 pb-8 text-[12px] text-[#4F5B62] sm:px-6">
        <span className="inline-flex items-center gap-1.5">
          <BookOpenCheck className="h-3.5 w-3.5 text-[#08749D]" />
          প্রস্তুতি — নিজের গতিতে প্রস্তুতি
        </span>
      </footer>
    </div>
  )
}
