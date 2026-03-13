'use client'

import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import { TrendingUp, LayoutGrid, PieChart as PieChartIcon } from 'lucide-react'
import { Tool } from '@/types'
import { formatCurrency } from '@/lib/utils'
import ToolLogo from '@/components/ui/ToolLogo'

const MONTH_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const DONUT_COLORS = ['#F05A28', '#E8835A', '#D4A574', '#C4956A', '#B8835A']

type EvolutionPoint = { label: string; value: number }

/**
 * For each calendar month from `startDate` to today, sum the monthly_cost
 * of every tool whose created_at falls on or before the last instant of that month.
 * Returns only real, computed data — no invented values.
 */
function buildEvolutionData(tools: Tool[], startDate: string): EvolutionPoint[] {
  const start = new Date(startDate)
  const now = new Date()

  // Normalise: start from the 1st of the start month
  let year = start.getFullYear()
  let month = start.getMonth()
  const endYear = now.getFullYear()
  const endMonth = now.getMonth()

  const result: EvolutionPoint[] = []

  while (year < endYear || (year === endYear && month <= endMonth)) {
    // Last millisecond of this month
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999)

    const monthTotal = tools.reduce((sum, tool) => {
      const toolCreated = new Date(tool.created_at)
      return toolCreated <= endOfMonth ? sum + Number(tool.monthly_cost) : sum
    }, 0)

    result.push({
      label: MONTH_NAMES[month],
      value: Math.round(monthTotal * 100) / 100,
    })

    month++
    if (month > 11) { month = 0; year++ }
  }

  return result
}

function yFmt(v: number) {
  if (v >= 1000) return `€${(v / 1000).toFixed(1)}k`
  return `€${v}`
}

function AreaTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-100 rounded-lg px-3 py-2 shadow-md text-xs">
      <p className="text-gray-400 mb-0.5">{label}</p>
      <p className="font-semibold text-[#0C0C0A]">{formatCurrency(payload[0].value)}</p>
    </div>
  )
}

const CARD = 'bg-white border border-gray-100 rounded-xl p-5'
const CHART_H = 'h-[168px]'

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center h-[168px] gap-2 text-center px-4 rounded-lg bg-[#F8F7F4]">
      <span className="text-gray-300">{icon}</span>
      <p className="text-sm font-semibold text-gray-400">{title}</p>
      <p className="text-xs text-gray-400 max-w-[220px] leading-relaxed">{description}</p>
      {action}
    </div>
  )
}

// Ghost data: [xPct 0–1, heightPct 0–1 from bottom]
const GHOST_POINTS: [number, number][] = [
  [0/6, 0.32],
  [1/6, 0.52],
  [2/6, 0.44],
  [3/6, 0.68],
  [4/6, 0.58],
  [5/6, 0.84],
  [6/6, 0.72],
]

