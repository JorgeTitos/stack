'use client'

import { usePathname } from 'next/navigation'
import { Plus } from 'lucide-react'
import Sidebar from './Sidebar'
import PageHeader from './PageHeader'
import { Company } from '@/types'

const PAGE_NAMES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/stack': 'Stack',
  '/insights': 'Insights',
  '/resumen': 'Resumen mensual',
  '/analytics': 'Analytics',
}

type Props = {
  company: Company | null
  onUpgradeClick: () => void
  onAddTool: () => void
  children: React.ReactNode
}

export default function AppShell({ company, onUpgradeClick, onAddTool, children }: Props) {
  const pathname = usePathname()
  const pageName = PAGE_NAMES[pathname] ?? ''

  const addButton = (
    <button
      onClick={onAddTool}
      className="flex items-center gap-2 text-white text-sm font-medium px-4 py-[10px] rounded-lg hover:opacity-90 transition-colors"
      style={{ backgroundColor: '#F05A28' }}
    >
      <Plus size={16} />
      Añadir herramienta
    </button>
  )

  return (
    <div className="flex h-screen bg-[#F8F7F4] overflow-hidden">
      <Sidebar company={company} onUpgradeClick={onUpgradeClick} />

      {/* Content card */}
      <div className="flex-1 flex flex-col min-w-0 p-3 overflow-hidden">
        <div
          className="flex-1 overflow-y-auto bg-white"
          style={{ borderRadius: '24px', maxHeight: '1010px' }}
        >
          <PageHeader title={pageName} action={addButton} />
          {children}
        </div>
      </div>
    </div>
  )
}
