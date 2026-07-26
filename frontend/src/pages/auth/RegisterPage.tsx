import { useState } from 'react';
import type { ReactNode } from 'react';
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
import { UserPlus, Mail, Lock, User, Phone, Building2 } from 'lucide-react';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().min(10, 'Phone must be at least 10 digits'),
    companyName: z.string().min(2, 'Company name is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

/* ── Reusable input icon wrapper ──────────────────────────────── */
function IconInput({
  icon: Icon,
  ...props
}: {
  icon: React.ElementType;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative">
      <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <Input
        {...(props as any)}
        className="h-11 border-orange-200 bg-white pl-10 text-gray-800 placeholder:text-gray-400 focus-visible:border-orange-400 focus-visible:ring-orange-200 rounded-xl"
      />
    </div>
  );
}

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        companyName: data.companyName,
        phone: data.phone,
      });
      toast({ title: 'Account Created!', description: 'Welcome to Adyapan Billing' });
      navigate('/admin/dashboard');
    } catch (error: unknown) {
      toast({
        title: 'Registration Failed',
        description: error instanceof Error ? error.message : 'Registration failed',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Get started with Adyapan Billing">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Field label="Full Name" error={errors.name?.message}>
          <IconInput
            icon={User}
            id="name"
            placeholder="John Doe"
            {...register('name')}
          />
        </Field>

        <Field label="Email" error={errors.email?.message}>
          <IconInput
            icon={Mail}
            id="email"
            type="email"
            placeholder="you@company.com"
            {...register('email')}
          />
        </Field>

        <Field label="Phone" error={errors.phone?.message}>
          <IconInput
            icon={Phone}
            id="phone"
            placeholder="+91 9876543210"
            {...register('phone')}
          />
        </Field>

        <Field label="Company Name" error={errors.companyName?.message}>
          <IconInput
            icon={Building2}
            id="companyName"
            placeholder="Your Company Pvt. Ltd."
            {...register('companyName')}
          />
        </Field>

        <Field label="Password" error={errors.password?.message}>
          <IconInput
            icon={Lock}
            id="password"
            type="password"
            placeholder="••••••••"
            {...register('password')}
          />
        </Field>

        <Field label="Confirm Password" error={errors.confirmPassword?.message}>
          <IconInput
            icon={Lock}
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            {...register('confirmPassword')}
          />
        </Field>

        {/* Submit */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Button
            type="submit"
            disabled={isLoading}
            className="relative h-11 w-full overflow-hidden rounded-xl border-0 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 font-semibold text-white shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:from-amber-400 hover:via-orange-400 hover:to-red-400 transition-all duration-300"
          >
            <span className="flex items-center justify-center gap-2">
              <UserPlus size={16} />
              {isLoading ? 'Creating Account…' : 'Create Account'}
            </span>
          </Button>
        </motion.div>
      </form>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-5 text-center text-sm text-gray-500"
      >
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-orange-600 hover:text-orange-700 hover:underline transition-colors"
        >
          Sign in
        </Link>
      </motion.p>
    </AuthLayout>
  );
}

function Field({
  children,
  error,
  label,
}: {
  children: ReactNode;
  error?: string;
  label: string;
}) {
  const id = label.toLowerCase().replace(/ /g, '');
  return (
    <div className="space-y-1.5">
      <Label
        className="text-sm font-medium text-gray-600"
        htmlFor={id}
      >
        {label}
      </Label>
      {children}
      {error && (
        <motion.p
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-xs text-red-500"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}

