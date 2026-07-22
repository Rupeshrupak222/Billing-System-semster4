import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

const staffRegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
  inviteCode: z.string().min(6, 'Invite code is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { 
  message: 'Passwords do not match', 
  path: ['confirmPassword'] 
});

type StaffRegisterForm = z.infer<typeof staffRegisterSchema>;

export default function StaffRegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm<StaffRegisterForm>({ 
    resolver: zodResolver(staffRegisterSchema) 
  });

  const onSubmit = async (data: StaffRegisterForm) => {
    setIsLoading(true);
    try {
      // TODO: Implement staff registration API endpoint
      // This should verify the invite code and create a staff user under the company
      toast({ 
        title: 'Feature Coming Soon', 
        description: 'Staff registration will be available soon. Please contact your admin to create your account.',
        variant: 'default'
      });
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? 'Registration failed';
      toast({ 
        title: 'Registration Failed', 
        description: message, 
        variant: 'destructive' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-gradient-to-br from-slate-100 via-orange-50 to-slate-200">
      
      {/* ── LEFT PANEL - Logo & Branding ─────────────────────────────────────────────── */}
      <div className="relative z-10 hidden lg:flex w-[44%] flex-shrink-0 flex-col items-center justify-center px-12 bg-gradient-to-br from-slate-200 via-orange-100 to-slate-300">
        <div className="flex flex-col items-center text-center">
          <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-gray-600">Welcome to</p>

          {/* Logo */}
          <div className="mb-7 h-40 w-40 overflow-hidden rounded-full shadow-[0_20px_60px_rgba(0,0,0,0.20)] ring-4 ring-white/60">
            <img src="/adyapan-logo.png" alt="Adyapan Logo" className="h-full w-full object-cover" />
          </div>

          <h1 className="text-5xl font-black tracking-[0.22em] text-gray-800 drop-shadow-lg">ADYAPAN</h1>

          <p className="mt-5 max-w-xs text-sm font-medium leading-7 text-gray-600">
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
                className="flex items-center gap-2.5 rounded-xl bg-white/60 px-4 py-2.5 backdrop-blur-md border border-gray-200 hover:bg-white/80 hover:shadow-lg transition-all duration-200">
                <div className="h-2 w-2 rounded-full bg-orange-400 flex-shrink-0 shadow-lg" />
                <span className="text-[13px] font-medium text-gray-700">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL - Registration Form ────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-10 lg:px-12">

        {/* Mobile logo */}
        <div className="mb-8 flex flex-col items-center gap-3 lg:hidden">
          <div className="h-16 w-16 overflow-hidden rounded-full shadow-lg ring-2 ring-white/60">
            <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
          </div>
          <span className="text-2xl font-black tracking-widest text-gray-800 drop-shadow">ADYAPAN</span>
        </div>

        {/* Glass-morphism card */}
        <div className="w-full max-w-md rounded-3xl px-9 py-9
          bg-white/70 backdrop-blur-xl
          shadow-[0_24px_80px_rgba(0,0,0,0.15)]
          border border-white/40 hover:shadow-[0_24px_120px_rgba(0,0,0,0.2)] transition-all duration-300
          relative overflow-hidden">
          
          <header className="mb-6 text-center relative z-10">
            <h2 className="text-2xl font-bold text-gray-900">Join as Staff Member</h2>
            <p className="mt-1.5 text-sm text-gray-600">Register with your company invite code</p>
          </header>

          <Alert className="mb-4 border-orange-200 bg-orange-50/70 relative z-10">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-sm text-gray-700">
              You need an invite code from your company admin to register as staff.
            </AlertDescription>
          </Alert>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5 relative z-10">
            <div className="space-y-1.5">
              <Label htmlFor="inviteCode" className="text-gray-700 font-medium">Company Invite Code</Label>
              <Input 
                id="inviteCode" 
                placeholder="Enter invite code" 
                className="h-11 border-gray-200 bg-white/80 focus-visible:ring-orange-400 focus-visible:border-orange-400"
                {...register('inviteCode')} 
              />
              {errors.inviteCode && <p className="text-xs text-red-500">{errors.inviteCode.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-gray-700 font-medium">Full Name</Label>
              <Input 
                id="name" 
                placeholder="John Doe" 
                className="h-11 border-gray-200 bg-white/80 focus-visible:ring-orange-400 focus-visible:border-orange-400"
                {...register('name')} 
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="you@company.com" 
                className="h-11 border-gray-200 bg-white/80 focus-visible:ring-orange-400 focus-visible:border-orange-400"
                {...register('email')} 
              />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-gray-700 font-medium">Phone</Label>
              <Input 
                id="phone" 
                placeholder="+91 9876543210" 
                className="h-11 border-gray-200 bg-white/80 focus-visible:ring-orange-400 focus-visible:border-orange-400"
                {...register('phone')} 
              />
              {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-gray-700 font-medium">Password</Label>
              <PasswordInput 
                id="password" 
                placeholder="••••••••" 
                className="h-11 border-gray-200 bg-white/80 focus-visible:ring-orange-400 focus-visible:border-orange-400"
                {...register('password')} 
              />
              {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword" className="text-gray-700 font-medium">Confirm Password</Label>
              <PasswordInput 
                id="confirmPassword" 
                placeholder="••••••••" 
                className="h-11 border-gray-200 bg-white/80 focus-visible:ring-orange-400 focus-visible:border-orange-400"
                {...register('confirmPassword')} 
              />
              {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="mt-2 h-11 w-full text-white font-semibold shadow-md hover:opacity-90 transition rounded-xl"
              style={{ background: 'linear-gradient(135deg, #FF9800 0%, #F4620F 100%)' }}
            >
              {isLoading ? 'Joining…' : 'Join as Staff'}
            </Button>
          </form>

          <div className="mt-5 space-y-2 text-center text-sm text-gray-600 relative z-10">
            <p>
              Already have an account?{' '}
              <Link to="/staff/login" className="font-semibold text-orange-600 hover:underline">
                Staff Login
              </Link>
            </p>
            <p>
              Want to create a company?{' '}
              <Link to="/admin/register" className="font-semibold text-orange-600 hover:underline">
                Admin Registration
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} SR's Adyapan Edutech Pvt. Ltd. All rights reserved.
        </p>
      </div>
    </div>
  );
}
