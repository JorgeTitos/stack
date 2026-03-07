import { HealthLabel, ToolStatus } from '@/types'

export function HealthBadge({ label }: { label: HealthLabel }) {
  const config: Record<HealthLabel, { dot: string; className: string }> = {
    Crítica: {
      dot: '🔴',
      className: 'bg-red-50 text-red-600 border border-red-200',
    },
    'A revisar': {
      dot: '🟡',
      className: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
    },
    Optimizada: {
      dot: '🟢',
      className: 'bg-green-50 text-green-700 border border-green-200',
    },
  }
  const c = config[label]
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${c.className}`}
    >
      {c.dot} {label}
    </span>
  )
}

export default function Badge({ status }: { status: ToolStatus }) {
  if (status === 'Al día') return null
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-50 text-orange-600 border border-orange-200">
      Renueva pronto
    </span>
  )
}
