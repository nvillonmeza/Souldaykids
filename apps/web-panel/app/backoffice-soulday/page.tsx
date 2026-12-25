"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Users, CreditCard, Calendar, ClipboardCheck, ArrowRight, Lock, HelpCircle } from "lucide-react";

export default function BackofficeSouldayPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    } else {
      setIsAuthorized(true);
    }
  }, [router]);

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <div className="text-center animate-pulse text-[#3D5A44]">
          <Lock size={48} className="mx-auto mb-4" />
          <p className="font-bold tracking-widest uppercase text-xs">Verificando Seguridad...</p>
        </div>
      </div>
    );
  }

  const features = [
    { 
      icon: <Users size={32} className="text-[#3D5A44]" />, 
      title: "Gestión de Alumnos", 
      desc: "Expedientes y progreso académico." 
    },
    { 
      icon: <CreditCard size={32} className="text-[#3D5A44]" />, 
      title: "Pagos y Facturación", 
      desc: "Control financiero institucional." 
    },
    { 
      icon: <ClipboardCheck size={32} className="text-[#3D5A44]" />, 
      title: "Asistencia Digital", 
      desc: "Control de ingresos y salidas." 
    },
    { 
      icon: <Calendar size={32} className="text-[#3D5A44]" />, 
      title: "Agenda Pedagógica", 
      desc: "Calendario de actividades diarias." 
    }
  ];

  return (
    <main className="min-h-screen bg-[#FAF9F6] text-[#1D3A2C] selection:bg-[#3D5A44]/10">
      {/* Background Orbs */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-[#3D5A44]/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-[400px] h-[400px] bg-[#3D5A44]/3 rounded-full blur-[100px] -z-10 pointer-events-none" />

      {/* Header */}
      <nav className="px-8 py-6 flex items-center justify-between max-w-7xl mx-auto">
        <div className="text-[#3D5A44] font-black text-2xl tracking-tighter">
          SoulDay <span className="font-light">Kids</span>
        </div>
        <button className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#3D5A44] transition-colors">
          <HelpCircle size={20} /> Ayuda
        </button>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-24 text-center">
        <h1 className="text-5xl md:text-7xl font-black leading-tight mb-8 tracking-tighter text-balance">
          Intranet SoulDay Kids:<br />
          <span className="text-[#3D5A44]/80">Gestión Integral Educativa</span>
        </h1>
        
        <div className="flex justify-center mb-16">
          <Link 
            href="/dashboard" 
            className="bg-white text-[#3D5A44] px-12 py-5 rounded-full font-black text-xl shadow-2xl shadow-[#3D5A44]/10 hover:scale-105 transition-transform border border-[#3D5A44]/5"
          >
            Iniciar Sesión
          </Link>
        </div>

        {/* Feature Grid with Glassmorphism */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
          {features.map((item, i) => (
            <div 
              key={i} 
              className="group relative p-8 rounded-[40px] bg-white/40 backdrop-blur-xl border border-white/60 shadow-xl shadow-black/[0.02] hover:shadow-2xl hover:shadow-[#3D5A44]/10 transition-all cursor-default overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#3D5A44]/5 rounded-bl-full -z-10 group-hover:scale-150 transition-transform duration-500" />
              
              <div className="bg-white w-20 h-20 rounded-3xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 transition-transform duration-300">
                {item.icon}
              </div>
              
              <h3 className="text-xl font-black mb-3 text-[#1D3A2C] leading-tight">
                {item.title}
              </h3>
              <p className="text-sm text-gray-500 font-medium leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Decoration */}
      <div className="fixed bottom-0 left-0 w-full h-[30vh] bg-gradient-to-t from-white/80 to-transparent -z-20 pointer-events-none" />
      
      {/* Decorative Symbols */}
      <div className="absolute top-1/4 left-10 text-[#3D5A44]/5 font-black text-9xl -rotate-12 select-none pointer-events-none">A</div>
      <div className="absolute bottom-1/4 right-20 text-[#3D5A44]/5 font-black text-8xl rotate-12 select-none pointer-events-none">B</div>
      <div className="absolute top-1/3 right-1/4 text-[#3D5A44]/5 font-black text-6xl rotate-45 select-none pointer-events-none text-outline">C</div>
    </main>
  );
}
