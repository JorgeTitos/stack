'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { Tool, ToolCategory } from '@/types'
import { formatCurrency } from '@/lib/utils'

const CATEGORY_COLORS: Record<ToolCategory, string> = {
  Diseño: '#6366f1',
  Comunicación: '#0ea5e9',
  Productividad: '#10b981',
  CRM: '#f59e0b',
  Desarrollo: '#8b5cf6',
  Otros: '#94a3b8',
}

type ChartEntry = {
  name: ToolCategory
  value: number
  color: string
}

type TooltipProps = {
  active?: boolean
  payload?: Array<{ name: string; value: number; payload: ChartEntry }>
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null
  const entry = payload[0]
  return (
    <div className="bg-white border border-gray-100 shadow-md rounded-lg px-3 py-2 text-xs">
      <p className="font-medium text-[#0C0C0A]">{entry.name}</p>
      <p className="text-gray-500 mt-0.5">{formatCurrency(entry.value)}/mes</p>
    </div>
  )
}

export default function SpendChart({ tools }: { tools: Tool[] }) {
  // Donut data: group by category
  const dataMap = new Map<ToolCategory, number>()
  for (const tool of tools) {
    dataMap.set(
      tool.category,
      (dataMap.get(tool.category) ?? 0) + Number(tool.monthly_cost)
    )
  }

  const donutData: ChartEntry[] = Array.from(dataMap.entries())
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([category, value]) => ({
      name: category,
      value,
      color: CATEGORY_COLORS[category],
    }))

  const total = donutData.reduce((sum, d) => sum + d.value, 0)

  // Bar data: by tool, sorted desc by cost
  const barData = tools
    .filter((t) => Number(t.monthly_cost) > 0)
    .sort((a, b) => Number(b.monthly_cost) - Number(a.monthly_cost))
    .map((t) => ({
      name: t.name,
      value: Number(t.monthly_cost),
      color: CATEGORY_COLORS[t.category],
    }))

  const maxValue = barData.length > 0 ? barData[0].value : 1
  const isEmpty = tools.length === 0

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Left: Donut chart by category */}
      <div className="bg-white border border-gray-100 rounded-xl p-6">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-6">
          Gasto por categoría
        </h2>

        {isEmpty || donutData.length === 0 ? (
          <div className="flex items-center justify-center h-48 text-sm text-gray-400">
            Sin datos todavía
          </div>
        ) : (
          <div className="flex items-center gap-6">
            {/* Donut */}
            <div className="relative w-52 h-52 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={90}
                    paddingAngle={donutData.length > 1 ? 2 : 0}
                    dataKey="value"
                    strokeWidth={0}
                    startAngle={90}
                    endAngle={-270}
                  >
                    {donutData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs text-gray-400">Total</span>
                <span className="text-sm font-semibold text-[#0C0C0A] tabular-nums">
                  {formatCurrency(total)}
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="flex-1 flex flex-col gap-3 min-w-0">
              {donutData.map((entry) => {
                const pct = total > 0 ? Math.round((entry.value / total) * 100) : 0
                return (
                  <div key={entry.name} className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-sm text-gray-600 flex-1 min-w-0 truncate">
                      {entry.name}
                    </span>
                    <span className="text-sm font-medium text-[#0C0C0A] tabular-nums shrink-0">
                      {formatCurrency(entry.value)}
                    </span>
                    <span className="text-xs text-gray-400 tabular-nums w-8 text-right shrink-0">
                      {pct}%
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right: Horizontal bars by tool */}
      <div className="bg-white border border-gray-100 rounded-xl p-6">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-6">
          Coste por herramienta
        </h2>

        {isEmpty || barData.length === 0 ? (
          <div className="flex items-center justify-center h-48 text-sm text-gray-400">
            Sin datos todavía
          </div>
        ) : (
          <div className="flex flex-col gap-3 justify-center h-52 overflow-y-auto">
            {barData.map((item) => {
              const pct = (item.value / maxValue) * 100
              return (
                <div key={item.name} className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 w-24 truncate shrink-0">
                    {item.name}
                  </span>
                  <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                  <span className="text-sm font-medium text-[#0C0C0A] tabular-nums w-20 text-right shrink-0">
                    {formatCurrency(item.value)}/mes
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
