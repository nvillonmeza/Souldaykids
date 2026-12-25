import Link from "next/link";
import Image from "next/image";
import { CheckCircle, Users, CreditCard, ClipboardCheck, ArrowRight, ShieldCheck } from "lucide-react";

const features = [
  {
    icon: <Users className="text-[#3D5A44]" />, 
    title: "Gestión Académica",
    desc: "Control total de alumnos, expedientes médicos y progreso educativo diario.",
  },
  {
    icon: <CreditCard className="text-[#3D5A44]" />, 
    title: "Finanzas y Pensiones",
    desc: "Plataforma segura para facturación electrónica y gestión de cobranzas integrada.",
  },
  {
    icon: <ShieldCheck className="text-[#3D5A44]" />, 
    title: "Seguridad y Acceso",
    desc: "Control biométrico y notificaciones de asistencia para la tranquilidad de los padres.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FAF9F6] text-[#1D3A2C]">
      <section className="relative overflow-hidden pt-16 pb-24">
        {/* Decorative Background */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-[#3D5A44]/5 rounded-bl-[120px] -z-10" />
        
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex justify-between items-center mb-16">
            <Image 
              src="/backoffice-soulday/logo.png" 
              alt="SoulDay Kids Logo" 
              width={180} 
              height={70} 
              className="object-contain"
            />
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#3D5A44]/20 bg-[#3D5A44]/5 px-4 py-1.5 text-xs font-bold text-[#3D5A44] uppercase tracking-wider">
            Portal de Administración SoulDay Kids
          </div>
          
          <h1 className="mt-8 max-w-4xl text-5xl font-black leading-tight md:text-7xl">
            La Intranet que impulsa el <span className="text-[#3D5A44]">futuro</span> de su institución.
          </h1>
          
          <p className="mt-6 max-w-2xl text-lg text-gray-600 md:text-xl leading-relaxed">
            Bienvenido al centro de operaciones de SoulDay. Gestione admisiones, 
            finanzas y comunicación escolar en una sola experiencia fluida y segura.
          </p>
          
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/login"
              className="flex items-center gap-2 rounded-2xl bg-[#3D5A44] px-10 py-5 text-lg font-black text-white transition transform hover:scale-105 shadow-xl shadow-[#3D5A44]/20"
            >
              Iniciar Sesión en Intranet <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-28">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <article
              key={f.title}
              className="group rounded-[32px] border border-[#3D5A44]/10 bg-white p-8 transition-all hover:shadow-2xl hover:shadow-[#3D5A44]/10"
            >
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3D5A44]/5 transition-transform group-hover:scale-110">
                {f.icon}
              </div>
              <h2 className="text-xl font-black text-[#1D3A2C]">{f.title}</h2>
              <p className="mt-4 text-gray-600 leading-relaxed">{f.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-[#3D5A44]/10 py-12 text-center text-gray-400 text-sm">
        <p>© 2026 SoulDay Kids - Sistema de Gestión Interna</p>
      </footer>
    </main>
  );
}
