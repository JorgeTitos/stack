'use client'

import { ChevronRight } from 'lucide-react'
import { Tool } from '@/types'
import { getHealthLabel, formatCurrency, formatDate } from '@/lib/utils'
import { HealthBadge } from '@/components/ui/Badge'
import ToolLogo from '@/components/ui/ToolLogo'

type ToolTableProps = {
  tools: Tool[]
  onRowClick: (tool: Tool) => void
}

function SeatBar({ active, total }: { active: number; total: number }) {
  const ratio = total > 0 ? active / total : 0
  const pct = Math.round(ratio * 100)

  const barColor =
    ratio >= 0.7 ? 'bg-green-500' :
    ratio >= 0.4 ? 'bg-orange-400' :
    'bg-red-500'

  return (
    <div>
      <div className="flex items-baseline gap-1.5 mb-1.5">
        <span className="text-sm font-medium text-[#0C0C0A] tabular-nums">
          {active}/{total}
        </span>
        <span className="text-xs text-gray-400 tabular-nums">{pct}%</span>
      </div>
      <div className="h-1.5 w-28 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

const COL = 'grid-cols-[2fr_1fr_1.3fr_1fr_1fr_1.3fr_20px]'

export default function ToolTable({ tools, onRowClick }: ToolTableProps) {
  if (tools.length === 0) {
    return (
      <div className="bg-[#F8F7F4] rounded-xl py-20 text-center">
        <p className="text-gray-400 text-sm">No hay herramientas todavía.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className={`grid ${COL} items-center px-5 pb-1`}>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Herramienta</span>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Categoría</span>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Uso</span>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Coste</span>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Renovación</span>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Estado</span>
        <span />
      </div>

      {tools.map((tool) => {
        const health = getHealthLabel(tool)
        return (
          <div
            key={tool.id}
            onClick={() => onRowClick(tool)}
            className={`grid ${COL} items-center bg-[#F8F7F4] rounded-xl px-5 py-4 cursor-pointer hover:bg-[#f0ede8] transition-colors`}
          >
            {/* Logo + Name */}
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <ToolLogo name={tool.name} />
              <span className="font-semibold text-[#0C0C0A] text-sm truncate">
                {tool.name}
              </span>
            </div>

            {/* Category chip */}
            <div>
              <span className="inline-block text-xs text-gray-600 bg-[#F3F3F1] px-2.5 py-1 rounded-full whitespace-nowrap">
                {tool.category}
              </span>
            </div>

            {/* Seats + progress bar */}
            <SeatBar active={tool.active_users} total={tool.total_licenses} />

            {/* Cost */}
            <div>
              <p className="text-sm font-bold text-[#0C0C0A] tabular-nums leading-tight">
                {formatCurrency(tool.monthly_cost)}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {tool.billing_period === 'annual' ? 'anual' : 'mensual'}
              </p>
            </div>

            {/* Renewal date */}
            <div>
              <p className="text-sm text-gray-600 tabular-nums">
                {formatDate(tool.renewal_date)}
              </p>
            </div>

            {/* Status badge */}
            <div>
              <HealthBadge label={health} />
            </div>

            {/* Arrow */}
            <ChevronRight size={15} className="text-gray-300" />
          </div>
        )
      })}
    </div>
  )
}
