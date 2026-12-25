'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Baby,
  QrCode,
  UserPlus,
  LayoutGrid,
  Utensils,
  Heart,
  Shield,
  Mail,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Hoy en SoulDay', href: '/admin', icon: Home, exact: true },
  { label: 'Alumnos y Familias', href: '/admin/students', icon: Baby },
  { label: 'Matriculación', href: '/admin/enrollment', icon: UserPlus },
  { label: 'Salas y Grupos', href: '/admin/courses', icon: LayoutGrid },
  { label: 'Control QR (Puerta)', href: '/admin/qr', icon: QrCode },
  { label: 'Bitácora Diaria', href: '/admin/daily-logs', icon: Utensils },
  { label: 'Salud y Alergias', href: '/admin/medical', icon: Heart },
  { label: 'Equipo y Accesos', href: '/admin/users', icon: Shield },
  { label: 'Correos @souldaykids', href: '/admin/mail', icon: Mail },
];

export default function AdminLayoutV2({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const isLoginPage = pathname?.endsWith('/admin/login');

  useEffect(() => {
    if (isLoginPage) return;
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/admin/login');
      return;
    }
    try {
      const stored = localStorage.getItem('user');
      if (stored) setUser(JSON.parse(stored));
    } catch {
      // ignore
    }
  }, [isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.replace('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between px-4 h-14 bg-white border-b border-[#ece5d9]">
        <Link href="/admin" className="font-extrabold text-slate-900 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-orange-500 text-white text-sm flex items-center justify-center">
            S
          </span>
          SoulDay Admin v2
        </Link>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          menuOpen ? 'block' : 'hidden'
        } lg:flex lg:flex-col w-full lg:w-64 bg-white border-r border-[#ece5d9] p-4 shrink-0 justify-between`}
      >
        <div className="space-y-6">
          <Link href="/admin" className="hidden lg:flex items-center gap-2.5 px-2 pt-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white font-extrabold flex items-center justify-center">
              S
            </div>
            <div>
              <div className="font-extrabold text-slate-900 text-sm">SoulDay Kids</div>
              <div className="text-[11px] font-semibold text-orange-600 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Intranet v2 (Limpia)
              </div>
            </div>
          </Link>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition ${
                    active
                      ? 'bg-orange-50 text-orange-700 border border-orange-200'
                      : 'text-slate-600 hover:bg-[#fdfbf7] hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-orange-600' : 'text-slate-400'}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 mt-6 border-t border-slate-100 space-y-2">
          {user && (
            <div className="px-2">
              <div className="text-xs font-bold text-slate-800 truncate">
                {user.fullName || user.email}
              </div>
              <div className="text-[11px] text-slate-400 truncate">{user.role || 'ADMIN'}</div>
            </div>
          )}
          <div className="flex gap-2">
            <Link
              href="/"
              className="flex-1 text-center py-2 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Web v2
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="w-3.5 h-3.5" /> Salir
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</main>
    </div>
  );
}
