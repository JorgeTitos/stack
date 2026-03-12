'use client'

import { ReactNode } from 'react'

type MetricCardProps = {
  label: string
  icon: ReactNode
  value: string
  delta?: number   // % vs period anterior; undefined = no mostrar
  sub?: string     // texto secundario bajo el valor
}

export default function MetricCard({ label, icon, value, delta, sub }: MetricCardProps) {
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

  return (
    <div className="bg-white rounded-2xl shadow-sm px-6 py-6 flex flex-col">
      {/* Top row: icon box + delta */}
      <div className="flex items-start justify-between mb-5">
        <div className="w-10 h-10 bg-[#FEF0EB] rounded-xl flex items-center justify-center text-[#F05A28]">
          {icon}
        </div>
        {deltaStr && (
          <span className={`text-sm font-semibold ${deltaColor}`}>
            {deltaStr}
          </span>
        )}
      </div>

      {/* Label */}
      <p className="text-sm text-gray-400 mb-2">{label}</p>

      {/* Value */}
      <p
        className="text-[2rem] font-bold text-[#0C0C0A] leading-none tracking-tight"
        style={{ fontFamily: 'var(--font-fraunces)' }}
      >
        {value}
      </p>

      {/* Sub */}
      {sub && (
        <p className="text-xs text-gray-400 mt-2 leading-snug">{sub}</p>
      )}
    </div>
  )
}
