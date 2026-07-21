import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { toast } from '@/hooks/use-toast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
type LoginForm = z.infer<typeof loginSchema>;
const ADMIN_ROLES = ['OWNER', 'ADMIN'];

const inputCls = 'h-11 rounded-xl border-orange-200 bg-orange-50/50 focus-visible:ring-[#F4620F] focus-visible:border-[#F4620F]';

export default function StaffLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const user = await login(data.email, data.password);
      toast({ title: 'Welcome back!', description: 'Login successful' });
      navigate(ADMIN_ROLES.includes(user.role) ? '/admin/dashboard' : '/staff/dashboard');
    } catch (error: unknown) {
      toast({ title: 'Login Failed', description: error instanceof Error ? error.message : 'Invalid credentials', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Employee Sign In" subtitle="Access your Adyapan workspace">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-gray-700 font-medium" htmlFor="email">Email address</Label>
          <Input className={inputCls} id="email" type="email" placeholder="you@company.com" {...register('email')} />
          {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label className="text-gray-700 font-medium" htmlFor="password">Password</Label>
          <Input className={inputCls} id="password" type="password" placeholder="••••••••" {...register('password')} />
          {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="mt-1 h-11 w-full rounded-xl text-white font-semibold shadow-md shadow-orange-200 hover:opacity-90 transition"
          style={{ background: 'linear-gradient(135deg, #FF9800 0%, #F4620F 100%)' }}
        >
          {isLoading ? 'Signing in…' : 'Sign In'}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-red-500 font-medium">
        🔒 Do not share your login credentials.
      </p>

      <div className="mt-4 flex flex-col items-center gap-1.5">
        <Link to="/admin/login" className="text-xs text-gray-500 hover:text-[#F4620F] transition">
          Admin? Use the Admin Portal →
        </Link>
        <Link to="/register" className="text-xs text-gray-500 hover:text-[#F4620F] transition">
          Don't have an account? Register
        </Link>
        <Link to="/login" className="text-xs text-gray-400 hover:text-gray-600 transition">
          ← Back to portal selection
        </Link>
      </div>
    </AuthLayout>
  );
}
