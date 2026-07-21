import type { ReactNode } from 'react';

type AuthLayoutProps = {
  children: ReactNode;
  title: string;
  subtitle: string;
};

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen overflow-hidden" style={{ background: '#F4620F' }}>

      {/* ── LEFT PANEL ─────────────────────────────────────────────── */}
      <div className="relative hidden lg:flex w-[44%] flex-shrink-0 flex-col items-center justify-center overflow-hidden px-12">
        {/* glow */}
        <div className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 30% 40%, rgba(255,200,80,0.18) 0%, transparent 70%)' }} />
        {/* dark swoosh */}
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #7A2000, transparent)' }} />

        <div className="relative z-10 flex flex-col items-center text-center">
          <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-white/80">Welcome to</p>
          <div className="mb-7 h-36 w-36 overflow-hidden rounded-full shadow-[0_20px_60px_rgba(0,0,0,0.30)] ring-4 ring-white/30">
            <img src="/adyapan-logo.png" alt="Adyapan Logo" className="h-full w-full object-cover" />
          </div>
          <h1 className="text-5xl font-black tracking-[0.22em] text-white drop-shadow-sm">ADYAPAN</h1>
          <p className="mt-4 max-w-xs text-sm font-medium leading-6 text-white/75">
            Hub for Smarter Connections,<br />Stronger Relationships, Better Results.
          </p>
        </div>
      </div>

      {/* ── WAVY DIVIDER ───────────────────────────────────────────── */}
      <div className="pointer-events-none relative hidden w-20 flex-shrink-0 self-stretch lg:block">
        <svg viewBox="0 0 80 900" preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <path d="M80,0 C50,120 20,180 50,300 C80,420 20,480 50,600 C80,720 30,800 80,900 L80,0 Z"
            fill="#FFF5EE" />
        </svg>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────────────────────── */}
      {/* exact cream bg from screenshot */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 lg:px-12"
        style={{ background: '#FFF5EE' }}>

        {/* Mobile logo */}
        <div className="mb-8 flex flex-col items-center gap-3 lg:hidden">
          <div className="h-16 w-16 overflow-hidden rounded-full shadow-lg">
            <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
          </div>
          <span className="text-2xl font-black tracking-widest text-[#F4620F]">ADYAPAN</span>
        </div>

        {/* White card */}
        <div className="w-full max-w-md rounded-3xl bg-white px-10 py-10
          shadow-[0_8px_48px_rgba(244,98,15,0.10)]">
          <header className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
            <p className="mt-2 text-sm text-gray-400">{subtitle}</p>
          </header>
          {children}
        </div>

        {/* Footer outside card */}
        <p className="mt-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} SR's Adyapan Edutech Pvt. Ltd. All rights reserved.
        </p>
      </div>
    </div>
  );
}
