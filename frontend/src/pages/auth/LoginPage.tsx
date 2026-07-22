import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Shield, ArrowRight } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';

const portals = [
  { role: 'Employee', icon: User,   path: '/login/staff',  desc: 'Staff access'  },
  { role: 'Admin',    icon: Shield, path: '/admin/login',  desc: 'Admin portal'  },
];

export default function LoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <AuthLayout title="Welcome Back" subtitle="Choose your portal to sign in">

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const user = await login(data.email, data.password);
      if (ADMIN_ROLES.includes(user.role)) {
        // Admin ne staff login use kiya — block karo
        toast({
          title: 'Access Denied',
          description: 'Admin users must use the Admin Login page.',
          variant: 'destructive',
        });
        logout();
        return;
      }
      toast({ title: 'Welcome back!', description: 'Login successful' });
      navigate('/staff/dashboard');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Invalid credentials';
      toast({ title: 'Login Failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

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
