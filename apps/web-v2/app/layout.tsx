import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SoulDay Kids — Centro de Desarrollo Infantil',
  description:
    'Cuidado infantil con amor, seguridad QR en puerta, bitácora diaria en tiempo real y educación inicial de excelencia.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={jakarta.className}>
      <body className="min-h-screen bg-[#fdfbf7] text-slate-900">{children}</body>
    </html>
  );
}
