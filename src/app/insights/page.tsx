'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, GitCompare } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Company, Tool, HealthLabel } from '@/types'
import { formatCurrency, getHealthLabel } from '@/lib/utils'
import Sidebar from '@/components/layout/Sidebar'
import UpgradeModal from '@/components/modals/UpgradeModal'
import ToolPanel from '@/components/tools/ToolPanel'
import ToolLogo from '@/components/ui/ToolLogo'

/* ─── Tipos ─────────────────────────────────────────── */

type SavingsTool = {
  tool: Tool
  health: HealthLabel
  pct: number
  unusedSeats: number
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
      const actionText =
        health === 'Crítica'
          ? `Cancelar ${unusedSeats} asiento${unusedSeats !== 1 ? 's' : ''} sin uso`
          : `Reducir a ${tool.active_users} asiento${tool.active_users !== 1 ? 's' : ''} activo${tool.active_users !== 1 ? 's' : ''}`

      return { tool, health, pct, unusedSeats, saving, actionText }
    })
    .filter(Boolean) as SavingsTool[]
}

/* ─── InsightCard ───────────────────────────────────── */

function InsightCard({ data, onEdit }: { data: SavingsTool; onEdit: () => void }) {
  const { tool, health, pct, saving, actionText } = data
  const isCritical = health === 'Crítica'
  const barColor   = isCritical ? 'bg-red-500' : 'bg-orange-400'
  const badgeCls   = isCritical ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
      {/* Fila principal */}
      <div className="flex items-center justify-between gap-4 px-5 py-4">
        {/* Grupo 1: Logo + Nombre + Badge */}
        <div className="flex items-center gap-2 min-w-0">
          <ToolLogo name={tool.name} size="sm" />
          <p className="font-medium text-[#0C0C0A] text-[15px] truncate max-w-[160px]">
            {tool.name}
          </p>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 ${badgeCls}`}>
            {health}
          </span>
        </div>

        {/* Grupo 2: Uso + Barra */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-gray-400 tabular-nums whitespace-nowrap">
            {tool.active_users} de {tool.total_licenses} · {pct}%
          </span>
          <div className="w-32 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Grupo 3: Ahorro */}
        <div className="shrink-0 text-right">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
            Ahorro
          </p>
          <p className="text-base font-semibold text-green-600 tabular-nums leading-none">
            {formatCurrency(saving)}/mes
          </p>
        </div>

        {/* Grupo 4: Botón */}
        <button
          onClick={onEdit}
          className="shrink-0 text-xs font-medium text-[#F05A28] hover:underline whitespace-nowrap"
        >
          Ver →
        </button>
      </div>

      {/* Bloque acción recomendada */}
      <div className="mx-5 mb-4 bg-[#F3F3F1] rounded-xl px-4 py-3">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">
          Acción recomendada
        </p>
        <p className="text-[13px] font-semibold text-[#0C0C0A]">{actionText}</p>
      </div>
    </div>
  )
}

/* ─── ComparativaTable ──────────────────────────────── */

const TH = 'text-[10px] font-semibold text-gray-400 uppercase tracking-wider py-3 text-left'
const TD = 'py-4 align-middle'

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
      <div className="bg-white border border-gray-100 rounded-2xl py-20 flex flex-col items-center justify-center gap-3 text-center px-6">
        <GitCompare size={32} className="text-gray-300" />
        <p className="text-sm font-semibold text-gray-500">Sin comparativas disponibles</p>
        <p className="text-xs text-gray-400 max-w-[260px] leading-relaxed">
          Aún no tenemos alternativas para las herramientas de tu stack. Próximamente.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          {/* Grupo izquierdo */}
          <col className="w-[180px]" />  {/* herramienta */}
          <col className="w-[130px]" />  {/* precio actual */}
          {/* Grupo derecho */}
          <col />                         {/* alternativa — ocupa el resto */}
          <col className="w-[100px]" />  {/* €/asiento */}
          <col className="w-[120px]" />  {/* pagarías */}
          <col className="w-[140px]" />  {/* posible ahorro */}
          <col className="w-[60px]" />   {/* ver → */}
        </colgroup>

        <thead>
          <tr className="border-b border-gray-100">
            {/* Grupo izquierdo — fondo gris */}
            <th className={`${TH} pl-6 bg-gray-50/80`}>Herramienta</th>
            <th className={`${TH} bg-gray-50/80 border-r border-gray-100`}>Precio actual</th>
            {/* Grupo derecho */}
            <th className={`${TH} pl-6`}>Alternativa</th>
            <th className={TH}>€/asiento</th>
            <th className={TH}>Pagarías</th>
            <th className={TH}>Posible ahorro</th>
            <th className={`${TH} pr-6`} />
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {rows.map(({ tool, best }) => {
            const wouldPay    = best.pricePerSeat * tool.total_licenses
            const saving      = tool.monthly_cost - wouldPay
            const isSaving    = saving > 0
            const savingColor = isSaving ? 'text-green-600' : 'text-red-500'
            const isFree      = best.pricePerSeat === 0

            return (
              <tr key={tool.id}>
                {/* Herramienta actual */}
                <td className={`${TD} pl-6 bg-gray-50/40`}>
                  <div className="flex items-center gap-2 min-w-0">
                    <ToolLogo name={tool.name} size="sm" />
                    <span className="text-sm font-medium text-[#0C0C0A] truncate">{tool.name}</span>
                  </div>
                </td>

                {/* Precio actual */}
                <td className={`${TD} bg-gray-50/40 border-r border-gray-100`}>
                  <p className="text-sm font-semibold text-[#0C0C0A] tabular-nums">
                    {formatCurrency(tool.monthly_cost)}/mes
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {tool.total_licenses} asiento{tool.total_licenses !== 1 ? 's' : ''}
                  </p>
                </td>

                {/* Alternativa */}
                <td className={`${TD} pl-6`}>
                  <div className="flex items-center gap-2 min-w-0">
                    <ToolLogo name={best.name} size="sm" />
                    <span className="text-sm font-medium text-[#0C0C0A] truncate">{best.name}</span>
                  </div>
                </td>

                {/* €/asiento */}
                <td className={TD}>
                  <p className="text-sm text-gray-600 tabular-nums">
                    {isFree ? 'Gratis' : `${best.pricePerSeat}€`}
                  </p>
                </td>

                {/* Pagarías */}
                <td className={TD}>
                  <p className="text-sm font-semibold text-[#0C0C0A] tabular-nums">
                    {isFree ? 'Gratis' : `${formatCurrency(wouldPay)}/mes`}
                  </p>
                </td>

                {/* Posible ahorro */}
                <td className={TD}>
                  <p className={`text-sm font-bold tabular-nums ${savingColor}`}>
                    {isSaving
                      ? `−${formatCurrency(saving)}/mes`
                      : `+${formatCurrency(Math.abs(saving))}/mes`}
                  </p>
                </td>

                {/* Ver → */}
                <td className={`${TD} pr-6 text-right`}>
                  <a
                    href={best.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[#F05A28] hover:underline whitespace-nowrap"
                  >
                    Ver →
                  </a>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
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
  const annualSavings = totalMonthlySavings * 12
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
    <div className="flex min-h-screen bg-[#F8F7F4]">
      <Sidebar company={company} onUpgradeClick={() => setUpgradeOpen(true)} />

      <main className="flex-1 px-8 py-8 min-w-0">
        {/* Header */}
        <div className="mb-6">
          <h1
            className="text-2xl font-bold text-[#0C0C0A]"
            style={{ fontFamily: 'var(--font-fraunces)' }}
          >
            Insights
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Oportunidades de ahorro en tu stack
          </p>
        </div>

        {/* Banner — siempre visible */}
        <div className="bg-[#F05A28] rounded-2xl px-8 py-7 mb-6">
          {allOptimized ? (
            <>
              <h2
                className="text-xl font-bold text-white mb-1.5"
                style={{ fontFamily: 'var(--font-fraunces)' }}
              >
                Tu stack está optimizado 🎉
              </h2>
              <p className="text-white/70 text-sm">
                No hemos detectado oportunidades de ahorro por el momento.
              </p>
            </>
          ) : (
            <>
              <h2
                className="text-xl font-bold text-white mb-1.5"
                style={{ fontFamily: 'var(--font-fraunces)' }}
              >
                Tu ahorro potencial total: {formatCurrency(annualSavings)} / año
              </h2>
              <p className="text-white/70 text-sm">
                Hemos analizado tu stack y detectado{' '}
                {opportunityCount} oportunidad{opportunityCount !== 1 ? 'es' : ''} para
                reducir costes sin afectar a tu productividad.
              </p>
            </>
          )}
        </div>

        {/* Pestañas */}
        <div className="flex gap-1 mb-6 border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors relative ${
                activeTab === tab.id
                  ? 'text-[#0C0C0A]'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#F05A28] rounded-t-full" />
              )}
            </button>
          ))}
        </div>

        {/* Pestaña 1: Optimizar uso */}
        {activeTab === 'optimizar' && (
          <>
            {allOptimized && (
              <div className="bg-white rounded-2xl py-20 text-center shadow-sm">
                <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check size={26} className="text-green-600" strokeWidth={2.5} />
                </div>
                <p className="font-bold text-[#0C0C0A] text-lg mb-2">Todo en orden</p>
                <p className="text-sm text-gray-400 max-w-xs mx-auto">
                  Cuando detectemos oportunidades de ahorro aparecerán aquí.
                </p>
              </div>
            )}
            {!allOptimized && (
              <div className="flex flex-col gap-3">
                {savingsTools.map((data) => (
                  <InsightCard key={data.tool.id} data={data} onEdit={() => openTool(data.tool)} />
                ))}
              </div>
            )}
          </>
        )}

        {/* Pestaña 2: Comparativa */}
        {activeTab === 'comparativa' && <ComparativaTable tools={tools} />}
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
    </div>
  )
}
