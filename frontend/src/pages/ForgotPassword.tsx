import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { authService } from '../services/authService';

const inputClass =
  'h-12 w-full rounded-xl border border-line bg-white px-4 text-[15px] text-ink placeholder:text-muted/70 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<{ email: string }>();

  const onSubmit = async ({ email }: { email: string }) => {
    setError('');
    try {
      await authService.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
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

        <h1 className="mt-8 text-[28px] font-bold leading-tight text-ink">Forgot password?</h1>
        <p className="mt-2 text-[15px] text-muted">
          Enter your email and we'll send you a reset link.
        </p>

        {sent ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-700">
            ✅ Check your inbox — a reset link has been sent if that email exists.
          </div>
        ) : (
          <>
            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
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
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-12 w-full rounded-xl bg-primary text-[15px] font-semibold text-white transition hover:bg-primary-dark disabled:opacity-60"
              >
                {isSubmitting ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          <Link to="/login" className="font-semibold text-primary hover:underline">Back to sign in</Link>
        </p>
      </div>
      <p className="mt-6 text-xs font-medium uppercase tracking-wide text-muted">TaskFlow / Shnoor LLC</p>
    </div>
  );
}
