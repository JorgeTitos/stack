'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CreditCard, CalendarDays, Sparkles } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Company, Tool } from '@/types'
import { calculateMetrics, formatCurrency, getHealthLabel } from '@/lib/utils'
import AppShell from '@/components/layout/AppShell'
import ToolPanel from '@/components/tools/ToolPanel'
import UpgradeModal from '@/components/modals/UpgradeModal'
import SpendChart, { EvolutionBarChart } from '@/components/dashboard/SpendChart'

const FREE_LIMIT = 5

function getGreeting() {
  const hour = new Date().getHours()
  if (hour >= 6 && hour < 12) return 'Buenos días'
  if (hour >= 12 && hour < 20) return 'Buenas tardes'
  return 'Buenas noches'
}

export default function DashboardPage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [tools, setTools] = useState<Tool[]>([])
  const [userName, setUserName] = useState('')
  const [userCreatedAt, setUserCreatedAt] = useState<Date>(new Date())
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

    // Extract first name from metadata or email
    const fullName: string =
      (user.user_metadata?.full_name as string) ||
      (user.user_metadata?.name as string) ||
      user.email?.split('@')[0] ||
      ''
    setUserName(fullName.split(' ')[0])
    setUserCreatedAt(new Date(user.created_at))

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

  const metrics = calculateMetrics(tools)

  // Delta gasto mensual
  const now = new Date()
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999)
  const prevMonthSpend = tools
    .filter((t) => new Date(t.created_at) <= prevMonthEnd)
    .reduce((sum, t) => sum + Number(t.monthly_cost), 0)
  const spendDelta =
    prevMonthSpend > 0
      ? Math.round(((metrics.monthlySpend - prevMonthSpend) / prevMonthSpend) * 100)
      : undefined

  // Ahorro potencial
  const potentialSavings = tools
    .filter((t) => ['Crítica', 'A revisar'].includes(getHealthLabel(t)))
    .reduce((sum, t) => sum + Number(t.monthly_cost), 0)

  const greeting = getGreeting()

  return (
    <AppShell company={company} onUpgradeClick={() => setUpgradeOpen(true)} onAddTool={handleAddTool}>
      <main className="bg-white">

          {/* ── Greeting + cards — max-width 1050px ── */}
          <div className="max-w-[1050px] mx-auto px-10 pt-16 pb-0 flex flex-col gap-4">

            {/* Greeting */}
            <div className="flex flex-col gap-1.5">
              <h1
                className="text-[28px] font-bold leading-8 text-[#0C0C0A]"
                style={{ fontFamily: 'var(--font-fraunces)' }}
              >
                {greeting}{userName ? `, ${userName}` : ''} 👋
              </h1>
              <p className="text-base font-normal text-[#6B7280]">
                {potentialSavings > 0
                  ? `Tienes un posible ahorro potencial de ${formatCurrency(potentialSavings)} en herramientas infrautilizadas. Compruébalo en el apartado de insights.`
                  : `Tu stack está optimizado. Sigue así.`}
              </p>
            </div>

            {/* Metric cards — 3 columns */}
            <div className="grid grid-cols-3 gap-4">

              {/* Card 1: Ahorro potencial — gradient */}
              <div
                className="rounded-2xl p-6 flex flex-col gap-1.5 justify-center"
                style={{ background: 'linear-gradient(180.23deg, #EA512E -7.93%, #842E1A 143.55%)' }}
              >
                <div className="flex items-start pb-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: '#FEF0EB' }}
                  >
                    <Sparkles size={20} color="#F05A28" />
                  </div>
                </div>
                {potentialSavings === 0 ? (
                  <p
                    className="text-xl font-bold text-white leading-snug"
                    style={{ fontFamily: 'var(--font-fraunces)' }}
                  >
                    Tu stack está optimizado 🎉
                  </p>
                ) : (
                  <>
                    <p
                      className="text-[32px] font-bold leading-8 text-white"
                      style={{ fontFamily: 'var(--font-fraunces)', letterSpacing: '-0.8px' }}
                    >
                      {formatCurrency(potentialSavings)}
                    </p>
                    <p className="text-sm font-normal text-white">Ahorro potencial</p>
                  </>
                )}
              </div>

              {/* Card 2: Gasto mensual */}
              <div
                className="rounded-2xl p-6 flex flex-col gap-1.5 justify-center"
                style={{ backgroundColor: '#F8F7F4' }}
              >
                <div className="flex items-start justify-between pb-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: '#FFFFFF' }}
                  >
                    <CreditCard size={20} color="#F05A28" />
                  </div>
                  {spendDelta !== undefined && (
                    <span className="text-sm font-semibold text-[#9CA3AF]">{spendDelta > 0 ? '+' : ''}{spendDelta}%</span>
                  )}
                </div>
                <p
                  className="text-[32px] font-bold leading-8 text-[#0C0C0A]"
                  style={{ fontFamily: 'var(--font-fraunces)', letterSpacing: '-0.8px' }}
                >
                  {formatCurrency(metrics.monthlySpend)}
                </p>
                <p className="text-sm font-normal text-[#9CA3AF]">Gasto mensual en software</p>
              </div>

              {/* Card 3: Gasto anual */}
              <div
                className="rounded-2xl p-6 flex flex-col gap-1.5 justify-center"
                style={{ backgroundColor: '#F8F7F4' }}
              >
                <div className="flex items-start justify-between pb-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: '#FFFFFF' }}
                  >
                    <CalendarDays size={20} color="#F05A28" />
                  </div>
                  {spendDelta !== undefined && (
                    <span className="text-sm font-semibold text-[#9CA3AF]">{spendDelta > 0 ? '+' : ''}{spendDelta}%</span>
                  )}
                </div>
                <p
                  className="text-[32px] font-bold leading-8 text-[#0C0C0A]"
                  style={{ fontFamily: 'var(--font-fraunces)', letterSpacing: '-0.8px' }}
                >
                  {formatCurrency(metrics.annualSpend)}
                </p>
                <p className="text-sm font-normal text-[#9CA3AF]">Gasto anual en software</p>
              </div>
            </div>

          </div>

          {/* ── Evolution chart — full bleed, line reaches edges ── */}
          <div className="w-full pt-16 pb-16">
            <EvolutionBarChart tools={tools} userCreatedAt={userCreatedAt} />
          </div>

          {/* ── Bottom modules — max-width 1050px ── */}
          <div className="max-w-[1050px] mx-auto px-10 pb-16">
            <SpendChart tools={tools} />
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
    </AppShell>
  )
}
