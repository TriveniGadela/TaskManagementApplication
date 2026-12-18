import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { RegisterPayload } from '../types/auth';

const inputClass =
  'h-12 w-full rounded-xl border border-line bg-white px-4 text-[15px] text-ink placeholder:text-muted/70 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { isSubmitting } } = useForm<RegisterPayload>();

  const onSubmit = async (data: RegisterPayload) => {
    setError('');
    try {
      await registerUser(data);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-[480px] rounded-[20px] border border-line bg-white p-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-primary">
            <Check className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-xl font-semibold text-ink">TaskFlow</span>
        </div>

        <h1 className="mt-8 text-[32px] font-bold leading-tight text-ink">Create your account</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Register to collaborate on tasks, track deadlines, and view analytics.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          <div>
            <label htmlFor="fullName" className="mb-2 block text-sm font-semibold text-ink">Full Name</label>
            <input
              id="fullName"
              type="text"
              placeholder="e.g. Morgan Lee"
              className={inputClass}
              {...register('fullName', { required: true })}
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-ink">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@company.com"
              className={inputClass}
              {...register('email', { required: true })}
            />
          </div>

          <div>
            <label htmlFor="company" className="mb-2 block text-sm font-semibold text-ink">Company</label>
            <input
              id="company"
              type="text"
              placeholder="Shnoor LLC"
              className={inputClass}
              {...register('company')}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-ink">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                className={`${inputClass} pr-12`}
                {...register('password', { required: true, minLength: 8 })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-4 flex items-center text-muted hover:text-ink"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-2 text-[13px] text-muted">Use at least 8 characters.</p>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-12 w-full rounded-xl bg-primary text-[15px] font-semibold text-white transition hover:bg-primary-dark disabled:opacity-60"
            >
              {isSubmitting ? 'Creating account…' : 'Create Account'}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
        </p>
      </div>

      <p className="mt-6 text-xs font-medium uppercase tracking-wide text-muted">TaskFlow / Shnoor LLC</p>
    </div>
  );
}
