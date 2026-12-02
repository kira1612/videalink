import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  Eye,
  EyeOff,
  ArrowRight,
  Radio,
  Cpu,
  Wifi,
  Layers,
} from 'lucide-react';
import { authApi } from '../services/api';
import {
  hydratePrefsFromUser,
  clearPendingPrefsSync,
  clearLegacyGlobalPrefs,
} from '../utils/dashboardPrefs';
import SilkWaveBackground, { getSilkPaletteTokens } from '../components/SilkWaveBackground';
import DataCubeDiveCanvas from '../components/DataCubeDiveCanvas';
import GameLoginTransition from '../components/GameLoginTransition';

const THEME_HEX_MAP = {
  cyan: '#06b6d4',
  emerald: '#10b981',
  violet: '#8b5cf6',
  rose: '#f43f5e',
  amber: '#f59e0b',
};

const WORK_WITH_ITEMS = [
  { icon: Radio, label: 'MQTT' },
  { icon: Wifi, label: 'WebSocket' },
  { icon: Cpu, label: 'ESP32' },
  { icon: Layers, label: 'VideaLink' },
];

export default function Login() {
  const navigate = useNavigate();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  const [isLogin, setIsLogin] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('mode') !== 'register';
    } catch {
      return true;
    }
  });
  const [mobileStep, setMobileStep] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'register') return 'signup';
    } catch {}
    return 'welcome';
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem('iot_remember_email') || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem('iot_remember_email'));
    } catch {
      return false;
    }
  });
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [isExitingForm, setIsExitingForm] = useState(false);
  const [isWarping, setIsWarping] = useState(false);
  const [diveFading, setDiveFading] = useState(false);
  const [showGameTransition, setShowGameTransition] = useState(false);
  const [transitionUser, setTransitionUser] = useState(null);
  const warpDelayTimerRef = useRef(null);

  const [themeColor, setThemeColor] = useState(() => {
    try {
      const savedColor = localStorage.getItem('iot_theme_color');
      if (savedColor) return savedColor;
      const savedTheme = localStorage.getItem('iot_theme');
      if (savedTheme && THEME_HEX_MAP[savedTheme]) return THEME_HEX_MAP[savedTheme];
    } catch {}
    return '#06b6d4';
  });

  const silk = getSilkPaletteTokens(themeColor);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const syncTheme = () => {
      try {
        const savedColor = localStorage.getItem('iot_theme_color');
        if (savedColor) setThemeColor(savedColor);
      } catch {}
    };
    window.addEventListener('theme-updated', syncTheme);
    window.addEventListener('user-updated', syncTheme);
    return () => {
      window.removeEventListener('theme-updated', syncTheme);
      window.removeEventListener('user-updated', syncTheme);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 60);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (warpDelayTimerRef.current) clearTimeout(warpDelayTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isWarping) {
      setDiveFading(false);
      return;
    }
    // Let the camera dive underwater through the SilkWave first (~1.4s), then dissolve into DataCubeDiveCanvas
    const timer = setTimeout(() => setDiveFading(true), 1400);
    return () => clearTimeout(timer);
  }, [isWarping]);

  const openMobileAuth = (mode) => {
    setIsLogin(mode === 'signin');
    setMobileStep(mode);
    setError('');
    setInfoMessage('');
  };

  const handleTransitionComplete = () => {
    window.dispatchEvent(new Event('user-updated'));
    navigate('/app/dashboard');
  };

  const handleForgotPassword = () => {
    setError('');
    setInfoMessage('Please contact your workspace administrator to reset your password.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLogin && !isDesktop && !agreeTerms) {
      setError('Please agree to the processing of personal data to continue.');
      return;
    }
    setLoading(true);
    setError('');
    setInfoMessage('');
    try {
      let res;
      if (isLogin) {
        res = await authApi.login(email, password);
      } else {
        res = await authApi.register(name, email, password);
      }
      if (!res?.data || typeof res.data !== 'object' || !res.data.token || !res.data.user) {
        throw new Error('Invalid server response. Please verify the backend service is running.');
      }
      try {
        if (rememberMe && email) {
          localStorage.setItem('iot_remember_email', email);
        } else {
          localStorage.removeItem('iot_remember_email');
        }
      } catch {}

      clearPendingPrefsSync();
      clearLegacyGlobalPrefs();
      localStorage.setItem('iot_token', res.data.token);
      localStorage.setItem('iot_user', JSON.stringify(res.data.user));
      hydratePrefsFromUser(res.data.user, { force: true });

      setTransitionUser(res.data.user);
      // Step 1: Smoothly hide the form first
      setIsExitingForm(true);
      // Step 2: Once the form has disappeared, launch the underwater dive & 3D transition
      if (warpDelayTimerRef.current) clearTimeout(warpDelayTimerRef.current);
      warpDelayTimerRef.current = setTimeout(() => {
        setIsWarping(true);
        setShowGameTransition(true);
      }, 380);
    } catch (err) {
      console.error('Auth error:', err);
      setError(
        err.response?.data?.message ||
          err.message ||
          'Authentication failed. Please check your email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const getFieldBorderStyle = (fieldName) => {
    if (focusedField !== fieldName) return undefined;
    return {
      borderColor: silk.left,
      boxShadow: `0 0 0 3px ${silk.midRgba(0.22)}`,
    };
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#090d1a] text-slate-100 font-sans antialiased selection:bg-white/15">
      {/* ── POST-LOGIN UNDERWATER DIVE -> 3D DATA CUBE TRANSITION ── */}
      {isWarping && (
        <>
          {/* Layer 1 (underneath): 3D Data Cube stream realm emerging beneath the waves */}
          <div
            className="fixed inset-0 z-30 bg-[#04050b] pointer-events-none animate-fade-in"
            style={{ animationDuration: '900ms' }}
          >
            <DataCubeDiveCanvas color={themeColor} active={isWarping} />
          </div>

          {/* Layer 2 (above cubes, below UI overlay): Fullscreen SilkWave diving underwater first */}
          <div
            className={`fixed inset-0 z-40 pointer-events-none transition-opacity duration-700 animate-fade-in ${
              diveFading ? 'opacity-0' : 'opacity-100'
            }`}
            style={{ animationDuration: '300ms' }}
          >
            <SilkWaveBackground color={themeColor} fullPage={false} isDiving={true} />
          </div>
        </>
      )}

      {showGameTransition && (
        <GameLoginTransition
          user={transitionUser}
          color={themeColor}
          onComplete={handleTransitionComplete}
        />
      )}

      {/* ══════════════════════════════════════════════════════════════════
          MOBILE EXPERIENCE (< 1024px): Welcome -> Sign In / Get Started Sheet
         ══════════════════════════════════════════════════════════════════ */}
      {!isDesktop && (
        <div
          className={`relative min-h-[100dvh] w-full overflow-hidden bg-[#04050b] flex flex-col transition-opacity duration-500 ${
            showGameTransition ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {/* Full-bleed live WebGL SilkWaveBackground */}
          {!isWarping && (
            <div className="fixed inset-0 z-0 pointer-events-none">
              <SilkWaveBackground color={themeColor} fullPage={false} isDiving={false} />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    mobileStep === 'welcome'
                      ? 'radial-gradient(ellipse 80% 65% at 50% 50%, rgba(4,5,11,0.42) 0%, rgba(4,5,11,0.18) 65%, rgba(4,5,11,0.52) 100%)'
                      : 'linear-gradient(180deg, rgba(4,5,11,0.38) 0%, rgba(4,5,11,0.12) 45%, rgba(4,5,11,0.4) 100%)',
                }}
              />
            </div>
          )}

          {/* Mobile Top Navigation */}
          <header
            className={`relative z-20 flex items-center justify-between px-5 pt-4 transition-opacity duration-300 ${
              isExitingForm ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
            style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
          >
            {mobileStep === 'welcome' ? (
              <Link
                to="/"
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90 active:scale-95 transition-transform"
              >
                <ChevronLeft size={14} />
                <span>Home</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileStep('welcome');
                  setError('');
                  setInfoMessage('');
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90 active:scale-95 transition-transform cursor-pointer"
              >
                <ChevronLeft size={14} />
                <span>Back</span>
              </button>
            )}

            <Link to="/" className="inline-flex items-center">
              <img
                src="/new_videa_link_logo.png"
                alt="Videa Link"
                className="h-6 object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
              />
            </Link>
          </header>

          {/* SCREEN 1: WELCOME BACK! */}
          {mobileStep === 'welcome' ? (
            <main
              className={`relative z-10 flex-1 flex flex-col items-center justify-center px-7 pb-10 text-center transition-[opacity,transform] duration-500 ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              <h1 className="text-[32px] sm:text-[36px] font-bold tracking-[-0.025em] text-white leading-tight drop-shadow-[0_2px_16px_rgba(0,0,0,0.35)]">
                Welcome Back!
              </h1>
              <p className="mt-2.5 text-sm text-white/80 max-w-[260px] leading-relaxed">
                Enter details to get your personal account
              </p>

              <div className="mt-8 w-full max-w-[220px] flex flex-col gap-3.5">
                <button
                  type="button"
                  onClick={() => openMobileAuth('signin')}
                  className="w-full h-[48px] rounded-full border-2 border-white/90 flex items-center justify-center gap-2 font-semibold text-sm text-white shadow-[0_12px_28px_-8px_rgba(0,0,0,0.55)] active:scale-[0.97] transition-transform cursor-pointer"
                  style={{ background: silk.gradient }}
                >
                  <span>Sign in</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => openMobileAuth('signup')}
                  className="w-full h-[48px] rounded-full bg-[#0b1020]/90 hover:bg-[#0b1020] border border-white/20 text-white flex items-center justify-center gap-2 font-semibold text-sm shadow-[0_12px_28px_-8px_rgba(0,0,0,0.45)] active:scale-[0.97] transition-transform cursor-pointer"
                >
                  <span>Sign up</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </main>
          ) : (
            /* SCREEN 2 & 3: BOTTOM SHEET (SIGN IN / GET STARTED) */
            <div className="relative z-10 flex-1 flex flex-col justify-end pt-14 sm:pt-20">
              <main
                className={`w-full rounded-t-[32px] bg-[#0b1020] border-t border-white/[0.08] px-6 pt-8 pb-8 shadow-[0_-16px_48px_rgba(0,0,0,0.6)] transition-[opacity,transform] duration-300 ease-out ${
                  isExitingForm
                    ? 'opacity-0 translate-y-12 pointer-events-none'
                    : 'opacity-100 translate-y-0 animate-fade-in'
                }`}
                style={{
                  paddingBottom: 'max(2rem, env(safe-area-inset-bottom))',
                  animationDuration: '320ms',
                }}
              >
                <div className="w-full max-w-[400px] mx-auto">
                  <h1
                    className="text-[28px] font-bold tracking-[-0.025em] text-center mb-7"
                    style={{ color: silk.left }}
                  >
                    {isLogin ? 'Welcome Back' : 'Get Started'}
                  </h1>

                  {error && (
                    <div
                      role="alert"
                      className="mb-5 px-3.5 py-2.5 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-200 text-xs flex items-start gap-2 leading-relaxed"
                    >
                      <AlertCircle size={15} className="text-rose-400 flex-shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  {infoMessage && (
                    <div
                      role="status"
                      className="mb-5 px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-slate-300 text-xs leading-relaxed"
                    >
                      {infoMessage}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {!isLogin && (
                      <div className="relative">
                        <label
                          htmlFor="m-auth-name"
                          className="absolute -top-2.5 left-3.5 px-1 bg-[#0b1020] text-[11px] font-medium text-slate-300 z-10"
                          style={focusedField === 'name' ? { color: silk.left } : undefined}
                        >
                          Full Name
                        </label>
                        <input
                          id="m-auth-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (error) setError('');
                          }}
                          onFocus={() => setFocusedField('name')}
                          onBlur={() => setFocusedField(null)}
                          style={getFieldBorderStyle('name')}
                          className="w-full h-[48px] bg-[#0b1020] border border-white/15 hover:border-white/25 rounded-xl px-4 text-white text-sm placeholder:text-slate-500 focus:outline-none transition-[border-color,box-shadow] duration-150"
                          placeholder="Enter Full Name"
                          autoComplete="name"
                          required
                        />
                      </div>
                    )}

                    <div className="relative">
                      <label
                        htmlFor="m-auth-email"
                        className="absolute -top-2.5 left-3.5 px-1 bg-[#0b1020] text-[11px] font-medium text-slate-300 z-10"
                        style={focusedField === 'email' ? { color: silk.left } : undefined}
                      >
                        Email
                      </label>
                      <input
                        id="m-auth-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError('');
                        }}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        style={getFieldBorderStyle('email')}
                        className="w-full h-[48px] bg-[#0b1020] border border-white/15 hover:border-white/25 rounded-xl px-4 text-white text-sm placeholder:text-slate-500 focus:outline-none transition-[border-color,box-shadow] duration-150"
                        placeholder="Enter Email"
                        autoComplete="email"
                        required
                      />
                    </div>

                    <div className="relative">
                      <label
                        htmlFor="m-auth-password"
                        className="absolute -top-2.5 left-3.5 px-1 bg-[#0b1020] text-[11px] font-medium text-slate-300 z-10"
                        style={focusedField === 'password' ? { color: silk.left } : undefined}
                      >
                        Password
                      </label>
                      <input
                        id="m-auth-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (error) setError('');
                        }}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        style={getFieldBorderStyle('password')}
                        className="w-full h-[48px] bg-[#0b1020] border border-white/15 hover:border-white/25 rounded-xl pl-4 pr-11 text-white text-sm placeholder:text-slate-500 focus:outline-none transition-[border-color,box-shadow] duration-150"
                        placeholder="Enter Password"
                        autoComplete={isLogin ? 'current-password' : 'new-password'}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
                      </button>
                    </div>

                    {isLogin ? (
                      <div className="flex items-center justify-between pt-0.5">
                        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="w-4 h-4 rounded-full cursor-pointer"
                            style={{ accentColor: silk.mid }}
                          />
                          <span className="text-xs font-medium text-slate-300">Remember me</span>
                        </label>

                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          className="text-xs font-medium hover:underline cursor-pointer"
                          style={{ color: silk.left }}
                        >
                          Forgot Password?
                        </button>
                      </div>
                    ) : (
                      <label className="flex items-center gap-2.5 pt-0.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={agreeTerms}
                          onChange={(e) => {
                            setAgreeTerms(e.target.checked);
                            if (error) setError('');
                          }}
                          className="w-4 h-4 rounded-full cursor-pointer shrink-0"
                          style={{ accentColor: silk.mid }}
                        />
                        <span className="text-xs text-slate-400 leading-snug">
                          I agree to the processing of{' '}
                          <span className="font-medium" style={{ color: silk.left }}>
                            personal data
                          </span>
                        </span>
                      </label>
                    )}

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-[50px] flex items-center justify-center gap-2 px-6 rounded-2xl font-semibold text-sm text-white transition-[transform,filter,opacity] duration-200 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer select-none"
                        style={{
                          background: silk.gradient,
                          boxShadow: `0 12px 26px -8px ${silk.midRgba(0.55)}`,
                        }}
                      >
                        {loading ? (
                          <>
                            <svg className="animate-spin w-4 h-4 text-white" viewBox="0 0 24 24" fill="none">
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="2.5"
                              />
                              <path
                                className="opacity-90"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                              />
                            </svg>
                            <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                          </>
                        ) : (
                          <>
                            <span>{isLogin ? 'Sign in' : 'Sign up'}</span>
                            <ArrowRight size={16} />
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  <p className="mt-7 text-center text-xs text-slate-400">
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}
                    <button
                      type="button"
                      onClick={() => openMobileAuth(isLogin ? 'signup' : 'signin')}
                      className="font-semibold hover:underline cursor-pointer"
                      style={{ color: silk.left }}
                    >
                      {isLogin ? 'Sign up' : 'Sign in'}
                    </button>
                  </p>
                </div>
              </main>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          DESKTOP EXPERIENCE (>= 1024px): Split-Screen Layout
         ══════════════════════════════════════════════════════════════════ */}
      {isDesktop && (
        <div
          className={`min-h-[100dvh] w-full grid grid-cols-2 bg-[#090d1a] text-slate-100 transition-opacity duration-500 ${
            showGameTransition ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {/* ── LEFT COLUMN: FORM ── */}
          <section
            className={`flex flex-col justify-between px-16 xl:px-20 py-6 transition-[opacity,transform,filter] duration-300 ease-out ${
              isExitingForm
                ? 'opacity-0 -translate-y-4 scale-[0.97] blur-[2px] pointer-events-none'
                : 'opacity-100 translate-y-0 scale-100'
            }`}
          >
            <header className="flex items-center">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors group"
              >
                <ChevronLeft
                  size={14}
                  className="group-hover:-translate-x-0.5 transition-transform duration-200"
                />
                <span>Back to Home</span>
              </Link>
            </header>

            <main
              className={`w-full max-w-[380px] mx-auto my-auto py-8 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
              }`}
            >
              <div className="mb-7">
                <h1 className="text-[32px] font-bold tracking-[-0.025em] text-white leading-tight">
                  {isLogin ? 'Login' : 'Sign up'}
                </h1>
                <p className="mt-1.5 text-[13px] text-slate-400">
                  {isLogin ? 'Login to access your account' : 'Create an account to get started'}
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 px-3.5 py-2.5 rounded-lg bg-rose-500/12 border border-rose-500/30 text-rose-200 text-xs flex items-start gap-2 leading-relaxed"
                >
                  <AlertCircle size={15} className="text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {infoMessage && (
                <div
                  role="status"
                  className="mb-5 px-3.5 py-2.5 rounded-lg bg-white/[0.05] border border-white/12 text-slate-300 text-xs leading-relaxed"
                >
                  {infoMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {!isLogin && (
                  <div className="relative">
                    <label
                      htmlFor="auth-name"
                      className="absolute -top-2 left-3 px-1 bg-[#090d1a] text-[11px] font-medium text-slate-300 z-10"
                      style={focusedField === 'name' ? { color: silk.left } : undefined}
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError('');
                      }}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                      style={getFieldBorderStyle('name')}
                      className="w-full h-[44px] bg-[#090d1a] border border-white/15 hover:border-white/25 rounded-lg px-3.5 text-white text-[13px] placeholder:text-slate-500 focus:outline-none transition-[border-color,box-shadow] duration-150"
                      placeholder="John Doe"
                      autoComplete="name"
                      required
                    />
                  </div>
                )}

                <div className="relative">
                  <label
                    htmlFor="auth-email"
                    className="absolute -top-2 left-3 px-1 bg-[#090d1a] text-[11px] font-medium text-slate-300 z-10"
                    style={focusedField === 'email' ? { color: silk.left } : undefined}
                  >
                    Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    style={getFieldBorderStyle('email')}
                    className="w-full h-[44px] bg-[#090d1a] border border-white/15 hover:border-white/25 rounded-lg px-3.5 text-white text-[13px] placeholder:text-slate-500 focus:outline-none transition-[border-color,box-shadow] duration-150"
                    placeholder="name@example.com"
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="relative">
                  <label
                    htmlFor="auth-password"
                    className="absolute -top-2 left-3 px-1 bg-[#090d1a] text-[11px] font-medium text-slate-300 z-10"
                    style={focusedField === 'password' ? { color: silk.left } : undefined}
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    style={getFieldBorderStyle('password')}
                    className="w-full h-[44px] bg-[#090d1a] border border-white/15 hover:border-white/25 rounded-lg pl-3.5 pr-11 text-white text-[13px] placeholder:text-slate-500 focus:outline-none transition-[border-color,box-shadow] duration-150"
                    placeholder="••••••••••••"
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-md flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>

                {isLogin && (
                  <div className="flex items-center justify-between pt-0.5">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-400 cursor-pointer"
                        style={{ accentColor: silk.mid }}
                      />
                      <span className="text-xs font-medium text-slate-300">Remember me</span>
                    </label>

                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs font-medium hover:underline cursor-pointer"
                      style={{ color: silk.left }}
                    >
                      Forgot Password
                    </button>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-[44px] flex items-center justify-center gap-2 px-6 rounded-full font-semibold text-[13px] text-white transition-[transform,filter,box-shadow,opacity] duration-200 hover:brightness-105 active:scale-[0.985] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer select-none"
                    style={{
                      background: silk.gradient,
                      boxShadow: `0 10px 24px -8px ${silk.midRgba(0.5)}`,
                    }}
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin w-4 h-4 text-white" viewBox="0 0 24 24" fill="none">
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          />
                          <path
                            className="opacity-90"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                          />
                        </svg>
                        <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                      </>
                    ) : (
                      <span>{isLogin ? 'Login' : 'Sign up'}</span>
                    )}
                  </button>
                </div>
              </form>

              <p className="mt-4 text-center text-xs text-slate-400">
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin((prev) => !prev);
                    setError('');
                    setInfoMessage('');
                  }}
                  className="font-semibold hover:underline cursor-pointer"
                  style={{ color: silk.left }}
                >
                  {isLogin ? 'Sign up' : 'Login'}
                </button>
              </p>
            </main>

            <div className="h-4" aria-hidden="true" />
          </section>

          {/* ── RIGHT COLUMN: ANIMATED VISUAL PANEL ── */}
          <aside className="flex p-3.5 pl-0">
            <div className="relative w-full h-full min-h-[calc(100dvh-1.75rem)] rounded-[20px] overflow-hidden bg-[#04050b] border border-white/[0.08] flex flex-col justify-between p-10 xl:p-12 select-none">
              {!isWarping && (
                <SilkWaveBackground color={themeColor} fullPage={false} isDiving={false} />
              )}

              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(4,5,11,0.34) 0%, rgba(4,5,11,0.04) 45%, rgba(4,5,11,0.12) 72%, rgba(4,5,11,0.52) 100%)',
                }}
              />

              <div
                className={`relative z-10 pt-2 transition-opacity duration-300 ${
                  isExitingForm ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <h2 className="text-[32px] xl:text-[38px] font-normal tracking-[-0.02em] leading-[1.2] text-white">
                  Start Your Journey
                  <br />
                  With Us
                </h2>
              </div>

              <div
                className={`relative z-10 pb-1 transition-opacity duration-300 ${
                  isExitingForm ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <p className="text-xs font-normal text-white/80 text-center mb-5 tracking-wide">
                  We Work With
                </p>
                <div className="grid grid-cols-4 gap-4 items-center">
                  {WORK_WITH_ITEMS.map(({ icon: Icon, label }) => (
                    <div
                      key={label}
                      className="flex items-center justify-center gap-1.5 text-white/95 text-xs xl:text-sm font-semibold tracking-tight"
                    >
                      <Icon size={16} className="text-white/90 shrink-0" />
                      <span className="truncate">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
