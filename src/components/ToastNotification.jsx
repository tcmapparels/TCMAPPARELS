import React from 'react'
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react'
import { useToast } from '../context/ToastContext'

const STYLES = {
  success: {
    icon: CheckCircle2,
    classes: 'bg-brand-ink text-white border-brand-ink',
  },
  error: {
    icon: AlertTriangle,
    classes: 'bg-brand-danger text-white border-brand-danger',
  },
  info: {
    icon: Info,
    classes: 'bg-brand-surface text-brand-ink border-brand-border shadow-elevated',
  },
}

export default function ToastNotification() {
  const { toasts, removeToast } = useToast()

  if (!toasts.length) return null

  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = STYLES[toast.type] || STYLES.success
        const Icon = style.icon
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg border shadow-elevated transition-all ${style.classes}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <p className="text-sm font-medium flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 opacity-80 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
