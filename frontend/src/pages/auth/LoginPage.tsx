import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Shield, ArrowRight } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';

const portals = [
  { role: 'Employee', icon: User,   path: '/login/staff',  desc: 'Staff access'  },
  { role: 'Admin',    icon: Shield, path: '/admin/login',  desc: 'Admin portal'  },
];

export default function LoginPage() {
  const navigate = useNavigate();

  return (
    <AuthLayout title="Welcome Back" subtitle="Choose your portal to sign in">

      {/* ── Portal cards ── */}
      <div className="flex flex-col gap-3">
        {portals.map((p, i) => (
          <motion.button
            key={p.role}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            onClick={() => navigate(p.path)}
            className="group flex items-center gap-4 rounded-2xl border border-orange-100 px-4 py-4 text-left transition-all duration-200 hover:border-[#F4620F]/40 hover:shadow-md active:scale-[0.99]"
            style={{ background: '#FFF5EE' }}
          >
            {/* Icon box */}
            <div
              className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl text-white"
              style={{ background: '#F4620F' }}
            >
              <p.icon size={20} strokeWidth={1.8} />
            </div>

            {/* Label */}
            <div className="flex-1 text-left">
              <p className="text-[15px] font-semibold text-gray-800">{p.role}</p>
              <p className="text-xs text-gray-400">{p.desc}</p>
            </div>

            {/* Arrow */}
            <ArrowRight size={16} className="text-orange-300 transition-colors group-hover:text-[#F4620F]" />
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
      <button
        onClick={() => navigate('/login/staff')}
        className="w-full rounded-2xl border border-[#F4620F]/40 bg-white py-3 text-sm font-semibold text-[#F4620F] transition hover:bg-orange-50 active:scale-[0.99]"
      >
        Sign in with Email
      </button>

      {/* ── Warning ── */}
      <p className="mt-5 text-center text-[13px] font-semibold text-[#F4620F]">
        🔒 Do not share your login credentials.
      </p>

      {/* ── Register link ── */}
      <p className="mt-3 text-center text-sm text-gray-400">
        Don't have an account?{' '}
        <a href="/register" className="font-semibold text-[#F4620F] hover:underline">
          Register
        </a>
      </p>
    </AuthLayout>
  );
}
