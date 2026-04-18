'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ExternalLink, CheckCircle2 } from 'lucide-react'
import Image from 'next/image'
import confetti from 'canvas-confetti'
import LogoMyStack from '@/components/ui/LogoMyStack'
import { supabase } from '@/lib/supabase'
import { ToolCategory } from '@/types'
import { InfoTooltip } from '@/components/ui/Tooltip'
import ToolLogo from '@/components/ui/ToolLogo'

const POPULAR_TOOLS: {
  name: string
  domain: string
  category: ToolCategory
  pricingUrl: string
}[] = [
  { name: 'Slack', domain: 'slack.com', category: 'Comunicación', pricingUrl: 'https://slack.com/intl/es-es/pricing' },
  { name: 'Notion', domain: 'notion.so', category: 'Productividad', pricingUrl: 'https://www.notion.so/es-es/pricing' },
  { name: 'Figma', domain: 'figma.com', category: 'Diseño', pricingUrl: 'https://www.figma.com/es/pricing/' },
  { name: 'Jira', domain: 'atlassian.com', category: 'Productividad', pricingUrl: 'https://www.atlassian.com/es/software/jira/pricing' },
  { name: 'Google Workspace', domain: 'google.com', category: 'Productividad', pricingUrl: 'https://workspace.google.com/intl/es/pricing/' },
  { name: 'Microsoft 365', domain: 'microsoft.com', category: 'Productividad', pricingUrl: 'https://www.microsoft.com/es-es/microsoft-365/business/compare-all-plans' },
  { name: 'HubSpot', domain: 'hubspot.com', category: 'CRM', pricingUrl: 'https://www.hubspot.com/pricing/crm' },
  { name: 'Zoom', domain: 'zoom.us', category: 'Comunicación', pricingUrl: 'https://zoom.us/es/pricing' },
  { name: 'Linear', domain: 'linear.app', category: 'Desarrollo', pricingUrl: 'https://linear.app/pricing' },
  { name: 'Asana', domain: 'asana.com', category: 'Productividad', pricingUrl: 'https://asana.com/es/pricing' },
]

const inputClass =
  'bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] w-full'
const inputErrorClass =
  'bg-white border border-red-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400 w-full'

const FREE_LIMIT = 5

const STEP_LABELS = [
  'Datos personales',
  'Selecciona tu stack principal',
  'Completa los datos de una herramienta',
]

type CompanyData = { name: string; total_employees: string }
type SelectedTool = { name: string; domain?: string; category: ToolCategory; pricingUrl?: string }
type ToolDetail = {
  monthly_cost: string
  billing_period: string
  renewal_date: string
  total_licenses: string
  active_users: string
}
type FieldErrors = {
  monthly_cost?: string
  renewal_date?: string
  total_licenses?: string
  active_users?: string
}

const emptyDetail = (): ToolDetail => ({
  monthly_cost: '',
  billing_period: 'monthly',
  renewal_date: '',
  total_licenses: '',
  active_users: '',
})

