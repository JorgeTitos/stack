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
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Company } from '@/types'
import LogoMyStack from '@/components/ui/LogoMyStack'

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

export default function Sidebar({ company, onUpgradeClick }: SidebarProps) {
  const pathname = usePathname()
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
        className={`flex items-center gap-3 px-3 py-[10px] rounded-lg text-sm transition-colors ${
          isActive
            ? 'bg-white text-[#0C0C0A] font-medium'
            : 'text-[#6B7280] font-normal hover:bg-white hover:text-[#0C0C0A]'
        }`}
      >
        <Icon size={16} className={isActive ? 'text-[#F05A28]' : 'text-[#9CA3AF]'} />
        {label}
      </Link>
    )
  }

  const progressPct = Math.min((toolCount / FREE_LIMIT) * 100, 100)

  return (
    <>
      {/* Primary sidebar */}
      <aside className="w-60 shrink-0 h-screen sticky top-0 flex flex-col bg-[#F8F7F4]">
        {/* Logo */}
        <div className="h-16 flex items-center px-6">
          <LogoMyStack size={36} />
        </div>

        {/* Main navigation */}
        <nav className="flex-1 px-3 py-5 flex flex-col gap-2 overflow-y-auto">
          {mainNav.map(({ href, label, icon: Icon }) => renderLink(href, label, Icon))}
        </nav>

        {/* Bottom section */}
        <div className="px-3 pb-5 flex flex-col gap-1">
          {/* Configuración */}
          {renderLink('/settings', 'Configuración', Settings)}

          {/* Plan section */}
          <div className="mt-3">
            {company?.plan !== 'pro' ? (
              /* FREE plan card */
              <div
                className="bg-white rounded-xl p-4 flex flex-col gap-3"
                style={{ boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' }}
              >
                {/* Plan label */}
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-[11px] font-semibold tracking-[0.275px] uppercase"
                    style={{ color: '#16A34A', letterSpacing: '0.275px' }}
                  >
                    Plan Free
                  </span>
                  <TrendingUp size={13} className="text-green-500" />
                </div>

                {/* Tool count */}
                <p className="text-sm font-medium text-[#0C0C0A] leading-none">
                  {toolCount} de {FREE_LIMIT} herramientas
                </p>

                {/* Progress bar */}
                <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#F3F4F6' }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${progressPct}%`, backgroundColor: '#F05A28' }}
                  />
                </div>

                {/* Upgrade button */}
                <button
                  onClick={onUpgradeClick}
                  className="w-full py-2 text-white text-sm font-semibold rounded-lg transition-colors hover:opacity-90"
                  style={{ backgroundColor: '#F05A28' }}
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

    </>
  )
}
