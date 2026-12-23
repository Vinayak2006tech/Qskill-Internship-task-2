import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage({ defaultMode = 'login' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : defaultMode;
  const [mode, setMode] = useState(initialMode);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, register, isAuthenticated, sessionMessage, clearSessionMessage } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'register' || paramMode === 'login') {
      setMode(paramMode);
    }
  }, [searchParams]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    clearSessionMessage();
    setSearchParams({ mode: nextMode });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    clearSessionMessage();

    if (mode === 'register' && name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({ name: name.trim(), email: email.trim(), password });
        showToast('Account created! Welcome to EventSphere.', 'success');
      } else {
        await login({ email: email.trim(), password });
        showToast('Signed in successfully.', 'success');
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const isRegister = mode === 'register';

  return (
    <main className="relative flex-1 flex items-center justify-center px-4 sm:px-margin py-space-xl overflow-hidden">
      {/* Floating 3D Abstract Shapes */}
      <div className="pointer-events-none absolute top-16 left-[12%] w-24 h-24 rounded-xl bg-gradient-to-br from-primary-fixed/80 to-secondary-fixed/60 border border-outline-variant/50 backdrop-blur-md shadow-xl shadow-primary-container/10 animate-float-slow hidden lg:block" />
      <div className="pointer-events-none absolute bottom-20 right-[14%] w-32 h-32 rounded-full bg-gradient-to-tr from-secondary-fixed/70 to-primary-fixed/60 border border-outline-variant/50 backdrop-blur-md shadow-xl shadow-secondary/10 animate-float-reverse hidden lg:block" />
      <div className="pointer-events-none absolute top-1/3 right-[18%] w-14 h-14 rounded-lg rotate-12 bg-surface-container-lowest/70 border border-outline-variant/50 backdrop-blur-sm shadow-lg animate-float-slow hidden lg:block" />

      {/* Centered Glassmorphism Authentication Card */}
      <section className="relative z-10 w-full max-w-md rounded-xl bg-surface-container-lowest/80 backdrop-blur-xl border border-outline-variant/50 shadow-2xl shadow-primary-container/10 p-space-lg sm:p-space-xl">
        <div className="text-center mb-space-lg">
          <h1 className="font-headline-md text-headline-md text-on-surface mb-space-xs">
            {isRegister ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {isRegister
              ? 'Join EventSphere to host, manage, and discover experiences.'
              : 'Sign in to manage your events and registrations.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div
          className="grid grid-cols-2 gap-space-xs p-space-xs rounded-lg bg-surface-container-low border border-outline-variant/40 mb-space-lg"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            onClick={() => switchMode('login')}
            className={`py-space-sm rounded-lg font-label-lg text-label-lg transition-all duration-200 ${
              !isRegister
                ? 'text-on-primary bg-gradient-to-r from-primary-container to-secondary shadow-md shadow-primary-container/20'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            onClick={() => switchMode('register')}
            className={`py-space-sm rounded-lg font-label-lg text-label-lg transition-all duration-200 ${
              isRegister
                ? 'text-on-primary bg-gradient-to-r from-primary-container to-secondary shadow-md shadow-primary-container/20'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Register
          </button>
        </div>

        {(error || sessionMessage) && (
          <div
            className="mb-space-md p-3 rounded-lg bg-error-container/70 border border-error/30 text-on-error-container font-body-sm text-body-sm flex items-center gap-2"
            role="alert"
          >
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{error || sessionMessage}</span>
          </div>
        )}

        <form className="space-y-space-md" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="space-y-space-xs">
              <label className="block font-label-lg text-label-lg text-on-surface" htmlFor="full-name">
                Full Name
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                  person
                </span>
                <input
                  id="full-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full pl-10 pr-space-md py-space-sm rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
                />
              </div>
            </div>
          )}

          <div className="space-y-space-xs">
            <label className="block font-label-lg text-label-lg text-on-surface" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                mail
              </span>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@eventsphere.io"
                className="w-full pl-10 pr-space-md py-space-sm rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
              />
            </div>
          </div>

          <div className="space-y-space-xs">
            <label className="block font-label-lg text-label-lg text-on-surface" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                lock
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-10 py-space-sm rounded-lg bg-surface-container-lowest border border-outline-variant/60 text-on-surface placeholder:text-outline font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors duration-200"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-space-md rounded-lg bg-gradient-to-r from-primary-container to-secondary text-on-primary font-label-lg text-label-lg shadow-lg shadow-primary-container/20 hover:shadow-primary-container/35 transition-all duration-200 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-space-sm"
          >
            <span>
              {submitting
                ? isRegister
                  ? 'Creating Account...'
                  : 'Signing In...'
                : isRegister
                  ? 'Create Account'
                  : 'Sign In'}
            </span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </form>

        <div className="mt-space-lg pt-space-md border-t border-outline-variant/40 text-center">
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {isRegister ? 'Already have an account?' : 'New to EventSphere?'}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="font-label-lg text-label-lg text-secondary hover:text-primary ml-1 transition-colors duration-200"
            >
              {isRegister ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
