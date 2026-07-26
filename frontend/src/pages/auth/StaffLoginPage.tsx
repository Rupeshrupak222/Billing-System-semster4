import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { toast } from '@/hooks/use-toast';
import { UserCheck, Mail, Lock } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
type LoginForm = z.infer<typeof loginSchema>;

export default function StaffLoginPage() {
  const { staffLogin } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      await staffLogin(data.email, data.password);
      toast({ title: 'Welcome!', description: 'Logged in to your staff dashboard.' });
      navigate('/staff/dashboard');
    } catch (error: any) {
      const message =
        error?.response?.data?.message ?? error?.message ?? 'Invalid credentials';
      toast({ title: 'Login Failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Staff Sign In"
      subtitle="Sign in to your Adyapan staff dashboard"
      role="staff"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-gray-600">
            Staff Email
          </Label>
          <div className="relative">
            <Mail
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <Input
              id="email"
              type="email"
              placeholder="staff@example.com"
              {...register('email')}
              className="h-11 border-pink-200 bg-white pl-10 text-gray-800 placeholder:text-gray-400 focus-visible:border-pink-400 focus-visible:ring-pink-200 rounded-xl"
            />
          </div>
          {errors.email && (
            <motion.p
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs text-red-400"
            >
              {errors.email.message}
            </motion.p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-medium text-gray-600">
            Password
          </Label>
          <div className="relative">
            <Lock
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              {...register('password')}
              className="h-11 border-pink-200 bg-white pl-10 text-gray-800 placeholder:text-gray-400 focus-visible:border-pink-400 focus-visible:ring-pink-200 rounded-xl"
            />
          </div>
          {errors.password && (
            <motion.p
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs text-red-400"
            >
              {errors.password.message}
            </motion.p>
          )}
        </div>

        {/* Submit */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Button
            type="submit"
            disabled={isLoading}
            className="relative h-11 w-full overflow-hidden rounded-xl border-0 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 font-semibold text-white shadow-lg shadow-pink-500/25 hover:shadow-pink-500/40 hover:from-pink-400 hover:via-rose-400 hover:to-purple-500 transition-all duration-300"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              <UserCheck size={16} />
              {isLoading ? 'Signing in...' : 'Sign In as Staff'}
            </span>
          </Button>
        </motion.div>
      </form>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-6 text-center text-sm text-gray-500"
      >
        Are you an admin?{' '}
        <Link
          to="/admin/login"
          className="text-pink-600 hover:text-pink-700 font-medium hover:underline transition-colors"
        >
          Admin Login
        </Link>
      </motion.div>
    </AuthLayout>
  );
}

