'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ChevronRight, GitCompare } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Company, Tool, HealthLabel } from '@/types'
import { formatCurrency, getHealthLabel } from '@/lib/utils'
import AppShell from '@/components/layout/AppShell'
import UpgradeModal from '@/components/modals/UpgradeModal'
import ToolPanel from '@/components/tools/ToolPanel'
import ToolLogo from '@/components/ui/ToolLogo'
import { HealthBadge } from '@/components/ui/Badge'

/* ─── Tipos ─────────────────────────────────────────── */

type SavingsTool = {
  tool: Tool
  health: HealthLabel
  pct: number
  saving: number
  actionText: string
}

type Alternative = {
  name: string
  pricePerSeat: number
  url: string
}

/* ─── Base de datos de alternativas ─────────────────── */

const ALTERNATIVES: Record<string, Alternative[]> = {
  'Jira': [
    { name: 'Linear', pricePerSeat: 8, url: 'https://linear.app/pricing' },
    { name: 'Trello', pricePerSeat: 0, url: 'https://trello.com/pricing' },
  ],
  'Asana': [
    { name: 'Linear', pricePerSeat: 8, url: 'https://linear.app/pricing' },
    { name: 'Trello', pricePerSeat: 0, url: 'https://trello.com/pricing' },
  ],
  'Slack': [
    { name: 'Microsoft Teams', pricePerSeat: 0, url: 'https://microsoft.com/teams' },
    { name: 'Google Chat', pricePerSeat: 0, url: 'https://workspace.google.com' },
  ],
  'Figma': [
    { name: 'Sketch', pricePerSeat: 9, url: 'https://sketch.com/pricing' },
    { name: 'Penpot', pricePerSeat: 0, url: 'https://penpot.app' },
  ],
  'HubSpot': [
    { name: 'Pipedrive', pricePerSeat: 15, url: 'https://pipedrive.com/pricing' },
    { name: 'Zoho CRM', pricePerSeat: 14, url: 'https://zoho.com/crm' },
  ],
  'Notion': [
    { name: 'Confluence', pricePerSeat: 5, url: 'https://atlassian.com/confluence' },
    { name: 'Coda', pricePerSeat: 10, url: 'https://coda.io/pricing' },
  ],
  'Microsoft 365': [
    { name: 'Google Workspace', pricePerSeat: 6, url: 'https://workspace.google.com/pricing' },
  ],
  'Zoom': [
    { name: 'Google Meet', pricePerSeat: 0, url: 'https://workspace.google.com' },
    { name: 'Microsoft Teams', pricePerSeat: 0, url: 'https://microsoft.com/teams' },
  ],
}

/* ─── computeSavings ────────────────────────────────── */

function computeSavings(tools: Tool[]): SavingsTool[] {
  return tools
    .map((tool) => {
      const health = getHealthLabel(tool)
      if (health === 'Optimizada') return null

      const ratio = tool.total_licenses > 0 ? tool.active_users / tool.total_licenses : 0
      const pct = Math.round(ratio * 100)
      const unusedSeats = tool.total_licenses - tool.active_users
      const costPerSeat = tool.total_licenses > 0 ? tool.monthly_cost / tool.total_licenses : 0
      const reduceSaving = costPerSeat * unusedSeats
      const saving = health === 'Crítica' ? tool.monthly_cost : reduceSaving

      const actionText = `Reduce a ${tool.active_users} asiento${tool.active_users !== 1 ? 's' : ''} y ahorra ${Math.round(saving)}€ al mes`

      return { tool, health, pct, saving, actionText }
    })
    .filter(Boolean) as SavingsTool[]
}

/* ─── SavingsBanner ─────────────────────────────────── */

// Left column: top, middle, bottom
const LEFT_ICONS = [
  { src: '/tool-2.svg', style: { top: '12px',              left: '12px' } },
  { src: '/tool-1.svg', style: { top: '50%', transform: 'translateY(-50%)', left: '56px' } },
  { src: '/tool-3.svg', style: { bottom: '12px',           left: '12px' } },
]
// Right column mirrors left
const RIGHT_ICONS = [
  { src: '/tool-2.svg', style: { top: '12px',              right: '12px' } },
  { src: '/tool-1.svg', style: { top: '50%', transform: 'translateY(-50%)', right: '56px' } },
  { src: '/tool-3.svg', style: { bottom: '12px',           right: '12px' } },
]

