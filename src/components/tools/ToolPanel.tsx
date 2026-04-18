'use client'

import { useEffect, useState } from 'react'
import { X, Trash2, ExternalLink } from 'lucide-react'
import { Tool, ToolCategory } from '@/types'
import { supabase } from '@/lib/supabase'
import { getHealthLabel, formatCurrency } from '@/lib/utils'
import { HealthBadge } from '@/components/ui/Badge'
import { InfoTooltip } from '@/components/ui/Tooltip'

const PRICING_URLS: Record<string, string> = {
  'Slack': 'https://slack.com/intl/es-es/pricing',
  'Notion': 'https://www.notion.so/es-es/pricing',
  'Figma': 'https://www.figma.com/es/pricing/',
  'Jira': 'https://www.atlassian.com/es/software/jira/pricing',
  'Google Workspace': 'https://workspace.google.com/intl/es/pricing/',
  'Microsoft 365': 'https://www.microsoft.com/es-es/microsoft-365/business/compare-all-plans',
  'HubSpot': 'https://www.hubspot.com/pricing/crm',
  'Zoom': 'https://zoom.us/es/pricing',
  'Linear': 'https://linear.app/pricing',
  'Asana': 'https://asana.com/es/pricing',
}

const CATEGORIES: ToolCategory[] = [
  'Diseño',
  'Comunicación',
  'Productividad',
  'CRM',
  'Desarrollo',
  'Otros',
]

type ToolPanelProps = {
  tool?: Tool | null
  companyId: string
  onSave: (tool: Tool) => void
  onDelete?: (toolId: string) => void
  onClose: () => void
}

type FormData = {
  name: string
  category: ToolCategory
  monthly_cost: string
  total_licenses: string
  active_users: string
  renewal_date: string
}

const inputClass =
  'border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] w-full'

