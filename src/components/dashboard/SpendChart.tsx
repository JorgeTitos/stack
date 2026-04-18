'use client'

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { PieChart as PieChartIcon } from 'lucide-react'
import Image from 'next/image'
import { Tool } from '@/types'
import { formatCurrency, getHealthLabel } from '@/lib/utils'
import ToolLogo from '@/components/ui/ToolLogo'

const MONTH_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const DONUT_COLORS = ['#F05A28', '#E8835A', '#D4A574', '#C4956A', '#B8835A']
const FUTURE_BAR_H = 8

type EvolutionPoint = {
  label: string
  fullLabel: string
  value: number
  lineValue: number | null
  isFuture: boolean
  isCurrentMonth: boolean
  index: number
}

/**
 * 12-month window starting from the month the user registered.
 * Example: registered March 2025 → shows Mar 2025 – Feb 2026.
 */
function buildWindowData(tools: Tool[], userCreatedAt: Date): EvolutionPoint[] {
  const now = new Date()
  const startYear = userCreatedAt.getFullYear()
  const startMonth = userCreatedAt.getMonth()

  return Array.from({ length: 12 }, (_, i) => {
    const totalMonthOffset = startMonth + i
    const year = startYear + Math.floor(totalMonthOffset / 12)
    const monthIdx = totalMonthOffset % 12
    const label = MONTH_NAMES[monthIdx]

    const windowStart = new Date(year, monthIdx, 1)
    const todayStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const isCurrentMonth = windowStart.getTime() === todayStart.getTime()
    const isFuture = windowStart > todayStart

    const endOfMonth = new Date(year, monthIdx + 1, 0, 23, 59, 59, 999)

    const value = isFuture
      ? 0
      : Math.round(
          tools.reduce((sum, t) =>
            new Date(t.created_at) <= endOfMonth ? sum + Number(t.monthly_cost) : sum
          , 0) * 100
        ) / 100

    return {
      label,
      fullLabel: `${label} ${year}`,
      value,
      lineValue: isFuture ? null : value,
      isFuture,
      isCurrentMonth,
      index: i,
    }
  })
}

/* ─── Tooltip ─── */
function BarTooltip({
  active,
  payload,
  data,
}: {
  active?: boolean
  payload?: Array<{ value: number; payload: EvolutionPoint }>
  data: EvolutionPoint[]
}) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  if (point.isFuture) return null

  const prev = data[point.index - 1]
  const delta =
    prev && prev.value > 0 && !prev.isFuture
      ? Math.round(((point.value - prev.value) / prev.value) * 100)
      : null

  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1px solid #E2E2E2',
        boxShadow: '0px 4px 23px rgba(0,0,0,0.1)',
        borderRadius: '10px',
        padding: '12px 16px',
        pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '13px', marginBottom: '4px' }}>
        <span style={{ fontSize: '14px', color: '#888888', fontWeight: 400 }}>{point.fullLabel}</span>
        {delta !== null && (
          <span style={{ fontSize: '8px', color: '#127900', fontWeight: 400 }}>
            {delta > 0 ? '+' : ''}{delta}%
          </span>
        )}
      </div>
      <p style={{ fontSize: '14px', fontWeight: 600, color: '#000000', margin: 0 }}>
        Gasto: {formatCurrency(point.value)}
      </p>
    </div>
  )
}

/* ─── Custom bar shape ─── */
interface BarShapeProps {
  x?: number
  y?: number
  width?: number
  height?: number
  isFuture?: boolean
  isCurrentMonth?: boolean
  value?: number | [number, number]
  background?: { x?: number; y?: number; width?: number; height?: number }
}

function CustomBarShape(props: BarShapeProps) {
  const { x = 0, y = 0, width = 0, height = 0, isFuture, isCurrentMonth, value, background } = props
  const bgBottom = (background?.y ?? 0) + (background?.height ?? 0)
  const numValue = Array.isArray(value) ? value[1] - value[0] : (value ?? 0)

  if (isFuture || numValue <= 0) {
    return (
      <rect
        x={x + 1} y={bgBottom - FUTURE_BAR_H}
        width={Math.max(0, width - 2)} height={FUTURE_BAR_H}
        rx={2} ry={2}
        fill={isFuture ? '#E5E3DF' : 'rgba(255,174,147,0.45)'}
      />
    )
  }

  const r = Math.min(4, width / 2)
  return (
    <rect
      x={x} y={y} width={width} height={height}
      rx={r} ry={r}
      fill={isCurrentMonth ? 'url(#barCurrentGrad)' : '#FFAE93'}
    />
  )
}


