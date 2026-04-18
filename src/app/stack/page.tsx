'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LayoutGrid, Users, CreditCard } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Company, Tool } from '@/types'
import AppShell from '@/components/layout/AppShell'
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
      <div className="min-h-screen flex items-center justify-center bg-[#F6F6F4]">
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
    <AppShell company={company} onUpgradeClick={() => setUpgradeOpen(true)} onAddTool={handleAddTool}>
      <main className="max-w-[1050px] mx-auto w-full px-10 py-10 flex flex-col gap-6">
        {/* Título */}
        <div className="flex flex-col gap-1.5">
          <h1
            className="text-[28px] font-bold leading-8 text-[#0C0C0A]"
            style={{ fontFamily: 'var(--font-fraunces)' }}
          >
            Stack
          </h1>
          <p className="text-base font-normal text-[#6B7280]">
            Aquí tienes el control de todas tus herramientas contratadas
          </p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-6">
          <MetricCard
            label="Herramientas activas"
            icon={<LayoutGrid size={20} />}
            value={`${tools.length}`}
            variant="gradient"
          />
          <MetricCard
            label="Asientos totales"
            icon={<Users size={20} />}
            value={`${totalSeats}`}
            variant="muted"
          />
          <MetricCard
            label="Coste por asiento"
            icon={<CreditCard size={20} />}
            value={costPerSeatStr}
            variant="muted"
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
    </AppShell>
  )
}
