'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Company, Tool } from '@/types'
import { calculateMetrics, formatCurrency } from '@/lib/utils'
import Sidebar from '@/components/layout/Sidebar'
import MetricCard from '@/components/ui/MetricCard'
import ToolTable from '@/components/tools/ToolTable'
import ToolPanel from '@/components/tools/ToolPanel'
import UpgradeModal from '@/components/modals/UpgradeModal'
import SpendChart from '@/components/dashboard/SpendChart'

const FREE_LIMIT = 5

export default function DashboardPage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [upgradeOpen, setUpgradeOpen] = useState(false)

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
      .order('created_at', { ascending: false })

    setTools(toolsData ?? [])
    setLoading(false)
  }

  const handleAddTool = () => {
    if (company?.plan === 'free' && tools.length >= FREE_LIMIT) {
      setUpgradeOpen(true)
      return
    }
    setSelectedTool(null)
    setPanelOpen(true)
  }

  const handleRowClick = (tool: Tool) => {
    setSelectedTool(tool)
    setPanelOpen(true)
  }

  const handleSave = (updated: Tool) => {
    setTools((prev) => {
      const idx = prev.findIndex((t) => t.id === updated.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = updated
        return next
      }
      return [updated, ...prev]
    })
    setPanelOpen(false)
  }

  const handleDelete = (toolId: string) => {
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

  const metrics = calculateMetrics(tools)

  return (
    <div className="flex min-h-screen bg-[#F8F7F4]">
      <Sidebar company={company} onUpgradeClick={() => setUpgradeOpen(true)} />

      <main className="flex-1 px-8 py-8 min-w-0">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1
              className="text-2xl font-bold text-[#0C0C0A]"
              style={{ fontFamily: 'var(--font-fraunces)' }}
            >
              Dashboard
            </h1>
            <p className="text-sm text-gray-500 mt-1">{company?.name}</p>
          </div>
          <button
            onClick={handleAddTool}
            className="flex items-center gap-2 bg-[#F05A28] text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-[#d94e20] transition-colors"
          >
            <Plus size={16} />
            Añadir herramienta
          </button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <MetricCard
            label="Gasto mensual"
            value={formatCurrency(metrics.monthlySpend)}
            sub="/mes"
          />
          <MetricCard
            label="Gasto anual"
            value={formatCurrency(metrics.annualSpend)}
            sub="/año"
          />
          <MetricCard
            label="Apps activas"
            value={`${metrics.activeApps}`}
            sub={metrics.activeApps === 1 ? 'herramienta' : 'herramientas'}
          />
          <MetricCard
            label="Asientos totales"
            value={`${metrics.totalSeats}`}
            sub={metrics.totalSeats === 1 ? 'asiento' : 'asientos'}
          />
        </div>

        {/* Spend chart */}
        <div className="mb-6">
          <SpendChart tools={tools} />
        </div>

        {/* Stack table */}
        <div>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Tu Stack
          </h2>
          <ToolTable tools={tools} onRowClick={handleRowClick} />
        </div>
      </main>

      {panelOpen && company && (
        <ToolPanel
          key={selectedTool?.id ?? 'new'}
          tool={selectedTool}
          companyId={company.id}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setPanelOpen(false)}
        />
      )}

      {upgradeOpen && <UpgradeModal onClose={() => setUpgradeOpen(false)} />}
    </div>
  )
}
