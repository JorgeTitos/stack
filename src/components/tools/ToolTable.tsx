'use client'

import { Tool } from '@/types'
import { getHealthLabel, formatCurrency, formatDate } from '@/lib/utils'
import { HealthBadge } from '@/components/ui/Badge'

type ToolTableProps = {
  tools: Tool[]
  onRowClick: (tool: Tool) => void
}

export default function ToolTable({ tools, onRowClick }: ToolTableProps) {
  if (tools.length === 0) {
    return (
      <div className="bg-white border border-gray-100 rounded-xl py-20 text-center">
        <p className="text-gray-400 text-sm">No hay herramientas todavía.</p>
      </div>
    )
  }

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[#F8F7F4] border-b border-gray-100">
            <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide">
              Herramienta
            </th>
            <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide">
              Categoría
            </th>
            <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide">
              Coste
            </th>
            <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide">
              Asientos
            </th>
            <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide">
              Próx. renovación
            </th>
            <th className="text-left px-5 py-3 font-medium text-gray-500 text-xs uppercase tracking-wide">
              Estado
            </th>
          </tr>
        </thead>
        <tbody>
          {tools.map((tool, idx) => {
            const health = getHealthLabel(tool)
            return (
              <tr
                key={tool.id}
                onClick={() => onRowClick(tool)}
                className={`cursor-pointer hover:bg-[#F8F7F4] transition-colors ${
                  idx < tools.length - 1 ? 'border-b border-gray-50' : ''
                }`}
              >
                <td className="px-5 py-4 font-medium text-[#0C0C0A]">
                  {tool.name}
                </td>
                <td className="px-5 py-4 text-gray-500">{tool.category}</td>
                <td className="px-5 py-4 text-gray-700 tabular-nums">
                  <span>{formatCurrency(tool.monthly_cost)}/mes</span>
                  {tool.billing_period === 'annual' && (
                    <span className="block text-xs text-gray-400">(anual)</span>
                  )}
                </td>
                <td className="px-5 py-4 text-gray-500 tabular-nums">
                  {tool.active_users}/{tool.total_licenses}
                </td>
                <td className="px-5 py-4 text-gray-500">
                  {formatDate(tool.renewal_date)}
                </td>
                <td className="px-5 py-4">
                  <HealthBadge label={health} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
