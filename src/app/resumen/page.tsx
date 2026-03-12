'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileText } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Company } from '@/types'
import Sidebar from '@/components/layout/Sidebar'
import UpgradeModal from '@/components/modals/UpgradeModal'

export default function ResumenPage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [upgradeOpen, setUpgradeOpen] = useState(false)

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
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4]">
        <div className="w-5 h-5 border-2 border-[#F05A28] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-[#F8F7F4]">
      <Sidebar company={company} onUpgradeClick={() => setUpgradeOpen(true)} />

      <main className="flex-1 flex items-center justify-center px-8 py-8">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-[#FFF3EE] rounded-2xl flex items-center justify-center mx-auto mb-6">
            <FileText size={28} className="text-[#F05A28]" />
          </div>
          <h1
            className="text-xl font-bold text-[#0C0C0A] mb-3"
            style={{ fontFamily: 'var(--font-fraunces)' }}
          >
            Resumen mensual
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed mb-8">
            Recibe cada mes un informe ejecutivo con la evolución de tu gasto,
            alertas de renovaciones y recomendaciones de ahorro.
          </p>
          <button
            onClick={() => setUpgradeOpen(true)}
            className="inline-flex items-center justify-center bg-[#F05A28] text-white text-sm font-medium px-6 py-3 rounded-lg hover:bg-[#d94e20] transition-colors"
          >
            Actualizar a Pro
          </button>
        </div>
      </main>

      {upgradeOpen && <UpgradeModal onClose={() => setUpgradeOpen(false)} />}
    </div>
  )
}
