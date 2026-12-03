import { useState } from 'react';
import { Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import { CAMPUS_OPTIONS } from '../constants/portalOptions.js';
import { SaylaniLogo } from '../components/common/SaylaniLogo.jsx';

export const AuthPage = ({
  onLogin,
  onRegister,
  authLoading,
  authError,
  onClearError,
  customLogoSrc,
}) => {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Student');
  const [campus, setCampus] = useState(CAMPUS_OPTIONS[0]);
  const [batchOrDept, setBatchOrDept] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (mode === 'signup' && fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    if (!email.trim()) {
      nextErrors.email = 'Campus email address is required.';
    } else if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address (e.g. name@saylani.edu.pk).';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (mode === 'signup' && password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (mode === 'signup' && !batchOrDept.trim()) {
      nextErrors.batchOrDept = 'Please enter your batch or department.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (mode === 'login') {
      await onLogin({
        email: email.trim().toLowerCase(),
        password,
      });
    } else {
      await onRegister({
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        campus,
        batchOrDept: batchOrDept.trim() || (role === 'Student' ? 'SMIT Student' : 'Campus Team'),
      });
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    if (onClearError) onClearError();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 bg-[#0057a8] text-white rounded-2xl p-7 sm:p-9 flex flex-col justify-between shadow-sm">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-white/90 bg-white/10 px-3 py-1.5 rounded-md">
              <span>Saylani Welfare International Trust</span>
            </div>
            <h2 className="mt-6 font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              One campus hub for students, faculty, and volunteers.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-blue-100 leading-relaxed">
              Report and recover misplaced belongings with keyword matching, submit facility complaints with live status tracking, coordinate volunteers, and chat in real time.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#66b032] flex items-center justify-center shrink-0 text-white font-semibold text-xs">
                01
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Smart Lost &amp; Found Alerts</p>
                <p className="text-xs text-blue-100 mt-0.5">
                  Automatic keyword matching highlights potential matches as soon as items are posted.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#66b032] flex items-center justify-center shrink-0 text-white font-semibold text-xs">
                02
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Transparent Complaint Tracking</p>
                <p className="text-xs text-blue-100 mt-0.5">
                  Monitor campus issues from Submitted through In Progress to Resolved.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#66b032] flex items-center justify-center shrink-0 text-white font-semibold text-xs">
                03
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Volunteers &amp; Live Campus Chat</p>
                <p className="text-xs text-blue-100 mt-0.5">
                  Manage event shifts and message campus channels in real time via Socket.io.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-9 flex flex-col justify-center">
          <SaylaniLogo variant="auth" customLogoSrc={customLogoSrc} />

          <div
            className="mt-7 grid grid-cols-2 p-1 bg-slate-100 rounded-lg border border-slate-200"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`py-2.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#0057a8] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => switchMode('signup')}
              className={`py-2.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'bg-white text-[#0057a8] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors({ ...errors, fullName: '' });
                    }}
                    placeholder="Enter your full name"
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8] transition-colors ${
                      errors.fullName ? 'border-rose-400' : 'border-slate-300'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="auth-role" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Campus Role
                    </label>
                    <select
                      id="auth-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
                    >
                      <option value="Student">Student</option>
                      <option value="Staff">Staff / Instructor</option>
                      <option value="Admin">Campus Admin</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="auth-campus" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Campus Location
                    </label>
                    <select
                      id="auth-campus"
                      value={campus}
                      onChange={(e) => setCampus(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
                    >
                      {CAMPUS_OPTIONS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-batch" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Batch / Department
                  </label>
                  <input
                    id="auth-batch"
                    type="text"
                    value={batchOrDept}
                    onChange={(e) => {
                      setBatchOrDept(e.target.value);
                      if (errors.batchOrDept) setErrors({ ...errors, batchOrDept: '' });
                    }}
                    placeholder="e.g. WMA Batch 12 or IT Support"
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8] ${
                      errors.batchOrDept ? 'border-rose-400' : 'border-slate-300'
                    }`}
                  />
                  {errors.batchOrDept && (
                    <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.batchOrDept}</span>
                    </p>
                  )}
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                placeholder="name@saylani.edu.pk"
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8] ${
                  errors.email ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            <div className={mode === 'signup' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : ''}>
              <div>
                <label htmlFor="auth-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors({ ...errors, password: '' });
                    }}
                    placeholder="Minimum 6 characters"
                    className={`w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-lg border text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8] ${
                      errors.password ? 'border-rose-400' : 'border-slate-300'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                    }}
                    placeholder="Re-enter password"
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8] ${
                      errors.confirmPassword ? 'border-rose-400' : 'border-slate-300'
                    }`}
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.confirmPassword}</span>
                    </p>
                  )}
                </div>
              )}
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full min-h-[44px] mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#66b032] hover:bg-[#549626] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <span>
                {authLoading
                  ? 'Connecting...'
                  : mode === 'login'
                    ? 'Sign In to Campus Portal'
                    : 'Create Campus Account'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>

      <footer className="mt-8 text-center text-xs text-slate-500">
        Saylani Mass IT Hub · Campus Portal
      </footer>
    </div>
  );
};
