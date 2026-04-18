'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Company } from '@/types'
import SettingsShell from '@/components/layout/SettingsShell'
import UpgradeModal from '@/components/modals/UpgradeModal'

export default function ProfilePage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [nameSaving, setNameSaving] = useState(false)
  const [nameSaved, setNameSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [upgradeOpen, setUpgradeOpen] = useState(false)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth'); return }

    setEmail(user.email ?? '')
    setName(
      (user.user_metadata?.full_name as string) ||
      (user.user_metadata?.name as string) ||
      ''
    )

    const { data: companyData } = await supabase
      .from('companies')
      .select('*')
      .eq('owner_user_id', user.id)
      .single()

    if (!companyData) { router.push('/onboarding'); return }

    setCompany(companyData)
    setLoading(false)
  }

  const handleSaveName = async () => {
    setNameSaving(true)
    await supabase.auth.updateUser({ data: { full_name: name.trim() } })
    setNameSaving(false)
    setNameSaved(true)
    setTimeout(() => setNameSaved(false), 2000)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth')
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
          Mi perfil
        </h1>

        <div className="flex flex-col gap-8" style={{ maxWidth: '420px' }}>
          {/* Cuenta */}
          <div className="flex flex-col gap-6">
            <h2 className="text-sm font-semibold text-[#0C0C0A]">Cuenta</h2>

            {/* Nombre */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#374151]">Nombre</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setNameSaved(false) }}
                  placeholder="Tu nombre"
                  className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] flex-1"
                />
                <button
                  onClick={handleSaveName}
                  disabled={nameSaving || !name.trim()}
                  className="px-4 py-2.5 text-sm font-medium text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-colors shrink-0"
                  style={{ backgroundColor: nameSaved ? '#16a34a' : '#F05A28' }}
                >
                  {nameSaving ? '...' : nameSaved ? 'Guardado' : 'Guardar'}
                </button>
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[#374151]">Email</label>
              <input
                type="email"
                value={email}
                disabled
                className="border border-gray-100 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-400 cursor-not-allowed w-full"
              />
            </div>

            {/* Plan */}
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-[#374151]">Plan actual</p>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full w-fit ${
                    company?.plan === 'pro'
                      ? 'bg-[#F05A28] text-white'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {company?.plan === 'pro' ? 'PRO' : 'FREE'}
                </span>
              </div>
              {company?.plan !== 'pro' && (
                <button
                  onClick={() => setUpgradeOpen(true)}
                  className="text-sm font-medium hover:opacity-75 transition-opacity"
                  style={{ color: '#F05A28' }}
                >
                  Upgrade a Pro
                </button>
              )}
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: '#F3F4F6' }} />

          {/* Cerrar sesión */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold text-[#0C0C0A]">Cerrar sesión</h2>
            <button
              onClick={handleSignOut}
              className="w-full border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] text-sm font-medium rounded-lg px-4 py-2.5 hover:bg-[#FEE2E2] transition-colors"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </main>

      {upgradeOpen && <UpgradeModal onClose={() => setUpgradeOpen(false)} />}
    </SettingsShell>
  )
}
