import Link from 'next/link';
import {
  ShieldCheck,
  Heart,
  QrCode,
  Camera,
  Sparkles,
  Clock,
  ArrowRight,
  CheckCircle2,
  Baby,
  BookOpen,
  Sun,
  Users,
} from 'lucide-react';

const PROGRAMS = [
  {
    badge: '6 a 18 meses',
    title: 'Maternal y Estimulación',
    desc: 'Rutinas de apego seguro, estimulación sensorial temprana, siestas cuidadas y seguimiento de alimentación paso a paso.',
    color: 'bg-orange-50 text-orange-700 border-orange-200',
    icon: Baby,
  },
  {
    badge: '1.5 a 3 años',
    title: 'Párvulos Exploradores',
    desc: 'Desarrollo del lenguaje, motricidad gruesa y fina, juegos musicales, arte libre y autonomía guiada con cariño.',
    color: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: Sun,
  },
  {
    badge: '3 a 5 años',
    title: 'Inicial 1 y 2',
    desc: 'Aprendizaje basado en proyectos, inglés lúdico, pensamiento lógico, habilidades socioemocionales y preparación escolar.',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: BookOpen,
  },
  {
    badge: 'Jornada extendida',
    title: 'After-School & Talleres',
    desc: 'Acompañamiento seguro por las tardes con almuerzo nutritivo, tareas guiadas, arte, cocina creativa y psicomotricidad.',
    color: 'bg-violet-50 text-violet-700 border-violet-200',
    icon: Users,
  },
];

const PILLARS = [
  {
    icon: QrCode,
    title: 'Control QR en Puerta',
    desc: 'Cada ingreso y retiro se valida con carnet QR firmado y foto de la persona autorizada, enviando alerta instantánea a mamá y papá.',
  },
  {
    icon: Camera,
    title: 'Bitácora Diaria en Vivo',
    desc: 'Recibe fotos, comidas, siestas y momentos felices del día de tu pequeño directamente en la app de familias.',
  },
  {
    icon: Heart,
    title: 'Bienestar y Salud',
    desc: 'Ficha médica unificada con alergias, pediatra y contactos de emergencia siempre visibles para nuestras educadoras.',
  },
  {
    icon: ShieldCheck,
    title: 'Equipo Especializado',
    desc: 'Educadoras parvularias apasionadas, grupos reducidos y protocolos estrictos de cuidado e higiene.',
  },
];

