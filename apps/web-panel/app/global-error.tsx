'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global Error Captured:', error)
  }, [error])

  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-200 text-center space-y-4">
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto text-xl font-bold">
            !
          </div>
          <h2 className="text-xl font-black text-slate-800">Se produjo un error temporal</h2>
          <p className="text-xs text-slate-500 font-medium">
            Ocurrió un problema de sincronización en el navegador. Haz clic abajo para reintentar la carga.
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
        </div>
      </body>
    </html>
  )
}
