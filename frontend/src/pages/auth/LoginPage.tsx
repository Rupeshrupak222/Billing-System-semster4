import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Shield, ArrowRight, Sparkles } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';

const portals = [
  {
    role: 'Employee',
    icon: User,
    path: '/staff/login',
    desc: 'Staff access · limited scope',
    gradient: 'from-pink-500 to-rose-600',
    glow: 'shadow-pink-200',
    bg: 'bg-pink-50',
    border: 'border-pink-200',
    hover: 'hover:bg-pink-100',
    text: 'text-pink-600',
  },
  {
    role: 'Admin',
    icon: Shield,
    path: '/admin/login',
    desc: 'Full control & configuration',
    gradient: 'from-amber-500 to-orange-600',
    glow: 'shadow-amber-200',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    hover: 'hover:bg-amber-100',
    text: 'text-amber-600',
  },
];

export default function LoginPage() {
  const navigate = useNavigate();

  return (
    <AuthLayout title="Welcome Back" subtitle="Choose your portal to sign in">
      {/* Portal Selection Cards */}
      <div className="flex flex-col gap-4">
        {portals.map((p, idx) => (
          <motion.button
            key={p.role}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + idx * 0.15, duration: 0.4 }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(p.path)}
            className={`group relative flex items-center gap-4 rounded-xl border ${p.border} ${p.bg} p-4 shadow-sm ${p.hover} transition-all duration-300 hover:shadow-md`}
          >
            {/* Icon container */}
            <div
              className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${p.gradient} shadow-md`}
            >
              <p.icon size={20} className="text-white" />
            </div>

            {/* Label */}
            <div className="flex-1 text-left">
              <p className="text-[15px] font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">
                {p.role}
              </p>
              <p className="text-xs text-gray-400">{p.desc}</p>
            </div>

            {/* Arrow */}
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 group-hover:border-gray-300 group-hover:bg-gray-50 transition-all">
              <ArrowRight
                size={14}
                className="text-gray-300 transition-colors group-hover:text-inherit"
                style={{ color: 'inherit' }}
              />
            </div>
          </motion.button>
        ))}
      </div>

      {/* ── Divider ── */}
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-xs text-gray-400">or sign in directly</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      {/* ── Email sign-in button ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
      >
        <button
          onClick={() => navigate('/staff/login')}
          className="group relative w-full overflow-hidden rounded-xl border border-gray-200 bg-white py-3 text-sm font-semibold text-gray-600 shadow-sm hover:bg-gray-50 hover:text-gray-800 hover:border-gray-300 active:scale-[0.99] transition-all duration-300"
        >
          <span className="flex items-center justify-center gap-2">
            <Sparkles size={14} />
            Sign in with Email
          </span>
        </button>
      </motion.div>

      {/* ── Warning ── */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="mt-6 text-center text-[13px] font-medium text-amber-600/80"
      >
        🔒 Do not share your login credentials.
      </motion.p>

      {/* ── Register link ── */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="mt-3 text-center text-sm text-gray-500"
      >
        Don't have an account?{' '}
        <a
          href="/register"
          className="font-semibold text-orange-600 hover:text-orange-700 hover:underline transition-colors"
        >
          Register
        </a>
      </motion.p>
    </AuthLayout>
  );
}

