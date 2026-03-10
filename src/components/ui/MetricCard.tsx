'use client'

import { ReactNode } from 'react'
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts'

type MetricCardProps = {
  label: string
  context?: string
  value: string
  icon: ReactNode
  trend?: number[]
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ value: number }>
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-100 rounded-lg px-2.5 py-1 shadow-md text-xs font-semibold text-[#0C0C0A]">
      {payload[0].value.toLocaleString('es-ES')}
    </div>
  )
}

export default function MetricCard({
  label,
  context = 'Últimos 6 meses',
  value,
  icon,
  trend,
}: MetricCardProps) {
  const raw = trend && trend.length >= 1 ? trend : [0, 0]
  const data = raw.map((v, i) => ({ i, v }))

  // Sanitize label for use as SVG gradient ID
  const gradId = 'fill-' + label.replace(/\s+/g, '-').toLowerCase()

  return (
    <div className="bg-white border border-gray-100 rounded-xl px-5 pt-5 pb-4 flex flex-col gap-1.5">
      {/* Line 1: icon + label */}
      <div className="flex items-center gap-2">
        <span className="text-[#F05A28]">{icon}</span>
        <span className="text-sm font-semibold text-[#0C0C0A]">{label}</span>
      </div>

      {/* Line 2: context */}
      <span className="text-xs text-gray-400">{context}</span>

      {/* Line 3: number + chart side by side */}
      <div className="flex items-center gap-3 mt-1">
        <span className="text-[1.75rem] font-bold text-[#0C0C0A] tracking-tight leading-none shrink-0">
          {value}
        </span>

        <div className="flex-1 h-[60px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 6, right: 2, left: 2, bottom: 6 }}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F05A28" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#F05A28" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip
                content={(props) => (
                  <ChartTooltip
                    active={props.active}
                    payload={props.payload as Array<{ value: number }>}
                  />
                )}
                cursor={false}
              />
              <Area
                type="monotone"
                dataKey="v"
                stroke="#F05A28"
                strokeWidth={2}
                fill={`url(#${gradId})`}
                dot={false}
                activeDot={{ r: 4, fill: '#F05A28', stroke: '#fff', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
