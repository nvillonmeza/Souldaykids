'use client'

import { useEffect } from 'react'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Dashboard Error Captured:', error)
    const msg = error?.message || ''
    const isChunkError =
      error?.name === 'ChunkLoadError' ||
      msg.includes('Loading chunk') ||
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed')

    if (isChunkError && typeof window !== 'undefined') {
      const key = 'soulday_chunk_reload_once'
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1')
        window.location.reload()
      }
    }
  }, [error])

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-sm border border-slate-200 text-center space-y-4">
        <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto text-xl font-bold">
          !
        </div>
        <h2 className="text-xl font-black text-slate-800">Error al cargar la sección</h2>
        <p className="text-xs text-slate-500 font-medium">
          Hubo un problema al sincronizar la información del módulo.
        </p>
        <div className="pt-2 flex gap-3">
          <button
            onClick={() => reset()}
            className="flex-1 py-3 px-4 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-slate-800 transition-all shadow-md"
          >
            Reintentar
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 py-3 px-4 bg-slate-100 text-slate-700 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-slate-200 transition-all"
          >
            Recargar
          </button>
        </div>
        {error?.message && (
          <p className="text-[10px] font-mono text-slate-400 bg-slate-50 border border-slate-100 rounded-xl p-2.5 break-all text-left">
            Detalle: {error.message}
          </p>
        )}
      </div>
    </div>
  )
}
