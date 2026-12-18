import React from 'react'

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12" role="status" aria-live="polite">
      <div className="w-8 h-8 border-2 border-brand-border border-t-brand-ink rounded-full animate-spin" />
      {label && <p className="text-sm text-brand-subtle font-medium">{label}</p>}
    </div>
  )

  if (fullScreen) {
    return <div className="min-h-[60vh] flex items-center justify-center">{content}</div>
  }
  return content
}