export default function PublicHomeV2() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7] text-slate-900">
      {/* Top Preview Banner */}
      <div className="bg-slate-900 text-white text-xs py-2 px-4 text-center">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Vista previa SoulDay Kids v2 — Entorno paralelo sin afectar producción actual
        </span>
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-[#fdfbf7]/90 backdrop-blur-md border-b border-[#ece5d9]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white font-extrabold flex items-center justify-center shadow-sm">
              S
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-slate-900 tracking-tight">SoulDay Kids</div>
              <div className="text-[11px] text-slate-500 font-medium">Centro de Desarrollo Infantil</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <a href="#programas" className="hover:text-slate-900 transition">Programas</a>
            <a href="#seguridad" className="hover:text-slate-900 transition">Seguridad</a>
            <a href="https://educations.souldaykids.com" className="hover:text-slate-900 transition">
              App Familias
            </a>
            <Link href="/admin" className="hover:text-orange-600 transition">
              Intranet v2
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl border border-[#e2d9ca] text-xs font-bold text-slate-700 hover:bg-white transition"
            >
              Administración
            </Link>
            <a
              href="https://souldaykids.com/form"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 text-white text-xs sm:text-sm font-bold hover:bg-orange-600 shadow-sm transition"
            >
              Inscripciones 2026
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 md:pt-20 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100/80 text-orange-800 text-xs font-bold border border-orange-200">
                <Sparkles className="w-3.5 h-3.5" />
                Matrículas Abiertas · Periodo 2026
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-900 leading-[1.08]">
                Un segundo hogar donde tu pequeño{' '}
                <span className="text-orange-500">crece seguro y feliz</span>.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Combinamos pedagogía con amor, cuidado personalizado y tecnología transparente para que sigas cada sonrisa, comida y avance de tu hijo en tiempo real.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="https://souldaykids.com/form"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 shadow-md transition"
                >
                  Iniciar Inscripción en Línea
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="https://educations.souldaykids.com"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white border border-[#e2d9ca] text-slate-800 font-bold text-sm hover:border-slate-300 transition"
                >
                  Ingresar a App de Padres
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Control QR de retiro seguro
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Bitácora diaria con fotos
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Grupos reducidos por edad
                </span>
              </div>
            </div>

            {/* Visual Summary Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-[#ece5d9] p-6 shadow-xl shadow-orange-950/5 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Un día en SoulDay Kids
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> En vivo
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    { time: '08:05', title: 'Ingreso verificado por QR', sub: 'Entregado por Mamá · Alerta enviada', tone: 'bg-emerald-50 border-emerald-100 text-emerald-800' },
                    { time: '10:00', title: 'Refrigerio saludable', sub: 'Fruta picada y avena — ¡Comió todo!', tone: 'bg-orange-50 border-orange-100 text-orange-800' },
                    { time: '11:15', title: 'Taller sensorial de pintura', sub: '3 nuevas fotos compartidas en bitácora', tone: 'bg-sky-50 border-sky-100 text-sky-800' },
                    { time: '13:00', title: 'Siesta tranquila', sub: 'Descanso supervisado · 1h 15min', tone: 'bg-violet-50 border-violet-100 text-violet-800' },
                  ].map((item) => (
                    <div
                      key={item.time}
                      className={`p-3.5 rounded-2xl border ${item.tone} flex items-start gap-3`}
                    >
                      <span className="text-xs font-extrabold tabular-nums pt-0.5">{item.time}</span>
                      <div>
                        <div className="text-sm font-bold">{item.title}</div>
                        <div className="text-xs opacity-80">{item.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Clock className="w-4 h-4 text-orange-500" />
                    Lun – Vie · 07:30 a 18:00
                  </span>
                  <span className="font-bold text-slate-800">Ecuador</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Programs */}
        <section id="programas" className="bg-white border-y border-[#ece5d9] py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
                Etapas de crecimiento
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900">
                Programas diseñados para cada edad
              </h2>
              <p className="text-slate-600 text-sm sm:text-base">
                Acompañamos cada hito del desarrollo respetando el ritmo, la curiosidad y las emociones de cada niño.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {PROGRAMS.map((p) => {
                const Icon = p.icon;
                return (
                  <div
                    key={p.title}
                    className="p-6 rounded-2xl bg-[#fdfbf7] border border-[#ece5d9] hover:border-orange-300 transition flex flex-col gap-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${p.color}`}>
                        {p.badge}
                      </span>
                      <Icon className="w-5 h-5 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900">{p.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed flex-1">{p.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Safety Pillars */}
        <section id="seguridad" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20 space-y-10">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-sky-600">
              Tranquilidad para mamá y papá
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900">
              Seguridad moderna en cada detalle
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl border border-[#ece5d9] p-6 space-y-3 shadow-sm"
                >
                  <div className="w-11 h-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                ¿Listo para conocer SoulDay Kids?
              </h2>
              <p className="text-slate-300 text-sm sm:text-base">
                Completa el formulario de inscripción en línea en menos de 5 minutos y nuestro equipo se pondrá en contacto contigo.
              </p>
            </div>
            <a
              href="https://souldaykids.com/form"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 transition shrink-0"
            >
              Llenar Ficha de Admisión
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#ece5d9] bg-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>© {new Date().getFullYear()} SoulDay Kids · Centro de Desarrollo Infantil</div>
          <div className="flex items-center gap-5 font-semibold">
            <a href="https://souldaykids.com/privacidad" className="hover:text-slate-900">Privacidad</a>
            <a href="https://educations.souldaykids.com" className="hover:text-slate-900">App Familias</a>
            <Link href="/admin" className="hover:text-slate-900">Intranet v2</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