/* ── Left sidebar ── */
function OnboardingSidebar({ step }: { step: number }) {
  return (
    <div
      className="flex flex-col"
      style={{
        width: '387px',
        minWidth: '387px',
        height: '100vh',
        backgroundColor: '#FFFFFF',
        borderRadius: '0 24px 24px 0',
        padding: '32px 28px 0 36px',
        overflow: 'hidden',
        position: 'sticky',
        top: 0,
      }}
    >
      {/* Logo + tagline */}
      <div className="flex flex-col gap-2 mb-10">
        <LogoMyStack size={40} />
        <p className="text-sm text-[#9CA3AF]">Controla el software de tu empresa</p>
      </div>

      {/* Vertical steps */}
      <div className="flex flex-col gap-0">
        {STEP_LABELS.map((label, idx) => {
          const n = idx + 1
          const isActive = n === step
          const isPast = n < step
          const isLast = idx === STEP_LABELS.length - 1

          return (
            <div key={n} className="flex gap-3">
              {/* Circle + line */}
              <div className="flex flex-col items-center">
                <div
                  className="flex items-center justify-center text-xs font-semibold shrink-0"
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: isActive || isPast ? '#F05A28' : '#F3F4F6',
                    color: isActive || isPast ? '#FFFFFF' : '#9CA3AF',
                  }}
                >
                  {isPast ? '✓' : n}
                </div>
                {!isLast && (
                  <div
                    style={{
                      width: '1px',
                      height: '52px',
                      backgroundColor: '#E5E7EB',
                      marginTop: '4px',
                      marginBottom: '4px',
                    }}
                  />
                )}
              </div>

              {/* Label */}
              <div className="pt-1 pb-1">
                <p
                  className="text-sm leading-tight"
                  style={{
                    color: isActive ? '#F05A28' : '#9CA3AF',
                    fontWeight: isActive ? 500 : 400,
                  }}
                >
                  {label}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Infografía at bottom */}
      <div className="mt-auto">
        <Image
          src="/infografia.png"
          alt="Herramientas"
          width={287}
          height={280}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          priority
        />
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showCelebration, setShowCelebration] = useState(false)

  const [userName, setUserName] = useState('')
  const [company, setCompany] = useState<CompanyData>({ name: '', total_employees: '' })
  const [selectedTools, setSelectedTools] = useState<SelectedTool[]>([])
  const [manualName, setManualName] = useState('')
  const [toolDetails, setToolDetails] = useState<ToolDetail[]>([])
  const [currentToolIdx, setCurrentToolIdx] = useState(0)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  useEffect(() => { setMounted(true) }, [])
  if (!mounted) return null

  if (showCelebration) return <CelebrationScreen onNavigate={() => { router.push('/dashboard'); router.refresh() }} />

  const setC = (k: keyof CompanyData, v: string) =>
    setCompany((c) => ({ ...c, [k]: v }))

  const toggleTool = (tool: SelectedTool) => {
    setSelectedTools((prev) => {
      const idx = prev.findIndex((t) => t.name === tool.name)
      if (idx >= 0) return prev.filter((_, i) => i !== idx)
      if (prev.length >= FREE_LIMIT) return prev
      return [...prev, tool]
    })
  }

  const addManual = () => {
    const name = manualName.trim()
    if (
      !name ||
      selectedTools.some((t) => t.name.toLowerCase() === name.toLowerCase()) ||
      selectedTools.length >= FREE_LIMIT
    )
      return
    setSelectedTools((prev) => [...prev, { name, category: 'Otros' }])
    setManualName('')
  }

  const goToStep3 = () => {
    setToolDetails(selectedTools.map(() => emptyDetail()))
    setCurrentToolIdx(0)
    setFieldErrors({})
    setStep(3)
  }

  const updateDetail = (key: keyof ToolDetail, value: string) => {
    setToolDetails((prev) => {
      const next = [...prev]
      next[currentToolIdx] = { ...next[currentToolIdx], [key]: value }
      return next
    })
    if (fieldErrors[key as keyof FieldErrors]) {
      setFieldErrors((f) => ({ ...f, [key]: undefined }))
    }
  }

  const validateCurrentTool = (): boolean => {
    const d = toolDetails[currentToolIdx] ?? emptyDetail()
    const errors: FieldErrors = {}
    if (!d.monthly_cost.trim()) errors.monthly_cost = 'Campo obligatorio'
    if (!d.renewal_date) errors.renewal_date = 'Campo obligatorio'
    if (!d.total_licenses.trim()) errors.total_licenses = 'Campo obligatorio'
    if (d.active_users === '') errors.active_users = 'Campo obligatorio'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleFinish = async () => {
    if (!validateCurrentTool()) return
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/auth'); return }

    // Save user's name to metadata
    if (userName.trim()) {
      await supabase.auth.updateUser({ data: { full_name: userName.trim() } })
    }

    const { data: companyData, error: companyErr } = await supabase
      .from('companies')
      .insert({
        name: company.name.trim(),
        total_employees: parseInt(company.total_employees) || 1,
        owner_user_id: user.id,
      })
      .select()
      .single()

    if (companyErr || !companyData) {
      setError('Error al crear la empresa. Inténtalo de nuevo.')
      setLoading(false)
      return
    }

    const oneYearFromNow = new Date()
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1)
    const defaultRenewal = oneYearFromNow.toISOString().split('T')[0]

    const toolInserts = selectedTools.map((tool, i) => {
      const detail = toolDetails[i] ?? emptyDetail()
      const monthlyCost =
        detail.billing_period === 'annual'
          ? (parseFloat(detail.monthly_cost) || 0) / 12
          : parseFloat(detail.monthly_cost) || 0
      return {
        company_id: companyData.id,
        name: tool.name,
        category: tool.category,
        monthly_cost: monthlyCost,
        billing_period: detail.billing_period || 'monthly',
        total_licenses: parseInt(detail.total_licenses) || 1,
        active_users: parseInt(detail.active_users) || 0,
        renewal_date: detail.renewal_date || defaultRenewal,
      }
    })

    const { error: toolErr } = await supabase.from('tools').insert(toolInserts)
    if (toolErr) {
      setError('Error al guardar las herramientas. Inténtalo de nuevo.')
      setLoading(false)
      return
    }

    setShowCelebration(true)
  }

  const currentDetail = toolDetails[currentToolIdx] ?? emptyDetail()
  const currentTool = selectedTools[currentToolIdx]
  const isLastTool = currentToolIdx === selectedTools.length - 1

  return (
    <div
      className="min-h-screen flex"
      style={{ backgroundColor: '#F8F7F4' }}
    >
      {/* ── Left sidebar ── */}
      <div className="flex-shrink-0">
        <OnboardingSidebar step={step} />
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center px-8 py-12">
        <div className={`w-full ${step === 2 ? 'max-w-xl' : 'max-w-sm'}`} style={step === 3 ? { maxWidth: '450px' } : {}}>
          {error && (
            <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-4">{error}</div>
          )}

          {/* ── Step 1: Datos personales ── */}
          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setError('')
                if (!userName.trim()) { setError('Introduce tu nombre.'); return }
                if (!company.name.trim()) { setError('Introduce el nombre de tu empresa.'); return }
                setStep(2)
              }}
              className="flex flex-col gap-5"
            >
              <div className="mb-1">
                <h1 className="text-2xl font-semibold text-[#0C0C0A] mb-1">Tu empresa</h1>
                <p className="text-sm text-[#9CA3AF]">Cuéntanos un poco sobre ti y tu empresa</p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[#374151]">Tu nombre</label>
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Ej. Pedro"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[#374151]">Nombre de la empresa</label>
                <input
                  type="text"
                  required
                  value={company.name}
                  onChange={(e) => setC('name', e.target.value)}
                  placeholder="Ej. Acme Inc."
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[#374151]">Número de empleados</label>
                <input
                  type="number"
                  min="1"
                  value={company.total_employees}
                  onChange={(e) => setC('total_employees', e.target.value)}
                  placeholder="Ej. 25"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                className="w-full text-white text-sm font-medium py-3 rounded-lg hover:bg-[#d94e20] transition-colors"
                style={{ backgroundColor: '#F05A28' }}
              >
                Siguiente →
              </button>
            </form>
          )}

          {/* ── Step 2: Seleccionar herramientas ── */}
          {step === 2 && (
            <div className="flex flex-col gap-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-semibold text-[#0C0C0A] mb-1">
                    ¿Qué herramientas usa tu equipo?
                  </h1>
                  <p className="text-sm text-[#9CA3AF]">
                    Selecciona de la lista las herramientas de tu stack principal
                  </p>
                </div>
                <span
                  className="text-sm font-semibold shrink-0 tabular-nums"
                  style={{ color: '#F05A28' }}
                >
                  {selectedTools.length}/{FREE_LIMIT}
                </span>
              </div>

              {/* Tool grid */}
              <div className="grid grid-cols-5 gap-3">
                {POPULAR_TOOLS.map((t) => {
                  const isSelected = selectedTools.some((s) => s.name === t.name)
                  const isDisabled = !isSelected && selectedTools.length >= FREE_LIMIT
                  return (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => toggleTool(t)}
                      disabled={isDisabled}
                      style={{
                        backgroundColor: isSelected ? '#FEF0EB' : '#FFFFFF',
                        border: `1px solid ${isSelected ? '#F05A28' : '#F3F4F6'}`,
                        borderRadius: '12px',
                        opacity: isDisabled ? 0.4 : 1,
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                        transition: 'border-color 0.15s, background-color 0.15s',
                      }}
                      className="relative flex flex-col items-center gap-2 p-3"
                    >
                      <div className="relative">
                        <ToolLogo name={t.name} size="md" />
                        {isSelected && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#F05A28] rounded-full flex items-center justify-center">
                            <span className="text-white text-[9px] font-bold leading-none">✓</span>
                          </div>
                        )}
                      </div>
                      <span
                        className="text-xs text-center leading-tight font-medium line-clamp-2 w-full"
                        style={{ color: isSelected ? '#F05A28' : '#4B5563' }}
                      >
                        {t.name}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Add manual tool */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addManual() } }}
                  placeholder="El nombre de tu herramienta..."
                  disabled={selectedTools.length >= FREE_LIMIT}
                  className="bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] flex-1 disabled:opacity-40"
                />
                <button
                  type="button"
                  onClick={addManual}
                  disabled={!manualName.trim() || selectedTools.length >= FREE_LIMIT}
                  className="px-4 py-2.5 text-sm font-medium text-white rounded-lg hover:bg-[#d94e20] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
                  style={{ backgroundColor: '#F05A28' }}
                >
                  Añadir
                </button>
              </div>

              {/* Navigation */}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => { setStep(1); setError('') }}
                  className="px-4 py-2.5 text-sm text-gray-500 hover:bg-white/60 rounded-lg transition-colors"
                >
                  ← Atrás
                </button>
                <button
                  type="button"
                  onClick={() => { setError(''); goToStep3() }}
                  disabled={selectedTools.length === 0}
                  className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#d94e20] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  style={{ backgroundColor: '#F05A28' }}
                >
                  Continuar con {selectedTools.length}{' '}
                  {selectedTools.length === 1 ? 'herramienta' : 'herramientas'} →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3: Datos por herramienta ── */}
          {step === 3 && currentTool && (
            <div className="flex flex-col gap-6">
              {/* Tool header */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <ToolLogo name={currentTool.name} size="lg" />
                  <div>
                    <p className="text-base font-semibold text-[#0C0C0A]">{currentTool.name}</p>
                    <p className="text-xs text-[#9CA3AF] mt-0.5">{currentTool.category}</p>
                    {currentTool.pricingUrl && (
                      <a
                        href={currentTool.pricingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium mt-1 transition-colors hover:opacity-75"
                        style={{ color: '#F05A28' }}
                      >
                        Ver precios
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                </div>
                <span className="text-xs font-medium text-[#9CA3AF] shrink-0">
                  Herramienta {currentToolIdx + 1} de {selectedTools.length}
                </span>
              </div>

              {/* Form — single column */}
              <div className="flex flex-col gap-4">
                {/* 1. Coste total */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-[#374151]">
                    Coste total
                    <InfoTooltip text="Ej: si tienes 10 asientos de Slack a 8€/asiento, escribe 80€" />
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={currentDetail.monthly_cost}
                      onChange={(e) => updateDetail('monthly_cost', e.target.value)}
                      placeholder="Ej: 80"
                      className={`${fieldErrors.monthly_cost ? inputErrorClass : inputClass} flex-1 min-w-0`}
                    />
                    <select
                      value={currentDetail.billing_period}
                      onChange={(e) => updateDetail('billing_period', e.target.value)}
                      className="bg-white border border-gray-200 rounded-lg px-2 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] shrink-0"
                    >
                      <option value="monthly">Mensual</option>
                      <option value="annual">Anual</option>
                    </select>
                  </div>
                  {fieldErrors.monthly_cost && (
                    <p className="text-xs text-red-500">{fieldErrors.monthly_cost}</p>
                  )}
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Introduce el importe total de tu factura, no el precio por asiento.
                  </p>
                </div>

                {/* 2. Fecha de renovación */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-[#374151]">Fecha de renovación</label>
                  <input
                    type="date"
                    value={currentDetail.renewal_date}
                    onChange={(e) => updateDetail('renewal_date', e.target.value)}
                    className={fieldErrors.renewal_date ? inputErrorClass : inputClass}
                  />
                  {fieldErrors.renewal_date && (
                    <p className="text-xs text-red-500">{fieldErrors.renewal_date}</p>
                  )}
                </div>

                {/* 3. Asientos contratados */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-[#374151]">
                    Asientos contratados
                    <InfoTooltip text="Ej: si tu factura de Slack es 80€ y pagas 8€/asiento, tienes 10 asientos" />
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={currentDetail.total_licenses}
                    onChange={(e) => updateDetail('total_licenses', e.target.value)}
                    placeholder="Ej: 10"
                    className={fieldErrors.total_licenses ? inputErrorClass : inputClass}
                  />
                  {fieldErrors.total_licenses && (
                    <p className="text-xs text-red-500">{fieldErrors.total_licenses}</p>
                  )}
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Número de asientos contratados con este proveedor. Lo encuentras en tu factura o panel de billing.
                  </p>
                  {/* Coste por asiento (calculado) */}
                  {(() => {
                    const cost = parseFloat(currentDetail.monthly_cost) || 0
                    const seats = parseInt(currentDetail.total_licenses) || 0
                    if (seats <= 0 || cost <= 0) return null
                    const perSeat = currentDetail.billing_period === 'annual' ? cost / 12 / seats : cost / seats
                    return (
                      <p className="text-xs text-gray-400 flex items-center gap-1">
                        <span>⌗</span>
                        <span>= {perSeat.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 })} / asiento/mes</span>
                      </p>
                    )
                  })()}
                </div>

                {/* 4. Personas que lo usan */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-[#374151]">
                    Personas que lo usan
                    <InfoTooltip text="Ej: si de tus 10 asientos solo 6 personas lo abren habitualmente, escribe 6" />
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={currentDetail.active_users}
                    onChange={(e) => updateDetail('active_users', e.target.value)}
                    placeholder="Ej: 6"
                    className={fieldErrors.active_users ? inputErrorClass : inputClass}
                  />
                  {fieldErrors.active_users && (
                    <p className="text-xs text-red-500">{fieldErrors.active_users}</p>
                  )}
                  <p className="text-xs text-gray-400 leading-relaxed">
                    ¿Cuántas personas de tu equipo crees que la usan activamente cada semana?
                  </p>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setFieldErrors({})
                    if (currentToolIdx > 0) {
                      setCurrentToolIdx((i) => i - 1)
                    } else {
                      setStep(2)
                    }
                  }}
                  className="px-4 py-2.5 text-sm text-gray-500 hover:bg-white/60 rounded-lg transition-colors"
                >
                  ← Atrás
                </button>
                {isLastTool ? (
                  <button
                    type="button"
                    onClick={handleFinish}
                    disabled={loading}
                    className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#d94e20] disabled:opacity-50 transition-colors"
                    style={{ backgroundColor: '#F05A28' }}
                  >
                    {loading ? 'Guardando...' : 'Ir al dashboard →'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!validateCurrentTool()) return
                      setFieldErrors({})
                      setCurrentToolIdx((i) => i + 1)
                    }}
                    className="flex-1 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#d94e20] transition-colors"
                    style={{ backgroundColor: '#F05A28' }}
                  >
                    Siguiente herramienta →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function CelebrationScreen({ onNavigate }: { onNavigate: () => void }) {
  useEffect(() => {
    const colors = ['#F05A28', '#FFFFFF', '#F6F6F4']

    const fireLeft = () =>
      confetti({
        particleCount: 90,
        spread: 70,
        angle: 60,
        origin: { x: 0, y: 0.65 },
        colors,
      })

    const fireRight = () =>
      confetti({
        particleCount: 90,
        spread: 70,
        angle: 120,
        origin: { x: 1, y: 0.65 },
        colors,
      })

    fireLeft()
    fireRight()

    const second = setTimeout(() => {
      fireLeft()
      fireRight()
    }, 700)

    const redirect = setTimeout(onNavigate, 2750)

    return () => {
      clearTimeout(second)
      clearTimeout(redirect)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="min-h-screen bg-[#F6F6F4] flex items-center justify-center p-4">
      <div className="flex flex-col items-center gap-6 text-center max-w-sm">
        <LogoMyStack size={52} />

        <CheckCircle2 size={64} strokeWidth={1.5} className="text-[#F05A28]" />

        <div className="flex flex-col gap-2">
          <h1
            className="text-2xl font-semibold text-[#0C0C0A]"
            style={{ fontFamily: 'var(--font-fraunces)' }}
          >
            ¡Todo listo!
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            Tu stack está configurado. Vamos a ver cuánto puedes ahorrar.
          </p>
        </div>

        <button
          onClick={onNavigate}
          className="mt-2 px-6 py-2.5 text-white text-sm font-medium rounded-lg hover:bg-[#d94e20] transition-colors"
          style={{ backgroundColor: '#F05A28' }}
        >
          Ver mi dashboard →
        </button>
      </div>
    </div>
  )
}
