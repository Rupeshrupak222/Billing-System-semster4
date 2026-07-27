import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { SessionConfirmationModal } from '@/components/ui/session-confirmation-modal';
import { motion } from 'framer-motion';
import { Mail, Lock, Shield, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  email:    z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const { adminLogin, forceLogoutMessage, clearForceLogoutMessage } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [pendingCredentials, setPendingCredentials] = useState<LoginForm | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  // Show force logout toast if coming from another device kick
  if (forceLogoutMessage) {
    toast({ title: 'Session Ended', description: forceLogoutMessage, variant: 'destructive' });
    clearForceLogoutMessage();
  }

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const result = await adminLogin(data.email, data.password);
      if ('requireSessionConfirmation' in result && result.requireSessionConfirmation) {
        // Show session confirmation popup
        setPendingCredentials(data);
        setShowSessionModal(true);
      } else {
        toast({ title: 'Welcome Admin!', description: 'Login successful' });
        navigate('/admin/dashboard');
      }
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? 'Invalid credentials';
      toast({ title: 'Login Failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForceLogin = async () => {
    if (!pendingCredentials) return;
    setIsLoading(true);
    try {
      const result = await adminLogin(pendingCredentials.email, pendingCredentials.password, true);
      setShowSessionModal(false);
      setPendingCredentials(null);
      if (!('requireSessionConfirmation' in result)) {
        toast({ title: 'Welcome Admin!', description: 'Login successful. Previous session ended.' });
        navigate('/admin/dashboard');
      }
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? 'Login failed';
      toast({ title: 'Login Failed', description: message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelSession = () => {
    setShowSessionModal(false);
    setPendingCredentials(null);
  };

  return (
    <div className="relative flex flex-col min-h-screen overflow-hidden bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            {/* Logo Section */}
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 overflow-hidden rounded-full shadow-lg ring-2 ring-orange-200">
                <img
                  src="/adyapan-logo.png"
                  alt="Adyapan"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black text-gray-900 tracking-tight">ADYAPAN</span>
                <span className="text-lg text-gray-400 font-black">•</span>
                <span className="text-lg font-black text-gray-900 tracking-tight">Billing System</span>
              </div>
            </div>

            {/* Right Side Links */}
            <div className="flex items-center gap-6">
              <Link 
                to="/staff/login"
                className="text-gray-600 hover:text-orange-600 font-medium transition text-sm"
              >
                Staff Login
              </Link>
              <Link 
                to="/admin/register"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 text-white font-medium text-sm hover:shadow-lg transition"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex flex-1 pt-14">
        {/* Left Panel - Design Image */}
        <div 
          className="hidden lg:flex w-1/2 flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-orange-50 to-orange-100"
          style={{
            backgroundImage: 'url(/login-design.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-20" />
        </div>

        {/* Right Panel - Login Form */}
        <div className="w-full lg:w-1/2 flex flex-col items-center justify-center px-8 py-10 lg:px-16 relative z-10 bg-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-md"
          >
            {/* Icon */}
            <motion.div
              animate={{ 
                y: [0, -8, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="mb-6 flex justify-center"
            >
              <div className="h-16 w-16 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg">
                <Shield size={32} className="text-white" />
              </div>
            </motion.div>

            {/* Title */}
            <div className="mb-8 text-center">
              <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
              <p className="text-sm text-gray-600 mt-2">Sign in to your <span className="font-bold text-orange-600">ADYAPAN</span> account</p>
            </div>

            {/* Form Card with Glass Effect */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-5"
            >
              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Email Input */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-800">
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-3 top-3.5 text-gray-400"
                    />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      className="pl-10 h-11 bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-500 rounded-lg focus-visible:border-orange-500 focus-visible:ring-2 focus-visible:ring-orange-200 font-medium transition-all"
                      {...register('email')}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-600 font-medium">{errors.email.message}</p>
                  )}
                </div>

                {/* Password Input */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-800">
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      size={18}
                      className="absolute left-3 top-3.5 text-gray-400 z-10 pointer-events-none"
                    />
                    <PasswordInput
                      id="password"
                      placeholder="Enter your password"
                      className="pl-10 h-11 bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-500 rounded-lg focus-visible:border-orange-500 focus-visible:ring-2 focus-visible:ring-orange-200 font-medium transition-all"
                      {...register('password')}
                    />
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-red-600 font-medium">{errors.password.message}</p>
                  )}
                </div>

                {/* Remember Me and Forgot Password */}
                <div className="flex items-center justify-between">
                  <label htmlFor="remember" className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      id="remember"
                      className="h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500 cursor-pointer"
                    />
                    <span className="text-sm text-gray-700">Remember me</span>
                  </label>
                  <Link to="#" className="text-sm text-orange-600 hover:text-orange-700 font-medium transition">
                    Forgot Password?
                  </Link>
                </div>

                {/* Submit Button */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-11 font-bold text-white shadow-lg hover:shadow-xl disabled:opacity-50 transition-all rounded-lg flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #FF9800 0%, #F4620F 100%)' }}
                  >
                    {isLoading ? 'Signing in...' : 'Sign In'}
                    {!isLoading && <ArrowRight size={18} />}
                  </Button>
                </motion.div>
              </form>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-3 bg-white text-gray-500">or continue with</span>
                </div>
              </div>

              {/* Social Login */}
              <div className="space-y-2">
                <button type="button" className="w-full h-10 border border-gray-300 rounded-lg bg-white text-gray-700 font-medium hover:bg-gray-50 transition flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </button>
                <button type="button" className="w-full h-10 border border-gray-300 rounded-lg bg-white text-gray-700 font-medium hover:bg-gray-50 transition flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8.905-.08 1.77-.67 2.95-.76 1.93-.14 3.4.87 3.84 2.65.4 2.26-.67 5.02-2.87 6.52z"/>
                  </svg>
                  Apple
                </button>
              </div>

              {/* Signup Link */}
              <p className="text-center text-sm text-gray-600">
                Don't have an account?{' '}
                <Link to="/admin/register" className="text-orange-600 hover:text-orange-700 font-bold">
                  Sign up now
                </Link>
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Session Confirmation Modal */}
      <SessionConfirmationModal
        isOpen={showSessionModal}
        onCancel={handleCancelSession}
        onConfirm={handleForceLogin}
        isLoading={isLoading}
      />
    </div>
  );
}
