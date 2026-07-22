import type { ReactNode } from 'react';
import authBg from '@/assets/auth-bg.png';

type AuthLayoutProps = {
  children: ReactNode;
  title: string;
  subtitle: string;
};

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div
      className="relative flex min-h-screen overflow-hidden"
      style={{
        backgroundImage: `url(${authBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Very light overlay — just enough for text readability, preserves true image colors */}
      <div className="absolute inset-0 bg-black/25" />

      {/* ── LEFT PANEL ─────────────────────────────────────────────── */}
      <div className="relative z-10 hidden lg:flex w-[44%] flex-shrink-0 flex-col items-center justify-center px-12">
        <div className="flex flex-col items-center text-center">
          <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-white/80">Welcome to</p>

          {/* Logo */}
          <div className="mb-7 h-40 w-40 overflow-hidden rounded-full shadow-[0_20px_60px_rgba(0,0,0,0.50)] ring-4 ring-white/40">
            <img src="/adyapan-logo.png" alt="Adyapan Logo" className="h-full w-full object-cover" />
          </div>

          <h1 className="text-5xl font-black tracking-[0.22em] text-white drop-shadow-lg">ADYAPAN</h1>

          <p className="mt-5 max-w-xs text-sm font-medium leading-7 text-white/80">
            Hub for Smarter Connections,<br />Stronger Relationships, Better Results.
          </p>

          {/* Feature pills */}
          <div className="mt-8 flex flex-col gap-2 w-full max-w-xs">
            {[
              'Smart Invoicing & GST Reports',
              'Customer & Product Management',
              'Multi-role Access Control',
            ].map((f) => (
              <div key={f}
                className="flex items-center gap-2.5 rounded-xl bg-white/15 px-4 py-2.5 backdrop-blur-sm border border-white/20">
                <div className="h-2 w-2 rounded-full bg-orange-400 flex-shrink-0" />
                <span className="text-[13px] font-medium text-white">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-10 lg:px-12">

        {/* Mobile logo */}
        <div className="mb-8 flex flex-col items-center gap-3 lg:hidden">
          <div className="h-16 w-16 overflow-hidden rounded-full shadow-lg ring-2 ring-white/40">
            <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
          </div>
          <span className="text-2xl font-black tracking-widest text-white drop-shadow">ADYAPAN</span>
        </div>

        {/* Glass-morphism card */}
        <div className="w-full max-w-md rounded-3xl px-9 py-9
          bg-white/92 backdrop-blur-md
          shadow-[0_24px_80px_rgba(0,0,0,0.35)]
          border border-white/70">
          <header className="mb-7 text-center">
            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
            <p className="mt-1.5 text-sm text-gray-500">{subtitle}</p>
          </header>
          {children}
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-white/60">
          © {new Date().getFullYear()} SR's Adyapan Edutech Pvt. Ltd. All rights reserved.
        </p>
      </div>
    </div>
  );
}
