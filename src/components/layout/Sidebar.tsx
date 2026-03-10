'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Layers,
  Lightbulb,
  CalendarDays,
  TrendingUp,
  Settings,
  User,
  Building2,
} from 'lucide-react'
import { Company } from '@/types'

type SidebarProps = {
  company: Company | null
  onUpgradeClick?: () => void
}

const mainNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/stack', label: 'Stack', icon: Layers },
  { href: '/insights', label: 'Insights', icon: Lightbulb },
  { href: '/resumen', label: 'Resumen mensual', icon: CalendarDays },
  { href: '/analytics', label: 'Analytics', icon: TrendingUp },
]

const settingsNav = [
  { href: '/settings', label: 'Mi perfil', icon: User },
  { href: '/company', label: 'Compañía', icon: Building2 },
]

export default function Sidebar({ company, onUpgradeClick }: SidebarProps) {
  const pathname = usePathname()
  const isSettingsPath = pathname === '/settings' || pathname === '/company'

  const renderLink = (
    href: string,
    label: string,
    Icon: React.ComponentType<{ size?: number | string; className?: string }>
  ) => {
    const isActive = pathname === href
    return (
      <Link
        key={href}
        href={href}
        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
          isActive
            ? 'bg-[#F8F7F4] text-[#0C0C0A] font-medium'
            : 'text-gray-500 hover:bg-[#F8F7F4] hover:text-[#0C0C0A]'
        }`}
      >
        <Icon size={16} className={isActive ? 'text-[#F05A28]' : 'text-gray-400'} />
        {label}
      </Link>
    )
  }

  return (
    <>
      {/* Primary sidebar */}
      <aside className="w-60 shrink-0 h-screen sticky top-0 flex flex-col bg-white border-r border-gray-100">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <span className="text-lg font-bold" style={{ fontFamily: 'var(--font-fraunces)' }}>
            My<span style={{ color: '#F05A28' }}>Stack</span>
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5 overflow-y-auto">
          {mainNav.map(({ href, label, icon: Icon }) => renderLink(href, label, Icon))}

          <div className="my-2 border-t border-gray-100" />

          {/* Configuración — single entry leading to settings sub-nav */}
          {renderLink('/settings', 'Configuración', Settings)}
        </nav>

        {/* Plan badge + upgrade */}
        <div className="px-3 py-4 border-t border-gray-100 flex flex-col gap-2">
          <div className="px-3">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                company?.plan === 'pro'
                  ? 'bg-[#F05A28] text-white'
                  : 'bg-gray-100 text-gray-500'
              }`}
            >
              {company?.plan === 'pro' ? 'PRO' : 'FREE'}
            </span>
          </div>
          {company?.plan !== 'pro' && (
            <button
              onClick={onUpgradeClick}
              className="mx-3 px-3 py-2 bg-[#F05A28] text-white text-sm font-medium rounded-lg hover:bg-[#d94e20] transition-colors"
            >
              Upgrade a Pro
            </button>
          )}
        </div>
      </aside>

      {/* Secondary sidebar — visible only on settings routes */}
      {isSettingsPath && (
        <aside className="w-52 shrink-0 h-screen sticky top-0 flex flex-col bg-white border-r border-gray-100">
          <div className="h-16 flex items-center px-6 border-b border-gray-100">
            <h2
              className="text-base font-semibold text-[#0C0C0A]"
              style={{ fontFamily: 'var(--font-fraunces)' }}
            >
              Configuración
            </h2>
          </div>
          <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
            {settingsNav.map(({ href, label, icon: Icon }) => renderLink(href, label, Icon))}
          </nav>
        </aside>
      )}
    </>
  )
}
