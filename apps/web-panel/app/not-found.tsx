import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-200 text-center space-y-4">
        <div className="w-12 h-12 bg-slate-100 text-slate-700 rounded-2xl flex items-center justify-center mx-auto text-xl font-black">
          404
        </div>
        <h2 className="text-xl font-black text-slate-800">Página no encontrada</h2>
        <p className="text-xs text-slate-500 font-medium">
          La ruta solicitada no existe o ha sido movida temporalmente.
        </p>
        <div className="pt-2">
          <Link
            href="/dashboard"
            className="inline-block w-full py-3 px-4 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-slate-800 transition-all shadow-md"
          >
            Volver al Panel
          </Link>
        </div>
      </div>
    </div>
  )
}
