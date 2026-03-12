'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, LayoutGrid, Users, CreditCard } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Company, Tool } from '@/types'
import Sidebar from '@/components/layout/Sidebar'
import MetricCard from '@/components/ui/MetricCard'
import ToolTable from '@/components/tools/ToolTable'
import ToolPanel from '@/components/tools/ToolPanel'
import UpgradeModal from '@/components/modals/UpgradeModal'

const FREE_LIMIT = 5

export default function StackPage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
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

  if (!mounted) return null

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4]">
        <div className="w-5 h-5 border-2 border-[#F05A28] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const totalSeats = tools.reduce((sum, t) => sum + Number(t.total_licenses), 0)
  const monthlySpend = tools.reduce((sum, t) => sum + Number(t.monthly_cost), 0)
  const costPerSeat = totalSeats > 0 ? monthlySpend / totalSeats : 0
  const costPerSeatStr = totalSeats > 0
    ? `${costPerSeat.toFixed(2).replace('.', ',')} €/asiento`
    : '—'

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
              Stack
            </h1>
            <p className="text-sm text-gray-500 mt-1">Todas tus herramientas</p>
          </div>
          <button
            onClick={handleAddTool}
            className="flex items-center gap-2 bg-[#F05A28] text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-[#d94e20] transition-colors"
          >
            <Plus size={16} />
            Añadir herramienta
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <MetricCard
            label="Apps activas"
            icon={<LayoutGrid size={20} />}
            value={`${tools.length}`}
          />
          <MetricCard
            label="Asientos totales"
            icon={<Users size={20} />}
            value={`${totalSeats}`}
          />
          <MetricCard
            label="Coste por asiento"
            icon={<CreditCard size={20} />}
            value={costPerSeatStr}
          />
        </div>

        <ToolTable tools={tools} onRowClick={handleRowClick} />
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
