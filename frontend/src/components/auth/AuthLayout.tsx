import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

type AuthLayoutProps = {
  children: ReactNode;
  title: string;
  subtitle: string;
  role?: 'admin' | 'staff';
};

/* ── Decorative floating blob ─────────────────────────────────── */
function Blob({
  className,
  size,
  color,
  animation,
}: {
  className?: string;
  size: number;
  color: string;
  animation: string;
}) {
  return (
    <div
      className={`absolute rounded-full opacity-40 ${animation} ${className ?? ''}`}
      style={{
        width: size,
        height: size,
        background: color,
      }}
    />
  );
}

export function AuthLayout({ children, title, subtitle, role }: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-orange-50 via-rose-50 to-amber-50">
      {/* ── Colorful floating blobs ───────────────────────────────── */}
      <Blob size={550} color="linear-gradient(135deg, #fbbf24, #f97316)" animation="animate-float-slow" className="-top-32 -left-32 opacity-30" />
      <Blob size={400} color="linear-gradient(135deg, #f472b6, #ec4899)" animation="animate-float-medium" className="top-1/3 -right-20 opacity-25" />
      <Blob size={350} color="linear-gradient(135deg, #60a5fa, #3b82f6)" animation="animate-float-fast" className="bottom-1/3 -left-16 opacity-20" />
      <Blob size={280} color="linear-gradient(135deg, #34d399, #10b981)" animation="animate-float-slow" className="bottom-0 right-1/4 opacity-25" />
      <Blob size={200} color="linear-gradient(135deg, #c084fc, #a855f7)" animation="animate-float-medium" className="top-1/4 left-1/3 opacity-20" />

      {/* ── MAIN LAYOUT ─────────────────────────────────────────── */}
      <div className="relative z-10 flex min-h-screen">
        {/* ══ LEFT PANEL — Branding ══════════════════════════════ */}
        <div className="hidden lg:flex w-[45%] flex-shrink-0 flex-col items-center justify-center px-12 relative overflow-hidden bg-white/40 backdrop-blur-sm">
          {/* Radial glow behind logo */}
          <div
            className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full opacity-30"
            style={{
              background: 'radial-gradient(circle, rgba(251,191,36,0.2), rgba(251,146,60,0.1), transparent 70%)',
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="flex flex-col items-center text-center relative"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="mb-6 rounded-full border border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 px-5 py-1.5 shadow-sm"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-orange-600">
                Welcome to
              </span>
            </motion.div>

            {/* Logo */}
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 150 }}
              className="mb-8 h-44 w-44 overflow-hidden rounded-full shadow-[0_8px_40px_rgba(251,146,60,0.2)] ring-4 ring-orange-100 hover:ring-orange-300 transition-all duration-500"
            >
              <img
                src="/adyapan-logo.png"
                alt="Adyapan Logo"
                className="h-full w-full object-cover"
              />
            </motion.div>

            {/* Brand name — bright colorful gradient */}
            <h1
              className="text-6xl font-black tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500"
            >
              ADYAPAN
            </h1>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="mt-6 max-w-xs text-sm font-medium leading-7 text-gray-500"
            >
              Hub for Smarter Connections,
              <br />
              Stronger Relationships, Better Results.
            </motion.p>

            {/* Feature pills */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="mt-10 flex flex-col gap-3 w-full max-w-xs"
            >
              {[
                { label: 'Smart Invoicing & GST Reports', icon: '📊', gradient: 'from-orange-50 to-amber-50', border: 'border-orange-200', text: 'text-orange-700' },
                { label: 'Customer & Product Management', icon: '👥', gradient: 'from-pink-50 to-rose-50', border: 'border-pink-200', text: 'text-pink-700' },
                { label: 'Multi-role Access Control', icon: '🔐', gradient: 'from-purple-50 to-violet-50', border: 'border-purple-200', text: 'text-purple-700' },
              ].map((f, i) => (
                <motion.div
                  key={f.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + i * 0.1, duration: 0.4 }}
                  className={`group flex items-center gap-3 rounded-xl border ${f.border} bg-gradient-to-r ${f.gradient} px-4 py-3 hover:shadow-md hover:shadow-${f.border.replace('border-', '')}/20 transition-all duration-300`}
                >
                  <span className="text-lg">{f.icon}</span>
                  <span className={`text-[13px] font-semibold ${f.text} group-hover:opacity-80 transition-opacity`}>
                    {f.label}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* ══ RIGHT PANEL — Auth Form ══════════════════════════════ */}
        <div className="relative flex flex-1 flex-col items-center justify-center px-6 py-10 lg:px-16">
          {/* Mobile branding */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-10 flex flex-col items-center gap-3 lg:hidden"
          >
            <div className="h-16 w-16 overflow-hidden rounded-full shadow-lg ring-2 ring-orange-200">
              <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
            </div>
            <span className="text-2xl font-black tracking-widest bg-gradient-to-r from-orange-500 to-pink-500 text-transparent bg-clip-text">
              ADYAPAN
            </span>
          </motion.div>

          {/* ── Glassmorphism Card ───────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="relative w-full max-w-md"
          >
            {/* Card shadow glow */}
            <div
              className="absolute -inset-1 rounded-3xl opacity-30 blur-xl"
              style={{
                background: 'linear-gradient(135deg, #fbbf24, #f472b6, #a855f7)',
              }}
            />

            {/* Card body */}
            <div className="relative rounded-2xl border border-orange-100 bg-white p-8 shadow-xl shadow-orange-100/50 hover:shadow-2xl hover:shadow-orange-200/40 transition-all duration-500">
              {/* Colorful top gradient line */}
              <div
                className="absolute top-0 left-8 right-8 h-[3px] rounded-full"
                style={{
                  background: 'linear-gradient(90deg, transparent, #f97316, #ec4899, #a855f7, transparent)',
                }}
              />

              {/* Role badge */}
              {role && (
                <div className="mb-5 flex justify-center">
                  <span
                    className={`inline-block rounded-full px-4 py-1 text-[11px] font-bold uppercase tracking-widest ${
                      role === 'admin'
                        ? 'bg-gradient-to-r from-amber-100 to-orange-100 text-orange-700 border border-orange-200'
                        : 'bg-gradient-to-r from-pink-100 to-rose-100 text-pink-700 border border-pink-200'
                    }`}
                  >
                    {role === 'admin' ? '👑 Admin Portal' : '👤 Staff Portal'}
                  </span>
                </div>
              )}

              {/* Header */}
              <header className="mb-7 text-center">
                <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
                <p className="mt-1.5 text-sm text-gray-500">{subtitle}</p>
              </header>

              {/* Children (form content) */}
              <div>{children}</div>
            </div>
          </motion.div>

          {/* Footer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="mt-8 text-center text-xs text-gray-400"
          >
            © {new Date().getFullYear()} SR's Adyapan Edutech Pvt. Ltd. All rights reserved.
          </motion.p>
        </div>
      </div>
    </div>
  );
}

