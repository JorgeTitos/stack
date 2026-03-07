'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { ToolCategory } from '@/types'
import { InfoTooltip } from '@/components/ui/Tooltip'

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

function LogoImage({ domain, name }: { domain?: string; name: string }) {
  if (!domain) {
    return (
      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-500 shrink-0">
        {name.charAt(0).toUpperCase()}
      </div>
    )
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://logo.clearbit.com/${domain}`}
        alt={name}
        width={40}
        height={40}
        style={{ borderRadius: 8, objectFit: 'contain', width: 40, height: 40, flexShrink: 0 }}
        onError={(e) => {
          e.currentTarget.style.display = 'none'
          const fallback = e.currentTarget.nextElementSibling as HTMLElement | null
          if (fallback) fallback.style.display = 'flex'
        }}
      />
      <div
        className="w-10 h-10 rounded-xl bg-gray-100 items-center justify-center text-sm font-semibold text-gray-500 shrink-0"
        style={{ display: 'none' }}
      >
        {name.charAt(0).toUpperCase()}
      </div>
    </>
  )
}

const inputClass =
  'border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] w-full'
const inputErrorClass =
  'border border-red-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400 w-full'

const FREE_LIMIT = 5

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

export default function OnboardingPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [company, setCompany] = useState<CompanyData>({ name: '', total_employees: '' })
  const [selectedTools, setSelectedTools] = useState<SelectedTool[]>([])
  const [manualName, setManualName] = useState('')
  const [toolDetails, setToolDetails] = useState<ToolDetail[]>([])
  const [currentToolIdx, setCurrentToolIdx] = useState(0)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  useEffect(() => { setMounted(true) }, [])
  if (!mounted) return null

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

    router.push('/dashboard')
    router.refresh()
  }

  const currentDetail = toolDetails[currentToolIdx] ?? emptyDetail()
  const currentTool = selectedTools[currentToolIdx]
  const isLastTool = currentToolIdx === selectedTools.length - 1

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-4">
      <div className={`w-full ${step === 2 ? 'max-w-2xl' : 'max-w-md'} flex flex-col gap-6`}>
        {/* Logo */}
        <div className="text-center">
          <span className="text-2xl font-bold" style={{ fontFamily: 'var(--font-fraunces)' }}>
            My<span style={{ color: '#F05A28' }}>Stack</span>
          </span>
        </div>

        {/* Step indicator */}
        <div>
          <div className="flex items-center gap-0 mb-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex items-center flex-1 last:flex-none">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors ${
                    n <= step ? 'bg-[#F05A28] text-white' : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {n < step ? '✓' : n}
                </div>
                {n < 3 && (
                  <div className={`h-0.5 flex-1 mx-1 transition-colors ${n < step ? 'bg-[#F05A28]' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400">Paso {step} de 3</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-4">{error}</div>
          )}

          {/* ── Step 1: Empresa ── */}
          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setError('')
                if (!company.name.trim()) { setError('Introduce el nombre de tu empresa.'); return }
                setStep(2)
              }}
              className="flex flex-col gap-5"
            >
              <div>
                <h1 className="text-xl font-semibold text-[#0C0C0A] mb-1">Tu empresa</h1>
                <p className="text-sm text-gray-500">Cuéntanos un poco sobre tu empresa</p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">Nombre de la empresa</label>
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
                <label className="text-sm font-medium text-gray-700">Número de empleados</label>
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
                className="w-full bg-[#F05A28] text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#d94e20] transition-colors"
              >
                Siguiente →
              </button>
            </form>
          )}

          {/* ── Step 2: Seleccionar herramientas ── */}
          {step === 2 && (
            <div className="flex flex-col gap-6">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-xl font-semibold text-[#0C0C0A] mb-1">
                    ¿Qué herramientas usa tu equipo?
                  </h1>
                  <p className="text-sm text-gray-500">
                    Selecciona las herramientas de tu stack (máx. {FREE_LIMIT})
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold px-3 py-1 rounded-full shrink-0 ml-4 ${
                    selectedTools.length >= FREE_LIMIT
                      ? 'bg-[#F05A28] text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {selectedTools.length}/{FREE_LIMIT}
                </span>
              </div>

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
                      className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                        isSelected
                          ? 'border-[#F05A28] bg-orange-50'
                          : isDisabled
                          ? 'border-gray-100 opacity-40 cursor-not-allowed'
                          : 'border-gray-100 hover:border-[#F05A28]/50 hover:bg-orange-50/50 cursor-pointer'
                      }`}
                    >
                      <div className="relative">
                        <LogoImage domain={t.domain} name={t.name} />
                        {isSelected && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#F05A28] rounded-full flex items-center justify-center">
                            <span className="text-white text-[9px] font-bold leading-none">✓</span>
                          </div>
                        )}
                      </div>
                      <span
                        className={`text-xs text-center leading-tight font-medium line-clamp-2 w-full ${
                          isSelected ? 'text-[#F05A28]' : 'text-gray-600'
                        }`}
                      >
                        {t.name}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addManual() } }}
                  placeholder="O añade otra herramienta..."
                  disabled={selectedTools.length >= FREE_LIMIT}
                  className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] flex-1 disabled:opacity-40"
                />
                <button
                  type="button"
                  onClick={addManual}
                  disabled={!manualName.trim() || selectedTools.length >= FREE_LIMIT}
                  className="px-4 py-2.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
                >
                  Añadir
                </button>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => { setStep(1); setError('') }}
                  className="px-4 py-2.5 text-sm text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  ← Atrás
                </button>
                <button
                  type="button"
                  onClick={() => { setError(''); goToStep3() }}
                  disabled={selectedTools.length === 0}
                  className="flex-1 bg-[#F05A28] text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#d94e20] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Continuar con {selectedTools.length}{' '}
                  {selectedTools.length === 1 ? 'herramienta' : 'herramientas'} →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3: Datos por herramienta ── */}
          {step === 3 && currentTool && (
            <div className="flex flex-col gap-5">
              {/* Tool header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <LogoImage domain={currentTool.domain} name={currentTool.name} />
                  <div>
                    <p className="font-semibold text-[#0C0C0A]">{currentTool.name}</p>
                    <p className="text-xs text-gray-400">{currentTool.category}</p>
                    {currentTool.pricingUrl && (
                      <a
                        href={currentTool.pricingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 mt-0.5 transition-colors"
                      >
                        Ver precios
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                </div>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full shrink-0">
                  Herramienta {currentToolIdx + 1} de {selectedTools.length}
                </span>
              </div>

              <hr className="border-gray-100" />

              {/* Form */}
              <div className="flex flex-col gap-4">
                {/* Coste total */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">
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
                      className={`${fieldErrors.monthly_cost ? inputErrorClass : 'border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28]'} flex-1 min-w-0`}
                    />
                    <select
                      value={currentDetail.billing_period}
                      onChange={(e) => updateDetail('billing_period', e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] bg-white shrink-0"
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

                {/* Fecha de renovación */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">Fecha de renovación</label>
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

                {/* Asientos contratados */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">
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
                </div>

                {/* Coste por asiento (calculado) */}
                {(() => {
                  const cost = parseFloat(currentDetail.monthly_cost) || 0
                  const seats = parseInt(currentDetail.total_licenses) || 0
                  if (seats <= 0 || cost <= 0) return null
                  const perSeat = currentDetail.billing_period === 'annual' ? cost / 12 / seats : cost / seats
                  return (
                    <p className="text-xs text-gray-400 flex items-center gap-1 -mt-2">
                      <span>⌗</span>
                      <span>= {perSeat.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 })} por asiento/mes</span>
                    </p>
                  )
                })()}

                {/* Usuarios activos */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">
                    Usuarios activos esta semana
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
                  className="px-4 py-2.5 text-sm text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  ← Atrás
                </button>
                {isLastTool ? (
                  <button
                    type="button"
                    onClick={handleFinish}
                    disabled={loading}
                    className="flex-1 bg-[#F05A28] text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#d94e20] disabled:opacity-50 transition-colors"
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
                    className="flex-1 bg-[#F05A28] text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#d94e20] transition-colors"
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
