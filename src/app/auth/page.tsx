'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import LogoMyStack from '@/components/ui/LogoMyStack'

type Tab = 'login' | 'register'

const inputClass =
  'bg-white border border-[#E5E5E3] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] w-full'

export default function AuthPage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (tab === 'login') {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password })
      if (err) {
        setError('Email o contraseña incorrectos.')
      } else {
        router.push('/dashboard')
        router.refresh()
      }
    } else {
      const { error: err } = await supabase.auth.signUp({ email, password })
      if (err) {
        setError(err.message)
      } else {
        router.push('/onboarding')
        router.refresh()
      }
    }

    setLoading(false)
  }

  const switchTab = (t: Tab) => {
    setTab(t)
    setError('')
  }

  if (!mounted) return null

  return (
    <div className="h-screen flex" style={{ backgroundColor: '#F8F7F4' }}>
      {/* ── Left column — form ── */}
      <div className="flex-1 flex items-center justify-center px-8">
        <div className="w-full flex flex-col gap-8" style={{ maxWidth: '380px' }}>
          {/* Logo + tagline */}
          <div className="flex flex-col items-start gap-2">
            <LogoMyStack size={44} />
            <p className="text-sm" style={{ color: '#9CA3AF' }}>
              Controla el software de tu empresa
            </p>
          </div>

          {/* Form */}
          <div className="flex flex-col gap-6">
            <h1
              className="text-[28px] font-bold text-left"
              style={{ fontFamily: 'var(--font-fraunces)', color: '#0C0C0A' }}
            >
              {tab === 'login' ? 'Iniciar sesión' : 'Crear una cuenta gratis'}
            </h1>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && (
                <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[#374151]">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@empresa.com"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[#374151]">Contraseña</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#d94e20] disabled:opacity-50 transition-colors"
                style={{ backgroundColor: '#F05A28' }}
              >
                {loading ? 'Cargando...' : tab === 'login' ? 'Iniciar sesión' : 'Registrarse'}
              </button>
            </form>

            <p className="text-sm text-center" style={{ color: '#9CA3AF' }}>
              {tab === 'login' ? (
                <>
                  ¿Aún no tienes cuenta?{' '}
                  <button
                    onClick={() => switchTab('register')}
                    className="font-medium hover:opacity-75 transition-opacity"
                    style={{ color: '#F05A28' }}
                  >
                    Regístrate
                  </button>
                </>
              ) : (
                <>
                  ¿Ya eres cliente?{' '}
                  <button
                    onClick={() => switchTab('login')}
                    className="font-medium hover:opacity-75 transition-opacity"
                    style={{ color: '#F05A28' }}
                  >
                    Inicia sesión
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* ── Right column — image ── */}
      <div className="flex-1 relative overflow-hidden" style={{ borderRadius: '0 24px 24px 0' }}>
        <Image
          src="/auth-preview.png"
          alt="MyStack dashboard preview"
          fill
          style={{ objectFit: 'cover', objectPosition: 'top left' }}
          priority
        />
      </div>
    </div>
  )
}