/* ─── Evolution bar chart ─── */
export function EvolutionBarChart({ tools, userCreatedAt }: { tools: Tool[]; userCreatedAt: Date }) {
  const data = buildWindowData(tools, userCreatedAt)

  return (
    <ResponsiveContainer width="100%" height={180} style={{ overflow: 'visible' }}>
      <ComposedChart data={data} margin={{ top: 12, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="barCurrentGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EA512E" />
            <stop offset="100%" stopColor="#842E1A" />
          </linearGradient>
        </defs>

        <XAxis
          dataKey="label"
          tick={{ fontSize: 10, fill: '#9CA3AF', fontFamily: 'Inter, sans-serif' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis hide />

        <Tooltip
          content={(p) => (
            <BarTooltip
              active={p.active}
              payload={p.payload as Array<{ value: number; payload: EvolutionPoint }>}
              data={data}
            />
          )}
          cursor={{ fill: 'rgba(0,0,0,0.03)' }}
        />

        <Bar
          dataKey="value"
          maxBarSize={40}
          isAnimationActive={false}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          shape={(shapeProps: any) => <CustomBarShape {...shapeProps} />}
        />

        {/* Trend line — only drawn over non-null (real) months */}
        <Line
          type="monotone"
          dataKey="lineValue"
          stroke="#F05A28"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#F05A28', stroke: '#fff', strokeWidth: 2 }}
          connectNulls={false}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

/* ─── Empty state helper ─── */
function EmptyState({
  icon, title, description, action,
}: {
  icon: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-2 text-center px-4 py-8 rounded-lg bg-[#F8F7F4]">
      <span className="text-gray-300">{icon}</span>
      <p className="text-sm font-semibold text-gray-400">{title}</p>
      <p className="text-xs text-gray-400 max-w-[220px] leading-relaxed">{description}</p>
      {action}
    </div>
  )
}

/* ─── Default export: donut + critical tools modules ─── */
type Props = { tools: Tool[] }

export default function SpendChart({ tools }: Props) {
  const isEmpty = tools.length === 0

  /* Donut */
  const catMap = new Map<string, number>()
  for (const t of tools) {
    catMap.set(t.category, (catMap.get(t.category) ?? 0) + Number(t.monthly_cost))
  }
  const donutData = Array.from(catMap.entries())
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([name, value], i) => ({ name, value, color: DONUT_COLORS[i % DONUT_COLORS.length] }))
  const donutTotal = donutData.reduce((s, d) => s + d.value, 0)

  /* Critical tools */
  const criticalTools = tools
    .map((t) => ({ tool: t, label: getHealthLabel(t) }))
    .filter(({ label }) => label === 'Crítica' || label === 'A revisar')
    .sort((a, b) => {
      if (a.label === 'Crítica' && b.label !== 'Crítica') return -1
      if (a.label !== 'Crítica' && b.label === 'Crítica') return 1
      const rA = a.tool.total_licenses > 0 ? a.tool.active_users / a.tool.total_licenses : 0
      const rB = b.tool.total_licenses > 0 ? b.tool.active_users / b.tool.total_licenses : 0
      return rA - rB
    })
    .slice(0, 3)

  const MOD: React.CSSProperties = {
    backgroundColor: '#F8F7F4',
    border: '1px solid #F3F4F6',
    borderRadius: '16px',
    padding: '20px',
  }

  return (
    <div className="grid grid-cols-2 gap-4">

      {/* Gasto por categoría */}
      <div style={{ ...MOD, minHeight: '300px' }} className="flex flex-col">
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-[#0C0C0A]">Gasto por categoría</h2>
          <p className="text-[11.8px] text-[#9CA3AF] mt-0.5">Distribución del gasto en software</p>
        </div>

        {isEmpty || donutData.length === 0 ? (
          <EmptyState
            icon={<PieChartIcon size={28} />}
            title="Sin datos todavía"
            description="El desglose por categoría aparecerá aquí cuando añadas herramientas."
          />
        ) : (
          <div className="flex gap-4 flex-1 min-h-0 items-center">
            {/* Legend */}
            <div className="flex flex-col justify-center gap-3 flex-1 min-w-0">
              {donutData.map((entry) => {
                const pct = donutTotal > 0 ? Math.round((entry.value / donutTotal) * 100) : 0
                return (
                  <div key={entry.name} className="flex items-center gap-2">
                    <span
                      className="shrink-0 rounded-full"
                      style={{ width: '11px', height: '11px', backgroundColor: entry.color }}
                    />
                    <span className="text-sm text-[#6B7280] flex-1 truncate">{entry.name}</span>
                    <span className="text-sm font-semibold text-[#0C0C0A] tabular-nums">{pct}%</span>
                  </div>
                )
              })}
            </div>

            {/* Donut */}
            <div className="shrink-0" style={{ width: '180px', height: '180px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    content={(p) => {
                      if (!p.active || !p.payload?.length) return null
                      const item = p.payload[0] as { name: string; value: number }
                      const pct = donutTotal > 0 ? Math.round((item.value / donutTotal) * 100) : 0
                      return (
                        <div className="bg-white border border-gray-100 rounded-lg px-3 py-2 shadow-md text-xs">
                          <p className="font-semibold text-[#0C0C0A]">{item.name}</p>
                          <p className="text-gray-500 mt-0.5">{formatCurrency(item.value)} · {pct}%</p>
                        </div>
                      )
                    }}
                  />
                  <Pie
                    data={donutData}
                    cx="50%" cy="50%"
                    innerRadius={54} outerRadius={84}
                    paddingAngle={donutData.length > 1 ? 3 : 0}
                    dataKey="value"
                    strokeWidth={0}
                    startAngle={90} endAngle={-270}
                    isAnimationActive={false}
                  >
                    {donutData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Herramientas críticas */}
      <div style={{ ...MOD, minHeight: '300px' }} className="flex flex-col">
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-[#0C0C0A]">Herramientas críticas</h2>
          <p className="text-[11.8px] text-[#9CA3AF] mt-0.5">Revisa el apartado de insights para ver más detalle</p>
        </div>

        {isEmpty || criticalTools.length === 0 ? (
          /* Empty state: Homer image, no text */
          <div className="flex flex-1 items-center justify-center">
            <Image
              src="/empty-state.png"
              alt=""
              width={200}
              height={140}
              style={{ objectFit: 'contain', maxWidth: '100%', maxHeight: '200px' }}
            />
          </div>
        ) : (
          <div className="flex flex-col">
            {criticalTools.map(({ tool, label }, i) => {
              const ratio = tool.total_licenses > 0 ? tool.active_users / tool.total_licenses : 0
              const pct = Math.round(ratio * 100)
              const barColor = label === 'Crítica' ? '#EF4444' : '#FB923C'
              const isLast = i === criticalTools.length - 1

              return (
                <div
                  key={tool.id}
                  className="flex items-center justify-between px-5 py-4"
                  style={{ borderBottom: isLast ? 'none' : '1px solid #EEEEEE' }}
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <ToolLogo name={tool.name} size="sm" />
                    <span className="text-sm font-semibold text-[#0C0C0A] truncate">{tool.name}</span>
                  </div>

                  <div className="flex flex-col gap-1.5 flex-1 min-w-0 px-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-medium text-[#0C0C0A]">
                        {tool.active_users}/{tool.total_licenses}
                      </span>
                      <span className="text-[11.8px] text-[#9CA3AF]">{pct}%</span>
                    </div>
                    <div
                      className="rounded-full overflow-hidden"
                      style={{ width: '112px', height: '6px', backgroundColor: '#F3F4F6' }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col items-end flex-1">
                    <span className="text-sm font-bold text-[#0C0C0A]">
                      {formatCurrency(Number(tool.monthly_cost))}
                    </span>
                    <span className="text-xs font-normal text-[#9CA3AF]">mensual</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

    </div>
  )
}
