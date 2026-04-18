'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { User, Building2 } from 'lucide-react'
import Sidebar from './Sidebar'
import PageHeader from './PageHeader'
import { Company } from '@/types'

const NAV_ITEMS = [
  { href: '/settings', label: 'Mi perfil', icon: User },
  { href: '/company', label: 'Compañía', icon: Building2 },
]

type Props = {
  company: Company | null
  onUpgradeClick: () => void
  children: React.ReactNode
}

export default function SettingsShell({ company, onUpgradeClick, children }: Props) {
  const pathname = usePathname()

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: '#F8F7F4' }}>
      {/* Sidebar 1 — full height, no header above */}
      <Sidebar company={company} onUpgradeClick={onUpgradeClick} />

      {/* Sidebar 2 — full height, no header above */}
      <nav className="w-52 shrink-0 h-screen px-3 py-4 flex flex-col gap-1" style={{ backgroundColor: '#F8F7F4' }}>
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-[10px] rounded-lg text-sm transition-colors"
              style={{
                backgroundColor: isActive ? '#FFFFFF' : 'transparent',
                color: isActive ? '#F05A28' : '#6B7280',
                fontWeight: isActive ? 500 : 400,
              }}
            >
              <Icon size={16} style={{ color: isActive ? '#F05A28' : '#9CA3AF' }} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Content area — header only here, then white rounded card */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden p-3">
        <div className="flex-1 flex flex-col bg-white overflow-hidden" style={{ borderRadius: '24px' }}>
          <PageHeader title="Configuración" />
          <div className="flex-1 overflow-y-auto px-10 py-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
