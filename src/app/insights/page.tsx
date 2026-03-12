'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Company, Tool, HealthLabel } from '@/types'
import { formatCurrency, getHealthLabel } from '@/lib/utils'
import Sidebar from '@/components/layout/Sidebar'
import UpgradeModal from '@/components/modals/UpgradeModal'
import ToolPanel from '@/components/tools/ToolPanel'
import ToolLogo from '@/components/ui/ToolLogo'

type SavingsTool = {
  tool: Tool
  health: HealthLabel
  pct: number
  unusedSeats: number
  saving: number
  actionText: string
}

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

function InsightCard({
  data,
  onEdit,
}: {
  data: SavingsTool
  onEdit: () => void
}) {
  const { tool, health, pct, saving, actionText } = data
  const isCritical = health === 'Crítica'
  const barColor   = isCritical ? 'bg-red-500' : 'bg-orange-400'
  const badgeCls   = isCritical
    ? 'bg-red-50 text-red-600'
    : 'bg-orange-50 text-orange-600'

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 flex flex-col gap-5">

      {/* 1. Cabecera */}
      <div className="flex items-center gap-3">
        <ToolLogo name={tool.name} size="sm" />
        <p className="font-medium text-[#0C0C0A] text-[15px] flex-1 min-w-0 truncate">
          {tool.name}
        </p>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${badgeCls}`}>
          {health}
        </span>
      </div>

      {/* 2. Barra de uso */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">Uso de asientos</span>
          <span className="text-xs text-gray-400 tabular-nums">
            {tool.active_users} de {tool.total_licenses} · {pct}%
          </span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${barColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* 3. Acción recomendada */}
      <div className="bg-[#F3F3F1] rounded-xl px-4 py-4">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
          Acción recomendada
        </p>
        <p className="text-sm font-semibold text-[#0C0C0A]">{actionText}</p>
      </div>

      {/* 4. Pie */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">
            Ahorro estimado
          </p>
          <p className="text-lg font-bold text-green-600 tabular-nums leading-none">
            {formatCurrency(saving)}/mes
          </p>
        </div>
        <button
          onClick={onEdit}
          className="text-sm font-medium text-[#0C0C0A] border border-gray-200 rounded-lg px-4 py-2 hover:bg-gray-50 transition-colors"
        >
          Ver herramienta →
        </button>
      </div>

    </div>
  )
}

export default function InsightsPage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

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

        {/* Banner */}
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

        {/* Empty state */}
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

        {/* Cards grid */}
        {!allOptimized && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savingsTools.map((data) => (
              <InsightCard
                key={data.tool.id}
                data={data}
                onEdit={() => openTool(data.tool)}
              />
            ))}
          </div>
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
    </div>
  )
}
