'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Company, Tool } from '@/types'
import { formatCurrency } from '@/lib/utils'
import Sidebar from '@/components/layout/Sidebar'
import UpgradeModal from '@/components/modals/UpgradeModal'

const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

export default function ResumenPage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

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

  if (!mounted) return null

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4]">
        <div className="w-5 h-5 border-2 border-[#F05A28] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const now = new Date()
  const month = now.getMonth()
  const year = now.getFullYear()
  const monthLabel = `${MONTHS_ES[month]} ${year}`

  const totalSpend = tools.reduce((sum, t) => sum + Number(t.monthly_cost), 0)
  const activeCount = tools.length

  const addedThisMonth = tools.filter((t) => {
    const d = new Date(t.created_at)
    return d.getMonth() === month && d.getFullYear() === year
  })

  const renewingThisMonth = tools.filter((t) => {
    if (!t.renewal_date) return false
    const d = new Date(t.renewal_date)
    return d.getMonth() === month && d.getFullYear() === year
  })

  return (
    <div className="flex min-h-screen bg-[#F8F7F4]">
      <Sidebar company={company} onUpgradeClick={() => setUpgradeOpen(true)} />

      <main className="flex-1 px-8 py-8 min-w-0">
        <div className="mb-8">
          <h1
            className="text-2xl font-bold text-[#0C0C0A]"
            style={{ fontFamily: 'var(--font-fraunces)' }}
          >
            Resumen mensual
          </h1>
          <p className="text-sm text-gray-500 mt-1">{monthLabel}</p>
        </div>

        <div className="flex flex-col gap-4">
          {/* Top metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border border-gray-100 rounded-xl p-6">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Gasto mensual
              </p>
              <p className="text-2xl font-bold text-[#0C0C0A] tabular-nums">
                {formatCurrency(totalSpend)}
              </p>
              <p className="text-sm text-gray-400 mt-1">/mes</p>
              <p className="text-xs text-gray-300 mt-4">
                Sin comparativa histórica aún
              </p>
            </div>

            <div className="bg-white border border-gray-100 rounded-xl p-6">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Apps activas
              </p>
              <p className="text-2xl font-bold text-[#0C0C0A] tabular-nums">
                {activeCount}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                {activeCount === 1 ? 'herramienta' : 'herramientas'}
              </p>
            </div>
          </div>

          {/* Month detail cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white border border-gray-100 rounded-xl p-6">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">
                Añadidas este mes
              </p>
              {addedThisMonth.length === 0 ? (
                <p className="text-sm text-gray-400">
                  Ninguna herramienta añadida
                </p>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {addedThisMonth.map((tool) => (
                    <div
                      key={tool.id}
                      className="flex items-center justify-between"
                    >
                      <span className="text-sm text-[#0C0C0A] truncate mr-3">
                        {tool.name}
                      </span>
                      <span className="text-sm text-gray-500 tabular-nums shrink-0">
                        {formatCurrency(tool.monthly_cost)}/mes
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-gray-100 rounded-xl p-6">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">
                Renuevan este mes
              </p>
              {renewingThisMonth.length === 0 ? (
                <p className="text-sm text-gray-400">
                  Ninguna renovación este mes
                </p>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {renewingThisMonth.map((tool) => (
                    <div
                      key={tool.id}
                      className="flex items-center justify-between"
                    >
                      <span className="text-sm text-[#0C0C0A] truncate mr-3">
                        {tool.name}
                      </span>
                      <span className="text-sm text-gray-500 tabular-nums shrink-0">
                        {formatCurrency(tool.monthly_cost)}/mes
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {upgradeOpen && <UpgradeModal onClose={() => setUpgradeOpen(false)} />}
    </div>
  )
}
