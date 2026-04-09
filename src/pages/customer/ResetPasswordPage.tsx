import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';

const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [hasRecoverySession, setHasRecoverySession] = useState<boolean | null>(null);

  const { updatePassword, isLoading, authError, clearAuthError } = useAuthStore();

  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const passwordsMatch = password === confirmPassword;

  const score = [hasMinLength, hasUppercase, hasNumber, hasSpecial].filter(Boolean).length;
  const strength = score <= 1 ? 'Weak' : score <= 3 ? 'Good' : 'Strong';
  const strengthBarClass = score <= 1 ? 'bg-red-500' : score <= 3 ? 'bg-amber-500' : 'bg-emerald-500';

  const canSubmit = useMemo(
    () => hasMinLength && passwordsMatch,
    [hasMinLength, passwordsMatch]
  );

  useEffect(() => {
    const checkRecoverySession = async () => {
      clearAuthError();

      const {
        data: { session },
      } = await supabase.auth.getSession();

      setHasRecoverySession(!!session);
    };

    void checkRecoverySession();
  }, [clearAuthError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);

    if (!canSubmit) {
      return;
    }

    const result = await updatePassword(password);

    if (result.error) {
      return;
    }

    setHasRecoverySession(false);
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 px-4 pb-10">
      <div className="max-w-md mx-auto bg-white border border-slate-200 shadow-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-sky-50 to-teal-50">
          <p className="text-xs uppercase tracking-widest text-primary-600 font-semibold mb-1">Password Recovery</p>
          <h1 className="font-display text-2xl font-bold text-slate-900">Set a new password</h1>
          <p className="text-xs text-slate-500 mt-1">Use a strong password that you have not used before.</p>
        </div>

        <div className="p-5">
          {hasRecoverySession === false && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-700 px-3 py-2 text-sm inline-flex items-start gap-2">
              <AlertCircle size={16} className="mt-0.5" />
              Your recovery session is missing or expired. Please request a new reset email.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-sm font-medium text-slate-700">New Password</label>
              <div className="relative mt-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full rounded-xl border px-3 py-2.5 pr-11 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary-500 ${
                    attemptedSubmit && !hasMinLength ? 'border-red-300 bg-red-50/40' : 'border-slate-200'
                  }`}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {password.length > 0 && (
                <div className="mt-2 space-y-1.5">
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${strengthBarClass}`} style={{ width: `${Math.max(20, (score / 4) * 100)}%` }} />
                  </div>
                  <p className="text-xs text-slate-500">Strength: <span className="font-semibold text-slate-700">{strength}</span></p>
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">Confirm New Password</label>
              <div className="relative mt-1">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full rounded-xl border px-3 py-2.5 pr-11 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary-500 ${
                    attemptedSubmit && !passwordsMatch ? 'border-red-300 bg-red-50/40' : 'border-slate-200'
                  }`}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg text-slate-500 hover:bg-slate-100 flex items-center justify-center"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {confirmPassword.length > 0 && (
                <p className={`mt-1 text-xs inline-flex items-center gap-1 ${passwordsMatch ? 'text-emerald-600' : 'text-red-600'}`}>
                  {passwordsMatch ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                  {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                </p>
              )}
            </div>

            {authError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 inline-flex items-center gap-2">
                <AlertCircle size={15} />
                {authError}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              loading={isLoading}
              disabled={!canSubmit || hasRecoverySession === false}
              leftIcon={<KeyRound size={16} />}
            >
              Update Password
            </Button>
          </form>

          <div className="mt-4 text-sm text-slate-500 text-center">
            <Link to="/" className="font-semibold text-primary-600 hover:text-primary-700">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
