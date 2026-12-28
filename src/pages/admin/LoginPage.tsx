import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';
import { clsx } from 'clsx';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';
import { usePlatformBranding } from '../../hooks/usePlatformBranding';
import PlatformLogo from '../../components/shared/PlatformLogo';
import type { LoginRequest } from '../../types';
import Input from '../../components/shared/forms/Input';
import Button from '../../components/shared/Button';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const { appName, branding } = usePlatformBranding();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>();

  const onSubmit = async (data: LoginRequest) => {
    setLoading(true);
    try {
      const user = await authService.login(data);
      setUser(user);
      toast.success(`Welcome, ${user.name}`);
      navigate(user.isPlatformSuperAdmin ? '/platform/dashboard' : '/admin/dashboard');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <Helmet>
        <title>{`${appName} — Sign In`}</title>
        {branding.faviconUrl && <link rel="icon" href={branding.faviconUrl} />}
      </Helmet>
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md border border-gray-100">
        {/* Header */}
        <div className="mb-8 text-center">
          <PlatformLogo
            name={appName}
            logoUrl={branding.logoUrl}
            imageClassName="mx-auto h-16 w-16 rounded-2xl object-contain bg-gray-50 border border-gray-100 p-1.5 mb-4 shadow-sm"
            fallbackClassName="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-blue-600 text-white mb-4 shadow-lg shadow-blue-200 text-2xl font-bold italic"
          />
          <h1 className="text-2xl font-bold text-gray-900">{appName}</h1>
          <p className="text-sm text-gray-500 mt-1 uppercase tracking-wider font-semibold">
            {branding.tagline || 'Admin Portal'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input
            label="Email Address"
            type="email"
            placeholder="admin@school.edu"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' },
            })}
          />

          <div className="w-full space-y-1">
            <label className="text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className={clsx(
                  "flex h-10 w-full rounded-md border border-gray-300 bg-white pl-3 pr-10 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                  errors.password && "border-red-500 focus:ring-red-500"
                )}
                {...register('password', { required: 'Password is required' })}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 focus:outline-none"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>

          <Button
            type="submit"
            isLoading={loading}
            className="w-full h-11 text-base shadow-lg shadow-blue-100"
          >
            Sign In to Dashboard
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-400">
            Forgot password? Contact your IT administrator.
          </p>
        </div>
      </div>
    </div>
  );
}
