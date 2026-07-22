import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { UserCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';

const loginSchema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
type LoginForm = z.infer<typeof loginSchema>;

export default function StaffLoginPage() {
  const { staffLogin } = useAuth();
  const navigate       = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      // Backend will reject admin credentials with 403
      await staffLogin(data.email, data.password);
      toast({ title: 'Welcome!', description: 'Logged in to your staff dashboard.' });
      navigate('/staff/dashboard');
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? 'Invalid credentials';
      toast({ title: 'Login Failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="border-0 shadow-2xl bg-white">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full overflow-hidden shadow-lg ring-2 ring-orange-200">
              <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
            </div>
            <h1 className="text-xl font-black tracking-wider text-gray-900 mb-2">ADYAPAN</h1>
            <CardTitle className="text-xl font-bold text-gray-800">Staff Login</CardTitle>
            <CardDescription className="text-gray-600">Sign in to your Adyapan Staff Dashboard</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700 font-medium">Staff Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="staff@example.com" 
                  className="h-11 border-orange-200 bg-orange-50/50 focus-visible:ring-orange-500 focus-visible:border-orange-500"
                  {...register('email')} 
                />
                {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-700 font-medium">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  className="h-11 border-orange-200 bg-orange-50/50 focus-visible:ring-orange-500 focus-visible:border-orange-500"
                  {...register('password')} 
                />
                {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
              </div>
              <Button 
                type="submit" 
                className="w-full h-11 text-white font-semibold shadow-md hover:opacity-90 transition mt-2" 
                style={{ background: 'linear-gradient(135deg, #FF9800 0%, #F4620F 100%)' }}
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign In as Staff'}
              </Button>
            </form>
            <div className="mt-5 space-y-2 text-center text-sm text-gray-600">
              <div>
                Are you an admin?{' '}
                <Link to="/admin/login" className="text-orange-600 hover:underline font-semibold">
                  Admin Login
                </Link>
              </div>
              <div>
                Don't have an account?{' '}
                <Link to="/staff/register" className="text-orange-600 hover:underline font-semibold">
                  Join as Staff
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
