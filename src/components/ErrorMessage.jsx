import React from 'react'
import { AlertCircle } from 'lucide-react'

export default function ErrorMessage({
  title = 'Something went wrong',
  message = 'Unable to load this section right now. Please try again.',
  onRetry,
}) {
  if (!message) return null
  return (
    <div
      className="flex items-start gap-3 p-4 rounded-lg border border-red-200 bg-red-50 text-brand-danger"
      role="alert"
    >
      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="flex-1 text-sm">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <p className="text-red-800">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 text-xs font-semibold underline hover:no-underline"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  )
}
