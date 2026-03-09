import React, { useEffect } from 'react'
import { CheckCircle2, AlertCircle, X } from 'lucide-react'

export default function Toast({ message, type = 'success', onClose, duration = 3000 }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [message, duration, onClose])

  if (!message) return null

  const config = {
    success: { bg: 'bg-emerald-500', icon: <CheckCircle2 size={18} /> },
    error: { bg: 'bg-red-500', icon: <AlertCircle size={18} /> },
    info: { bg: 'bg-[var(--primary)]', icon: <CheckCircle2 size={18} /> },
  }

  const c = config[type] || config.success

  return (
    <div className="toast-container">
      <div className={`animate-toast ${c.bg} text-white px-5 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 text-sm font-medium pointer-events-auto`}>
        {c.icon}
        <span>{message}</span>
        <button onClick={onClose} className="ml-1 opacity-70 hover:opacity-100">
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
