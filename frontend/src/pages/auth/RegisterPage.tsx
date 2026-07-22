import { useState } from 'react';
import type { ReactNode } from 'react';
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

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
  companyName: z.string().min(2, 'Company name is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

type RegisterForm = z.infer<typeof registerSchema>;

const inputCls = 'h-11 rounded-xl border-orange-200 bg-orange-50/50 focus-visible:ring-[#F4620F] focus-visible:border-[#F4620F]';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      await registerUser({ name: data.name, email: data.email, password: data.password, companyName: data.companyName, phone: data.phone });
      toast({ title: 'Account Created!', description: 'Welcome to Adyapan Billing' });
      navigate('/admin/dashboard');
    } catch (error: unknown) {
      toast({ title: 'Registration Failed', description: error instanceof Error ? error.message : 'Registration failed', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Get started with Adyapan Billing">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Field label="Full Name" error={errors.name?.message}>
          <Input className={inputCls} id="name" placeholder="John Doe" {...register('name')} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input className={inputCls} id="email" type="email" placeholder="you@company.com" {...register('email')} />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <Input className={inputCls} id="phone" placeholder="+91 9876543210" {...register('phone')} />
        </Field>
        <Field label="Company Name" error={errors.companyName?.message}>
          <Input className={inputCls} id="companyName" placeholder="Your Company Pvt. Ltd." {...register('companyName')} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <Input className={inputCls} id="password" type="password" placeholder="••••••••" {...register('password')} />
        </Field>
        <Field label="Confirm Password" error={errors.confirmPassword?.message}>
          <Input className={inputCls} id="confirmPassword" type="password" placeholder="••••••••" {...register('confirmPassword')} />
        </Field>

        <Button
          type="submit"
          disabled={isLoading}
          className="mt-2 h-11 w-full rounded-xl text-white font-semibold shadow-md shadow-orange-200 hover:opacity-90 transition"
          style={{ background: 'linear-gradient(135deg, #FF9800 0%, #F4620F 100%)' }}
        >
          {isLoading ? 'Creating Account…' : 'Create Account'}
        </Button>
      </form>

      <div className="mt-5 space-y-2 text-center text-sm text-gray-500">
        <p>
          Already have an account?{' '}
          <Link to="/admin/login" className="font-semibold text-[#F4620F] hover:underline">
            Admin Login
          </Link>
          {' or '}
          <Link to="/staff/login" className="font-semibold text-[#F4620F] hover:underline">
            Staff Login
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

function Field({ children, error, label }: { children: ReactNode; error?: string; label: string }) {
  const id = label.toLowerCase().replace(/ /g, '');
  return (
    <div className="space-y-1.5">
      <Label className="text-gray-700 font-medium" htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
