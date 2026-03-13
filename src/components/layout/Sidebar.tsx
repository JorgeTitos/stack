'use client'

import { useEffect, useState } from 'react'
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
import { supabase } from '@/lib/supabase'
import { Company } from '@/types'

const FREE_LIMIT = 5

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
  const [toolCount, setToolCount] = useState(0)

  useEffect(() => {
    if (!company?.id) return
    supabase
      .from('tools')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', company.id)
      .then(({ count }) => setToolCount(count ?? 0))
  }, [company?.id])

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
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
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

  const atLimit = toolCount >= FREE_LIMIT
  const progressPct = Math.min((toolCount / FREE_LIMIT) * 100, 100)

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

        {/* Main navigation */}
        <nav className="flex-1 px-3 py-5 flex flex-col gap-1 overflow-y-auto">
          {mainNav.map(({ href, label, icon: Icon }) => renderLink(href, label, Icon))}
        </nav>

        {/* Bottom section */}
        <div className="px-3 pb-5 flex flex-col gap-1">
          {/* Configuración */}
          {renderLink('/settings', 'Configuración', Settings)}

          {/* Plan section */}
          <div className="mt-3 border-t border-gray-100 pt-4">
            {company?.plan !== 'pro' ? (
              /* FREE plan card */
              <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3 shadow-sm">
                {/* Plan label */}
                <div className="flex items-center gap-1.5">
                  <TrendingUp size={13} className="text-green-500" />
                  <span className="text-[11px] font-semibold text-green-600 tracking-wide uppercase">
                    Plan Free
                  </span>
                </div>

                {/* Tool count */}
                <p className="text-sm font-medium text-[#0C0C0A] leading-none">
                  {toolCount} de {FREE_LIMIT} herramientas
                </p>

                {/* Progress bar */}
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${progressPct}%`, backgroundColor: '#F05A28' }}
                  />
                </div>

                {/* Upgrade button */}
                <button
                  onClick={onUpgradeClick}
                  className="w-full py-2 bg-[#F05A28] text-white text-sm font-semibold rounded-lg hover:bg-[#d94e20] transition-colors"
                >
                  Pasar a Pro
                </button>
              </div>
            ) : (
              /* PRO plan badge */
              <div className="px-1">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F05A28] text-white">
                  PRO
                </span>
              </div>
            )}
          </div>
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
          <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
            {settingsNav.map(({ href, label, icon: Icon }) => renderLink(href, label, Icon))}
          </nav>
        </aside>
      )}
    </>
  )
}