function SavingsBanner({
  totalMonthlySavings,
  opportunityCount,
  allOptimized,
}: {
  totalMonthlySavings: number
  opportunityCount: number
  allOptimized: boolean
}) {
  return (
    <div
      className="relative rounded-2xl overflow-hidden py-10 px-8"
      style={{ background: 'linear-gradient(180.23deg, #EA512E -7.93%, #842E1A 143.55%)' }}
    >
      {/* Floating icons — left */}
      {LEFT_ICONS.map((icon, i) => (
        <Image
          key={`left-${i}`}
          src={icon.src}
          width={24}
          height={24}
          alt=""
          className="absolute select-none pointer-events-none"
          style={icon.style}
          unoptimized
        />
      ))}

      {/* Floating icons — right */}
      {RIGHT_ICONS.map((icon, i) => (
        <Image
          key={`right-${i}`}
          src={icon.src}
          width={24}
          height={24}
          alt=""
          className="absolute select-none pointer-events-none"
          style={icon.style}
          unoptimized
        />
      ))}

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center gap-3">
        {allOptimized ? (
          <>
            <p
              className="text-3xl font-bold text-white leading-tight"
              style={{ fontFamily: 'var(--font-fraunces)' }}
            >
              Tu stack está optimizado 🎉
            </p>
            <p className="text-sm text-white/70 max-w-sm leading-relaxed">
              Cuando detectemos oportunidades de ahorro, aparecerán aquí.
            </p>
          </>
        ) : (
          <>
            <p className="text-white/70 text-sm font-medium">Ahorro potencial total</p>
            <p
              className="text-5xl font-bold text-white leading-none"
              style={{ fontFamily: 'var(--font-fraunces)', letterSpacing: '-1px' }}
            >
              {formatCurrency(totalMonthlySavings)} / mes
            </p>
            <p className="text-white/70 text-sm max-w-md leading-relaxed">
              Hemos analizado tu stack y detectado {opportunityCount} oportunidad{opportunityCount !== 1 ? 'es' : ''} para reducir costes sin afectar a tu productividad.
            </p>
          </>
        )}
      </div>
    </div>
  )
}

/* ─── InsightsTable ─────────────────────────────────── */

const COL = 'grid-cols-[2fr_1fr_1.4fr_1fr_2fr_20px]'

function InsightsTable({
  savingsTools,
  onRowClick,
}: {
  savingsTools: SavingsTool[]
  onRowClick: (tool: Tool) => void
}) {
  return (
    <div className="space-y-2">
      {/* Header */}
      <div className={`grid ${COL} items-center px-5 pb-1`}>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Herramienta</span>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Estado</span>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Uso</span>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Coste</span>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Acción</span>
        <span />
      </div>

      {savingsTools.map(({ tool, health, pct, actionText }) => {
        const barColor =
          health === 'Crítica' ? 'bg-red-500' : 'bg-orange-400'

        return (
          <div
            key={tool.id}
            onClick={() => onRowClick(tool)}
            className={`grid ${COL} items-center bg-[#F8F7F4] rounded-xl px-5 py-4 cursor-pointer hover:bg-[#f0ede8] transition-colors`}
          >
            {/* Logo + Name */}
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <ToolLogo name={tool.name} />
              <span className="font-semibold text-[#0C0C0A] text-sm truncate">{tool.name}</span>
            </div>

            {/* Estado */}
            <div>
              <HealthBadge label={health} />
            </div>

            {/* Uso */}
            <div>
              <div className="flex items-baseline gap-1.5 mb-1.5">
                <span className="text-sm font-medium text-[#0C0C0A] tabular-nums">
                  {tool.active_users}/{tool.total_licenses}
                </span>
                <span className="text-xs text-gray-400 tabular-nums">{pct}%</span>
              </div>
              <div className="h-1.5 w-28 bg-gray-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
              </div>
            </div>

            {/* Coste */}
            <div>
              <p className="text-sm font-bold text-[#0C0C0A] tabular-nums leading-tight">
                {formatCurrency(tool.monthly_cost)}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">mensual</p>
            </div>

            {/* Acción */}
            <div className="pr-2">
              <p className="text-sm font-medium text-[#F05A28] leading-snug">{actionText}</p>
            </div>

            {/* Arrow */}
            <ChevronRight size={15} className="text-gray-300" />
          </div>
        )
      })}
    </div>
  )
}

