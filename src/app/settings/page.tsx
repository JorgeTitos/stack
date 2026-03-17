'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Company } from '@/types'
import Sidebar from '@/components/layout/Sidebar'
import UpgradeModal from '@/components/modals/UpgradeModal'

export default function ProfilePage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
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

    setEmail(user.email ?? '')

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
    setLoading(false)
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
    <div className="flex min-h-screen bg-[#F8F7F4]">
      <Sidebar company={company} onUpgradeClick={() => setUpgradeOpen(true)} />

      <main className="flex-1 px-8 py-8">
        <div className="max-w-lg">
          <div className="mb-8">
            <h1
              className="text-2xl font-bold text-[#0C0C0A]"
              style={{ fontFamily: 'var(--font-fraunces)' }}
            >
              Mi perfil
            </h1>
          </div>

          <div className="flex flex-col gap-4">
            {/* Account info */}
            <div className="bg-white border border-gray-100 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-5">
                Cuenta
              </h2>
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="border border-gray-100 bg-gray-50 rounded-lg px-3 py-2.5 text-sm text-gray-400 cursor-not-allowed w-full"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Plan actual
                    </p>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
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
                      className="text-sm text-[#F05A28] font-medium hover:underline"
                    >
                      Upgrade a Pro
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Sign out */}
            <div className="bg-white border border-gray-100 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-5">
                Cerrar sesión
              </h2>
              <button
                onClick={handleSignOut}
                className="w-full border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] text-sm font-medium rounded-lg px-4 py-2.5 hover:bg-[#FEE2E2] transition-colors"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </main>

      {upgradeOpen && <UpgradeModal onClose={() => setUpgradeOpen(false)} />}
    </div>
  )
}
