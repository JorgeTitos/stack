'use client'

import { ReactNode } from 'react'

type MetricCardProps = {
  label: string
  icon: ReactNode
  value: string
  delta?: number
  sub?: string
  variant?: 'default' | 'gradient' | 'muted'
}

export default function MetricCard({ label, icon, value, delta, sub, variant = 'default' }: MetricCardProps) {
  const showDelta = delta !== undefined

  const deltaStr = showDelta
    ? delta > 0
      ? `+${delta}%`
      : delta < 0
      ? `${delta}%`
      : '0%'
    : null

  const deltaColor =
    delta !== undefined
      ? delta > 0
        ? 'text-red-500'
        : delta < 0
        ? 'text-green-600'
        : 'text-gray-400'
      : ''

  const isGradient = variant === 'gradient'
  const isMuted    = variant === 'muted'

  const cardBg = isGradient
    ? 'linear-gradient(180.23deg, #EA512E -7.93%, #842E1A 143.55%)'
    : isMuted
    ? '#F8F7F4'
    : '#FFFFFF'

  const iconBg     = isGradient ? 'rgba(255,255,255,0.18)' : '#FEF0EB'
  const iconColor  = isGradient ? '#FFFFFF' : '#F05A28'
  const labelColor = isGradient ? 'rgba(255,255,255,0.75)' : '#9CA3AF'
  const valueColor = isGradient ? '#FFFFFF' : '#0C0C0A'

  return (
    <div
      className="rounded-2xl px-6 py-6 flex flex-col"
      style={{ background: cardBg }}
    >
      {/* Top row: icon box + delta */}
      <div className="flex items-start justify-between mb-5">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: iconBg, color: iconColor }}
        >
          {icon}
        </div>
        {deltaStr && (
          <span className={`text-sm font-semibold ${isGradient ? 'text-white/70' : deltaColor}`}>
            {deltaStr}
          </span>
        )}
      </div>

      {/* Label */}
      <p className="text-sm mb-2" style={{ color: labelColor }}>{label}</p>

      {/* Value */}
      <p
        className="text-[2rem] font-bold leading-none tracking-tight"
        style={{ fontFamily: 'var(--font-fraunces)', color: valueColor }}
      >
        {value}
      </p>

      {/* Sub */}
      {sub && (
        <p className="text-xs mt-2 leading-snug" style={{ color: labelColor }}>{sub}</p>
      )}
    </div>
  )
}
