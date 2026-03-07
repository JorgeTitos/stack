import { Tool, ToolStatus, HealthLabel, Metrics } from '@/types'

export function getHealthLabel(tool: Tool): HealthLabel {
  const ratio =
    tool.total_licenses > 0 ? tool.active_users / tool.total_licenses : 0
  if (ratio < 0.4) return 'Crítica'
  if (ratio < 0.7) return 'A revisar'
  return 'Optimizada'
}

export function getToolStatus(tool: Tool): ToolStatus {
  const days = getDaysUntilRenewal(tool.renewal_date)
  if (days >= 0 && days <= 30) return 'Renueva pronto'
  return 'Al día'
}

export function getDaysUntilRenewal(renewalDate: string): number {
  const date = new Date(renewalDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  date.setHours(0, 0, 0, 0)
  return Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export function calculateMetrics(tools: Tool[]): Metrics {
  const monthlySpend = tools.reduce((sum, t) => sum + Number(t.monthly_cost), 0)
  const annualSpend = monthlySpend * 12
  const activeApps = tools.length
  const totalSeats = tools.reduce((sum, t) => sum + t.total_licenses, 0)
  return { monthlySpend, annualSpend, activeApps, totalSeats }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