export default function ToolPanel({
  tool,
  companyId,
  onSave,
  onDelete,
  onClose,
}: ToolPanelProps) {
  const isEditing = !!tool

  const [form, setForm] = useState<FormData>({
    name: tool?.name ?? '',
    category: tool?.category ?? 'Otros',
    monthly_cost: tool
      ? tool.billing_period === 'annual'
        ? String(Math.round(tool.monthly_cost * 12))
        : tool.monthly_cost?.toString() ?? ''
      : '',
    total_licenses: tool?.total_licenses?.toString() ?? '',
    active_users: tool?.active_users?.toString() ?? '',
    renewal_date: tool?.renewal_date ?? '',
  })
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>(
    tool?.billing_period ?? 'monthly'
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setForm({
      name: tool?.name ?? '',
      category: tool?.category ?? 'Otros',
      monthly_cost: tool
        ? tool.billing_period === 'annual'
          ? String(Math.round(tool.monthly_cost * 12))
          : tool.monthly_cost?.toString() ?? ''
        : '',
      total_licenses: tool?.total_licenses?.toString() ?? '',
      active_users: tool?.active_users?.toString() ?? '',
      renewal_date: tool?.renewal_date ?? '',
    })
    setBillingPeriod(tool?.billing_period ?? 'monthly')
    setError('')
  }, [tool])

  const set = (key: keyof FormData, value: string) =>
    setForm((f) => ({ ...f, [key]: value }))

  const handleSave = async () => {
    if (!form.name.trim() || !form.renewal_date) {
      setError('El nombre y la fecha de renovación son obligatorios.')
      return
    }
    setLoading(true)
    setError('')

    const monthlyCost =
      billingPeriod === 'annual'
        ? (parseFloat(form.monthly_cost) || 0) / 12
        : parseFloat(form.monthly_cost) || 0

    const payload = {
      name: form.name.trim(),
      category: form.category,
      monthly_cost: monthlyCost,
      billing_period: billingPeriod,
      total_licenses: parseInt(form.total_licenses) || 1,
      active_users: parseInt(form.active_users) || 0,
      renewal_date: form.renewal_date,
      company_id: companyId,
    }

    let data: Tool | null = null
    let err: unknown = null

    if (isEditing && tool) {
      const res = await supabase
        .from('tools')
        .update(payload)
        .eq('id', tool.id)
        .select()
        .single()
      data = res.data as Tool
      err = res.error
    } else {
      const res = await supabase
        .from('tools')
        .insert(payload)
        .select()
        .single()
      data = res.data as Tool
      err = res.error
    }

    setLoading(false)

    if (err || !data) {
      setError('Error al guardar. Inténtalo de nuevo.')
      return
    }

    onSave(data)
  }

  const handleDelete = async () => {
    if (!tool || !onDelete) return
    if (!confirm(`¿Eliminar "${tool.name}"?`)) return
    setLoading(true)
    await supabase.from('tools').delete().eq('id', tool.id)
    setLoading(false)
    onDelete(tool.id)
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/20 z-40" onClick={onClose} />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full bg-white shadow-2xl z-50 flex flex-col" style={{ width: '590px' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-[#0C0C0A]">
            {isEditing ? 'Editar herramienta' : 'Nueva herramienta'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={16} className="text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          {isEditing && tool && (
            <div className="bg-[#F6F6F4] rounded-lg px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-1.5">Salud actual</p>
                <div className="flex items-center gap-2">
                  <HealthBadge label={getHealthLabel(tool)} />
                  <span className="text-xs text-gray-400">
                    {tool.total_licenses > 0
                      ? `${Math.round((tool.active_users / tool.total_licenses) * 100)}% de uso`
                      : '—'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">Asientos</p>
                <p className="text-sm font-semibold text-[#0C0C0A] tabular-nums">
                  {tool.active_users}/{tool.total_licenses}
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          {/* Nombre + Categoría en la misma fila */}
          <div className="flex gap-4">
            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
              <label className="text-sm font-medium text-gray-700">Nombre</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="Ej. Figma"
                className={inputClass}
              />
              {isEditing && tool && PRICING_URLS[tool.name] && (
                <a
                  href={PRICING_URLS[tool.name]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors w-fit"
                >
                  Ver precios de {tool.name}
                  <ExternalLink size={10} />
                </a>
              )}
            </div>

            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
              <label className="text-sm font-medium text-gray-700">Categoría</label>
              <select
                value={form.category}
                onChange={(e) => set('category', e.target.value as ToolCategory)}
                className={`${inputClass} bg-white`}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
                value={form.monthly_cost}
                onChange={(e) => set('monthly_cost', e.target.value)}
                placeholder="Ej: 80"
                className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] flex-1 min-w-0"
              />
              <select
                value={billingPeriod}
                onChange={(e) =>
                  setBillingPeriod(e.target.value as 'monthly' | 'annual')
                }
                className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#F05A28]/20 focus:border-[#F05A28] bg-white shrink-0"
              >
                <option value="monthly">Mensual</option>
                <option value="annual">Anual</option>
              </select>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Introduce el importe total de tu factura, no el precio por asiento.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Asientos contratados
              <InfoTooltip text="Ej: si tu factura de Slack es 80€ y pagas 8€/asiento, tienes 10 asientos" />
            </label>
            <input
              type="number"
              min="1"
              value={form.total_licenses}
              onChange={(e) => set('total_licenses', e.target.value)}
              placeholder="Ej: 10"
              className={inputClass}
            />
            <p className="text-xs text-gray-400 leading-relaxed">
              Número de asientos contratados con este proveedor. Lo encuentras en tu factura o panel de billing.
            </p>
          </div>

          {(() => {
            const cost = parseFloat(form.monthly_cost) || 0
            const seats = parseInt(form.total_licenses) || 0
            if (seats <= 0 || cost <= 0) return null
            const perSeat =
              billingPeriod === 'annual'
                ? cost / 12 / seats
                : cost / seats
            return (
              <p className="text-xs text-gray-400 flex items-center gap-1 -mt-2">
                <span>⌗</span>
                <span>= {formatCurrency(perSeat)} por asiento/mes</span>
              </p>
            )
          })()}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Usuarios activos esta semana
              <InfoTooltip text="Ej: si de tus 10 asientos solo 6 personas lo abren habitualmente, escribe 6" />
            </label>
            <input
              type="number"
              min="0"
              value={form.active_users}
              onChange={(e) => set('active_users', e.target.value)}
              placeholder="Ej: 6"
              className={inputClass}
            />
            <p className="text-xs text-gray-400 leading-relaxed">
              ¿Cuántas personas de tu equipo crees que la usan activamente cada semana?
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Fecha de renovación
            </label>
            <input
              type="date"
              value={form.renewal_date}
              onChange={(e) => set('renewal_date', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center gap-3">
          {isEditing && onDelete && (
            <button
              onClick={handleDelete}
              disabled={loading}
              className="p-2.5 hover:bg-red-50 rounded-lg transition-colors group"
              title="Eliminar herramienta"
            >
              <Trash2
                size={16}
                className="text-gray-400 group-hover:text-red-500 transition-colors"
              />
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 bg-[#F05A28] text-white text-sm font-medium py-2.5 px-4 rounded-lg hover:bg-[#d94e20] disabled:opacity-50 transition-colors"
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </>
  )
}
