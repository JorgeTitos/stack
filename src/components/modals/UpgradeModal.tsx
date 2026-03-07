'use client'

import { X, Zap } from 'lucide-react'

export default function UpgradeModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#F05A28]/10 rounded-xl flex items-center justify-center">
              <Zap size={20} className="text-[#F05A28]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#0C0C0A]">
                Necesitas el plan Pro
              </h2>
              <p className="text-sm text-gray-500">
                Has llegado al límite del plan gratuito
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={16} className="text-gray-400" />
          </button>
        </div>

        {/* Features */}
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-gray-700">
            El plan Pro incluye:
          </p>
          <ul className="flex flex-col gap-2.5">
            {[
              'Herramientas ilimitadas',
              'Alertas de renovación',
              'Resumen mensual por email (próximamente)',
            ].map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2.5 text-sm text-gray-600"
              >
                <span className="w-5 h-5 bg-green-50 rounded-full flex items-center justify-center shrink-0 text-green-600 text-xs font-bold">
                  ✓
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-2">
          <button
            disabled
            className="w-full py-2.5 px-4 bg-gray-100 text-gray-400 text-sm font-medium rounded-xl cursor-not-allowed"
          >
            Próximamente
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 text-gray-600 text-sm font-medium hover:bg-gray-50 rounded-xl transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