/* ─── ComparativaTable ──────────────────────────────── */

function ComparativaTable({ tools }: { tools: Tool[] }) {
  const rows = tools
    .map((tool) => {
      const alts = ALTERNATIVES[tool.name]
      if (!alts) return null
      const best = [...alts].sort(
        (a, b) => a.pricePerSeat * tool.total_licenses - b.pricePerSeat * tool.total_licenses
      )[0]
      return { tool, best }
    })
    .filter(Boolean) as { tool: Tool; best: Alternative }[]

  if (rows.length === 0) {
    return (
      <div className="bg-[#F8F7F4] rounded-2xl py-20 flex flex-col items-center justify-center gap-3 text-center px-6">
        <GitCompare size={32} className="text-gray-300" />
        <p className="text-sm font-semibold text-gray-500">Sin comparativas disponibles</p>
        <p className="text-xs text-gray-400 max-w-[260px] leading-relaxed">
          Aún no tenemos alternativas para las herramientas de tu stack. Próximamente.
        </p>
      </div>
    )
  }

  const H = 'text-[10px] font-medium text-gray-400 uppercase tracking-wide'

  return (
    <div className="space-y-2">
      {/* Header — sin fondo */}
      <div className="flex items-center px-1 pb-1">
        <div className="flex items-center" style={{ width: '38%' }}>
          <span className={H} style={{ flex: 2 }}>Herramienta</span>
          <span className={H} style={{ flex: 1.1 }}>Precio actual</span>
        </div>
        <div className="flex items-center flex-1 gap-0">
          <span className={`${H} pl-5`} style={{ flex: 2 }}>Alternativa</span>
          <span className={H} style={{ flex: 1 }}>€/asiento</span>
          <span className={H} style={{ flex: 1.2 }}>Pagarías</span>
          <span className={H} style={{ flex: 1.4 }}>Posible ahorro</span>
          <span style={{ width: '44px' }} />
        </div>
      </div>

      {/* Filas */}
      {rows.map(({ tool, best }) => {
        const wouldPay    = best.pricePerSeat * tool.total_licenses
        const saving      = tool.monthly_cost - wouldPay
        const isSaving    = saving > 0
        const savingColor = isSaving ? 'text-green-600' : 'text-[#F05A28]'
        const isFree      = best.pricePerSeat === 0

        return (
          <div key={tool.id} className="flex items-center rounded-xl overflow-hidden">
            {/* Sección izquierda — herramienta actual (tono más oscuro) */}
            <div
              className="flex items-center shrink-0 px-5 py-4 gap-0"
              style={{ width: '38%', backgroundColor: '#EDE9E3' }}
            >
              <div className="flex items-center gap-2.5 min-w-0" style={{ flex: 2 }}>
                <ToolLogo name={tool.name} size="sm" />
                <span className="text-sm font-semibold text-[#0C0C0A] truncate">{tool.name}</span>
              </div>
              <div style={{ flex: 1.1 }}>
                <p className="text-sm font-bold text-[#0C0C0A] tabular-nums leading-tight">
                  {formatCurrency(tool.monthly_cost)}/mes
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {tool.total_licenses} asiento{tool.total_licenses !== 1 ? 's' : ''}
                </p>
              </div>
            </div>

            {/* Sección derecha — alternativa */}
            <div
              className="flex items-center flex-1 px-0 py-4"
              style={{ backgroundColor: '#F8F7F4' }}
            >
              <div className="flex items-center gap-2.5 min-w-0 pl-5" style={{ flex: 2 }}>
                <ToolLogo name={best.name} size="sm" />
                <span className="text-sm font-semibold text-[#0C0C0A] truncate">{best.name}</span>
              </div>
              <div style={{ flex: 1 }}>
                <p className="text-sm text-gray-500 tabular-nums">
                  {isFree ? 'Gratis' : `${best.pricePerSeat}€`}
                </p>
              </div>
              <div style={{ flex: 1.2 }}>
                <p className="text-sm font-bold text-[#0C0C0A] tabular-nums">
                  {isFree ? 'Gratis' : `${formatCurrency(wouldPay)}/mes`}
                </p>
              </div>
              <div style={{ flex: 1.4 }}>
                <p className={`text-sm font-bold tabular-nums ${savingColor}`}>
                  {isSaving
                    ? `−${formatCurrency(saving)}/mes`
                    : `+${formatCurrency(Math.abs(saving))}/mes`}
                </p>
              </div>
              <div style={{ width: '44px' }} className="flex justify-end pr-5">
                <a
                  href={best.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-[#F05A28] hover:underline whitespace-nowrap"
                >
                  Ver →
                </a>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ─── Página principal ──────────────────────────────── */

type Tab = 'optimizar' | 'comparativa'

export default function InsightsPage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('optimizar')

  useEffect(() => { setMounted(true) }, [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth'); return }

    const { data: companyData } = await supabase
      .from('companies')
      .select('*')
      .eq('owner_user_id', user.id)
      .single()

    if (!companyData) { router.push('/onboarding'); return }

    setCompany(companyData)

    const { data: toolsData } = await supabase
      .from('tools')
      .select('*')
      .eq('company_id', companyData.id)

    setTools(toolsData ?? [])
    setLoading(false)
  }

  const handleToolSave = (updated: Tool) => {
    setTools((prev) => {
      const idx = prev.findIndex((t) => t.id === updated.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = updated
        return next
      }
      return prev
    })
    setPanelOpen(false)
  }

  const handleToolDelete = (toolId: string) => {
    setTools((prev) => prev.filter((t) => t.id !== toolId))
    setPanelOpen(false)
  }

  if (!mounted) return null

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4]">
        <div className="w-5 h-5 border-2 border-[#F05A28] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const savingsTools = computeSavings(tools)
  const totalMonthlySavings = savingsTools.reduce((sum, s) => sum + s.saving, 0)
  const opportunityCount = savingsTools.length
  const allOptimized = opportunityCount === 0

  const openTool = (tool: Tool) => {
    setSelectedTool(tool)
    setPanelOpen(true)
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'optimizar', label: 'Optimizar uso' },
    { id: 'comparativa', label: 'Comparativa de herramientas' },
  ]

  return (
    <AppShell company={company} onUpgradeClick={() => setUpgradeOpen(true)} onAddTool={() => setUpgradeOpen(true)}>
      <main className="max-w-[1050px] mx-auto w-full px-10 py-10 flex flex-col gap-6">

        {/* Título */}
        <div className="flex flex-col gap-1.5">
          <h1
            className="text-[28px] font-bold leading-8 text-[#0C0C0A]"
            style={{ fontFamily: 'var(--font-fraunces)' }}
          >
            Insights
          </h1>
          <p className="text-base font-normal text-[#6B7280]">
            Oportunidades de ahorro en tu stack
          </p>
        </div>

        {allOptimized ? (
          /* Empty state: banner con gradient + texto debajo */
          <>
            <SavingsBanner
              totalMonthlySavings={0}
              opportunityCount={0}
              allOptimized={true}
            />
          </>
        ) : (
          <>
            {/* Pestañas */}
            <div className="flex gap-1 border-b border-gray-200">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 text-sm font-medium transition-colors relative ${
                    activeTab === tab.id ? 'text-[#0C0C0A]' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#F05A28] rounded-t-full" />
                  )}
                </button>
              ))}
            </div>

            {/* Banner */}
            <SavingsBanner
              totalMonthlySavings={totalMonthlySavings}
              opportunityCount={opportunityCount}
              allOptimized={false}
            />

            {/* Contenido por pestaña */}
            {activeTab === 'optimizar' && (
              <InsightsTable savingsTools={savingsTools} onRowClick={openTool} />
            )}
            {activeTab === 'comparativa' && <ComparativaTable tools={tools} />}
          </>
        )}

      </main>

      {panelOpen && company && (
        <ToolPanel
          key={selectedTool?.id ?? 'new'}
          tool={selectedTool}
          companyId={company.id}
          onSave={handleToolSave}
          onDelete={handleToolDelete}
          onClose={() => setPanelOpen(false)}
        />
      )}

      {upgradeOpen && <UpgradeModal onClose={() => setUpgradeOpen(false)} />}
    </AppShell>
  )
}
