'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Company, Tool } from '@/types'
import {
  formatCurrency,
  getDaysUntilRenewal,
  getHealthLabel,
  getToolStatus,
} from '@/lib/utils'
import Sidebar from '@/components/layout/Sidebar'
import UpgradeModal from '@/components/modals/UpgradeModal'
import ToolPanel from '@/components/tools/ToolPanel'
import { HealthBadge } from '@/components/ui/Badge'

export default function InsightsPage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      router.push('/auth')
      return
    }

    const { data: companyData } = await supabase
      .from('companies')
      .select('*')
      .eq('owner_user_id', user.id)
      .single()

    if (!companyData) {
      router.push('/onboarding')
      return
    }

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4]">
        <div className="w-5 h-5 border-2 border-[#F05A28] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const criticalTools = tools.filter((t) => getHealthLabel(t) === 'Crítica')
  const reviewTools = tools.filter((t) => getHealthLabel(t) === 'A revisar')
  const renewingSoon = tools.filter((t) => getToolStatus(t) === 'Renueva pronto')

  const potentialSavings = [...criticalTools, ...reviewTools].reduce(
    (sum, t) => sum + Number(t.monthly_cost),
    0
  )

  const openTool = (tool: Tool) => {
    setSelectedTool(tool)
    setPanelOpen(true)
  }

  const toolRow = (tool: Tool, label: 'Crítica' | 'A revisar') => {
    const ratio =
      tool.total_licenses > 0
        ? Math.round((tool.active_users / tool.total_licenses) * 100)
        : 0
    const seatsToRemove = Math.max(0, tool.total_licenses - tool.active_users)
    const reduceSaving =
      tool.total_licenses > 0
        ? (tool.monthly_cost / tool.total_licenses) * seatsToRemove
        : 0
    return (
      <div key={tool.id} className="px-5 py-4 border-b border-gray-50 last:border-0">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <p className="font-semibold text-[#0C0C0A] text-sm leading-snug">
            {tool.name}
          </p>
          <HealthBadge label={label} />
        </div>
        <p className="text-sm font-semibold text-[#F05A28] mb-1 leading-snug">
          {label === 'Crítica'
            ? `Ahorra ${formatCurrency(tool.monthly_cost)}/mes cancelando · o ${formatCurrency(reduceSaving)}/mes reduciendo asientos`
            : `Ahorra ${formatCurrency(reduceSaving)}/mes reduciendo asientos`}
        </p>
        <p className="text-xs text-gray-400 mb-2.5">
          {ratio}% de uso — {tool.active_users} de {tool.total_licenses} asientos
        </p>
        <div className="flex justify-end">
          <button
            onClick={() => openTool(tool)}
            className="text-xs text-[#F05A28] font-medium hover:underline"
          >
            Ver herramienta →
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-[#F8F7F4]">
      <Sidebar company={company} onUpgradeClick={() => setUpgradeOpen(true)} />

      <main className="flex-1 px-8 py-8 min-w-0">
        <div className="mb-8">
          <h1
            className="text-2xl font-bold text-[#0C0C0A]"
            style={{ fontFamily: 'var(--font-fraunces)' }}
          >
            Insights
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Oportunidades de ahorro y alertas importantes
          </p>
        </div>

        <div className="flex flex-col gap-6">
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Ahorro potencial
              </p>
              <p className="text-2xl font-bold text-[#0C0C0A] tabular-nums">
                {formatCurrency(potentialSavings)}
              </p>
              <p className="text-sm text-gray-400 mt-1">/mes</p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Herramientas críticas
              </p>
              <p className="text-2xl font-bold text-[#0C0C0A] tabular-nums">
                {criticalTools.length}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                {criticalTools.length === 1 ? 'herramienta' : 'herramientas'}
              </p>
            </div>
            <div className="bg-white border border-gray-100 rounded-xl p-5">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                A revisar
              </p>
              <p className="text-2xl font-bold text-[#0C0C0A] tabular-nums">
                {reviewTools.length}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                {reviewTools.length === 1 ? 'herramienta' : 'herramientas'}
              </p>
            </div>
          </div>

          {/* Empty state — all optimized */}
          {criticalTools.length === 0 && reviewTools.length === 0 && (
            <div className="bg-white border border-gray-100 rounded-xl py-20 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 text-xl font-bold">✓</span>
              </div>
              <p className="font-semibold text-[#0C0C0A] text-lg mb-2">
                Tu stack está optimizado
              </p>
              <p className="text-sm text-gray-500 max-w-sm mx-auto">
                Todas tus herramientas tienen un uso saludable. Buen trabajo
                gestionando el gasto de tu equipo.
              </p>
            </div>
          )}

          {/* Health groups — 2-column when both exist */}
          {(criticalTools.length > 0 || reviewTools.length > 0) && (
            <div
              className={`grid gap-6 ${
                criticalTools.length > 0 && reviewTools.length > 0
                  ? 'grid-cols-2'
                  : 'grid-cols-1'
              }`}
            >
              {criticalTools.length > 0 && (
                <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                  <div className="px-5 pt-5 pb-4 border-b border-gray-100 flex items-center gap-3">
                    <HealthBadge label="Crítica" />
                    <span className="text-xs text-gray-400">
                      {criticalTools.length} herramienta{criticalTools.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {criticalTools.map((tool) => toolRow(tool, 'Crítica'))}
                </div>
              )}

              {reviewTools.length > 0 && (
                <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                  <div className="px-5 pt-5 pb-4 border-b border-gray-100 flex items-center gap-3">
                    <HealthBadge label="A revisar" />
                    <span className="text-xs text-gray-400">
                      {reviewTools.length} herramienta{reviewTools.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {reviewTools.map((tool) => toolRow(tool, 'A revisar'))}
                </div>
              )}
            </div>
          )}

          {/* Renuevan pronto */}
          {(criticalTools.length > 0 || reviewTools.length > 0) && renewingSoon.length > 0 && (
            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
              <div className="px-6 pt-5 pb-4 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Renuevan pronto
                </p>
              </div>
              {renewingSoon.map((tool, idx) => {
                const days = getDaysUntilRenewal(tool.renewal_date)
                return (
                  <div
                    key={tool.id}
                    className={`px-6 py-4 flex items-center justify-between ${
                      idx < renewingSoon.length - 1 ? 'border-b border-gray-50' : ''
                    }`}
                  >
                    <div>
                      <p className="font-medium text-[#0C0C0A] text-sm">
                        {tool.name}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {days === 0
                          ? 'Renueva hoy'
                          : days < 0
                          ? `Venció hace ${Math.abs(days)} día${Math.abs(days) !== 1 ? 's' : ''}`
                          : `En ${days} día${days !== 1 ? 's' : ''}`}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-gray-700 tabular-nums">
                      {formatCurrency(tool.monthly_cost)}/mes
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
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
