'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Company } from '@/types'
import SettingsShell from '@/components/layout/SettingsShell'
import UpgradeModal from '@/components/modals/UpgradeModal'

const inputClass =
  'border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] w-full'

export default function CompanyPage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [name, setName] = useState('')
  const [employees, setEmployees] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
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
    setName(companyData.name)
    setEmployees(companyData.total_employees.toString())
    setLoading(false)
  }

  const handleSave = async () => {
    if (!company) return
    setSaving(true)
    const { data } = await supabase
      .from('companies')
      .update({
        name: name.trim() || company.name,
        total_employees: parseInt(employees) || company.total_employees,
      })
      .eq('id', company.id)
      .select()
      .single()
    if (data) setCompany(data)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4]">
        <div className="w-5 h-5 border-2 border-[#F05A28] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <SettingsShell company={company} onUpgradeClick={() => setUpgradeOpen(true)}>
      <main>
        <h1
          className="text-2xl font-bold text-[#0C0C0A] mb-8"
          style={{ fontFamily: 'var(--font-fraunces)' }}
        >
          Compañía
        </h1>

        <div className="flex flex-col gap-8" style={{ maxWidth: '420px' }}>
          <div className="flex flex-col gap-6">
            <h2 className="text-sm font-semibold text-[#0C0C0A]">Información general</h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#374151]">Nombre de la empresa</label>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setSaved(false) }}
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#374151]">Número de empleados</label>
              <input
                type="number"
                min="1"
                value={employees}
                onChange={(e) => { setEmployees(e.target.value); setSaved(false) }}
                className={inputClass}
              />
            </div>

            <div>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2.5 text-white text-sm font-medium rounded-lg hover:opacity-90 disabled:opacity-50 transition-colors"
                style={{ backgroundColor: saved ? '#16a34a' : '#F05A28' }}
              >
                {saving ? 'Guardando...' : saved ? '¡Guardado!' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        </div>
      </main>

      {upgradeOpen && <UpgradeModal onClose={() => setUpgradeOpen(false)} />}
    </SettingsShell>
  )
}