function GhostEvolutionChart() {
  const W = 400
  const H = 168
  const pL = 44  // y-axis gutter
  const pR = 8
  const pT = 10
  const pB = 28  // x-axis gutter
  const cW = W - pL - pR
  const cH = H - pT - pB

  const pts = GHOST_POINTS.map(([xPct, yPct]) => ({
    x: pL + xPct * cW,
    y: pT + cH - yPct * cH,
  }))

  // Smooth cubic-bezier path
  const linePath = pts.reduce((d, p, i) => {
    if (i === 0) return `M ${p.x},${p.y}`
    const prev = pts[i - 1]
    const cx = (prev.x + p.x) / 2
    return `${d} C ${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`
  }, '')
  const areaPath = `${linePath} L ${pts[pts.length - 1].x},${pT + cH} L ${pts[0].x},${pT + cH} Z`

  return (
    <div className="relative flex-1 min-h-0 rounded-lg overflow-hidden">
      {/* Ghost chart */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-full"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ghostGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#E8E6E1" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#E8E6E1" stopOpacity={0.2} />
          </linearGradient>
        </defs>

        {/* Y-axis ghost pill labels */}
        {[0.25, 0.55, 0.85].map((pct, i) => (
          <rect key={i}
            x={4} y={pT + cH - pct * cH - 4}
            width={28} height={8} rx={4}
            fill="#E8E6E1"
          />
        ))}

        {/* Horizontal grid lines */}
        {[0.25, 0.55, 0.85].map((pct, i) => (
          <line key={i}
            x1={pL} y1={pT + cH - pct * cH}
            x2={W - pR} y2={pT + cH - pct * cH}
            stroke="#E8E6E1" strokeWidth={1}
          />
        ))}

        {/* Area fill */}
        <path d={areaPath} fill="url(#ghostGrad)" />
        {/* Line */}
        <path d={linePath} fill="none" stroke="#D9D6CF" strokeWidth={2} />

        {/* X-axis ghost pill labels */}
        {pts.map((p, i) => (
          <rect key={i}
            x={p.x - 12} y={pT + cH + 8}
            width={24} height={8} rx={4}
            fill="#E8E6E1"
          />
        ))}
      </svg>

      {/* Overlay message */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center px-6">
        <span style={{ color: '#9E9B94' }}><TrendingUp size={28} /></span>
        <p className="text-sm font-semibold" style={{ color: '#6B6860' }}>Aún no hay suficientes datos</p>
        <p className="text-xs max-w-[200px] leading-relaxed" style={{ color: '#8C8880' }}>
          Añade tus herramientas y vuelve el mes que viene para ver cómo evoluciona tu gasto.
        </p>
      </div>
    </div>
  )
}


type Props = { tools: Tool[]; companyCreatedAt?: string; onAddTool?: () => void }

export default function SpendChart({ tools, companyCreatedAt, onAddTool }: Props) {
  const isEmpty = tools.length === 0

  /* ── Chart 1: Evolución real ── */
  // Determine start date: company creation or earliest tool
  const earliestTool = tools.reduce<string | null>((min, t) => {
    return min === null || t.created_at < min ? t.created_at : min
  }, null)
  const startDate = companyCreatedAt ?? earliestTool

  const evolutionData: EvolutionPoint[] = startDate
    ? buildEvolutionData(tools, startDate)
    : []
  /* ── Chart 2: Top 5 ── */
  const top5 = [...tools]
    .filter((t) => Number(t.monthly_cost) > 0)
    .sort((a, b) => Number(b.monthly_cost) - Number(a.monthly_cost))
    .slice(0, 5)
  const maxCost = top5.length > 0 ? Number(top5[0].monthly_cost) : 1

  /* ── Chart 3: Donut por categoría ── */
  const catMap = new Map<string, number>()
  for (const t of tools) {
    catMap.set(t.category, (catMap.get(t.category) ?? 0) + Number(t.monthly_cost))
  }
  const donutData = Array.from(catMap.entries())
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([name, value], i) => ({ name, value, color: DONUT_COLORS[i % DONUT_COLORS.length] }))
  const donutTotal = donutData.reduce((s, d) => s + d.value, 0)

  return (
    <div className="flex flex-col gap-4">

    {/* ── Fila 1: Evolución + Donut (50/50) ── */}
    <div className="grid grid-cols-2 gap-4 items-stretch">

      {/* ── 1. Evolución mensual ── */}
      <div className={`${CARD} flex flex-col`}>
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-[#0C0C0A]">Evolución del gasto</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {evolutionData.length >= 2
              ? `Desde el inicio · ${evolutionData.length} meses`
              : 'Desde el inicio'}
          </p>
        </div>

        {evolutionData.length < 2 ? (
          <div className="flex flex-col flex-1 min-h-0">
            <GhostEvolutionChart />
          </div>
        ) : (
          <div className={CHART_H}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={evolutionData}
                margin={{ top: 4, right: 4, left: -8, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="evolGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F05A28" stopOpacity={0.12} />
                    <stop offset="100%" stopColor="#F05A28" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: '#9CA3AF' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#9CA3AF' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={yFmt}
                  width={48}
                />
                <Tooltip
                  content={(p) => (
                    <AreaTooltip
                      active={p.active}
                      payload={p.payload as Array<{ value: number }>}
                      label={p.label as string}
                    />
                  )}
                  cursor={{ stroke: '#F05A28', strokeWidth: 1, strokeDasharray: '4 2' }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#F05A28"
                  strokeWidth={2}
                  fill="url(#evolGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#F05A28', stroke: '#fff', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* ── 2. Donut por categoría ── */}
      <div className={`${CARD} flex flex-col`}>
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-[#0C0C0A]">Por categoría</h2>
          <p className="text-xs text-gray-400 mt-0.5">Distribución del gasto</p>
        </div>

        {isEmpty || donutData.length === 0 ? (
          <EmptyState
            icon={<PieChartIcon size={28} />}
            title="Sin datos todavía"
            description="El desglose por categoría aparecerá aquí cuando añadas herramientas."
          />
        ) : (
          <div className="flex gap-4 flex-1 min-h-0">

            {/* Izquierda: leyenda */}
            <div className="flex flex-col justify-center gap-3 min-w-0 flex-1">
              <div className="flex flex-col gap-2.5">
                {donutData.map((entry) => {
                  const pct = donutTotal > 0 ? Math.round((entry.value / donutTotal) * 100) : 0
                  return (
                    <div key={entry.name} className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="text-xs text-gray-500 flex-1 truncate">{entry.name}</span>
                      <span className="text-xs font-semibold text-[#0C0C0A] tabular-nums">{pct}%</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Derecha: donut grande */}
            <div className="w-[148px] shrink-0 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={148}>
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
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={68}
                    paddingAngle={donutData.length > 1 ? 3 : 0}
                    dataKey="value"
                    strokeWidth={0}
                    startAngle={90}
                    endAngle={-270}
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

    </div>{/* fin grid 50/50 */}

    {/* ── Fila 2: Top 5 herramientas (ancho completo) ── */}
    <div className={`${CARD}`}>
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-[#0C0C0A]">Top herramientas</h2>
        <p className="text-xs text-gray-400 mt-0.5">Por coste mensual</p>
      </div>

      {isEmpty || top5.length === 0 ? (
        <EmptyState
          icon={<LayoutGrid size={28} />}
          title="No hay herramientas todavía"
          description="Añade tu primera herramienta para ver el ranking de costes."
          action={
            onAddTool && (
              <button
                onClick={onAddTool}
                className="mt-1 bg-[#F05A28] text-white text-xs font-medium px-4 py-2 rounded-lg hover:bg-[#d94e20] transition-colors"
              >
                Añadir herramienta
              </button>
            )
          }
        />
      ) : (
        <div className="flex flex-col divide-y divide-gray-100">
          {top5.map((tool) => {
            const pct = (Number(tool.monthly_cost) / maxCost) * 100
            return (
              <div key={tool.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <ToolLogo name={tool.name} size="sm" />
                <div className="w-40 shrink-0">
                  <p className="text-sm font-semibold text-[#0C0C0A] truncate leading-tight">{tool.name}</p>
                  <p className="text-xs text-gray-400 truncate leading-tight mt-0.5">{tool.category}</p>
                </div>
                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: '#F05A28' }}
                  />
                </div>
                <span className="text-sm font-semibold text-[#0C0C0A] tabular-nums shrink-0 w-24 text-right">
                  {formatCurrency(Number(tool.monthly_cost))}/mes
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
