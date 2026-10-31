import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../services/authService';
import { UserPlus, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function SignUpPage() {
  const [searchParams] = useSearchParams();
  const initialIsOwner = searchParams.get('role')?.toLowerCase() === 'owner';

  const [accountType, setAccountType] = useState<'STUDENT' | 'OWNER'>(initialIsOwner ? 'OWNER' : 'STUDENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Reset messages
    setError(null);
    setSuccess(null);

    // Validation
    if (!name.trim() || !email.trim() || !password.trim() || !phone.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      await authService.signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        role: accountType === 'OWNER' ? 'STUDENT' : 'STUDENT',
      });

      if (accountType === 'OWNER') {
        setSuccess('Property owner account registered! Redirecting to sign in and begin your property onboarding application...');
        setTimeout(() => {
          navigate('/login?redirect=/student/onboarding&role=owner');
        }, 1800);
      } else {
        setSuccess('Account created successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 1800);
      }
    } catch (err: any) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.status === 400) {
        setError('Invalid details submitted. Please check the inputs.');
      } else {
        setError('An error occurred during registration. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-sand-50">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-600 shadow-lg mb-4 text-white">
            <UserPlus size={28} strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {accountType === 'OWNER' ? 'Onboard as Property Owner' : 'Create your HostelHub account'}
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            {accountType === 'OWNER'
              ? 'Register to list your hostel or PG and begin super-admin verification'
              : 'Sign up to discover and book verified student accommodations'}
          </p>
        </div>

        {/* Account Type Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-200/80 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => setAccountType('STUDENT')}
            className={`flex flex-col items-center py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${
              accountType === 'STUDENT'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-sm font-bold">Student / Resident</span>
            <span className="text-[11px] font-normal text-slate-500">Book rooms & beds</span>
          </button>
          <button
            type="button"
            onClick={() => setAccountType('OWNER')}
            className={`flex flex-col items-center py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${
              accountType === 'OWNER'
                ? 'bg-primary-700 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-sm font-bold">Hostel / PG Owner</span>
            <span className={`text-[11px] font-normal ${accountType === 'OWNER' ? 'text-white/80' : 'text-slate-500'}`}>
              List & onboard property
            </span>
          </button>
        </div>

        {/* Card */}
        <div className="card p-8 shadow-md bg-white border border-slate-200/80">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 mb-6 flex items-start gap-2.5">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" strokeWidth={2} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-800 mb-6 flex items-start gap-2.5">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-500" strokeWidth={2} />
              <span>{success}</span>
            </div>
          )}

          {accountType === 'OWNER' ? (
            <div className="rounded-lg bg-primary-50 border border-primary-200/60 p-3.5 mb-5 text-xs text-primary-900 leading-relaxed">
              <p className="font-semibold text-primary-800">New Owner Onboarding Process:</p>
              <p className="mt-1">
                Creating your owner account allows you to submit your property details, PAN, and room photos for super-admin verification. Once approved, your property will be activated with live room management.
              </p>
            </div>
          ) : (
            <div className="rounded-lg bg-blue-50 border border-blue-200/60 p-3.5 mb-5 text-xs text-blue-900 leading-relaxed">
              Public student accounts allow you to explore verified properties, check live vacancy rates, view transparent rent & deposit terms, and submit verified reviews.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="name">
                {accountType === 'OWNER' ? 'Property Owner / Legal Contact Name *' : 'Full Name *'}
              </label>
              <input
                id="name"
                type="text"
                className="input"
                placeholder={accountType === 'OWNER' ? 'e.g. Rajesh Sharma' : 'e.g. John Doe'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="email">Email Address *</label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="phone">Mobile / Phone Number *</label>
              <input
                id="phone"
                type="tel"
                className="input"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="password">Password *</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="confirmPassword">Confirm Password *</label>
                <input
                  id="confirmPassword"
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-3 mt-4" disabled={loading}>
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {accountType === 'OWNER' ? 'Creating Owner Account...' : 'Creating Account...'}
                </>
              ) : accountType === 'OWNER' ? (
                'Sign Up & Start Property Onboarding'
              ) : (
                'Create Student Account'
              )}
            </button>
          </form>
        </div>

        {/* Footer Link */}
        <div className="text-center text-sm text-gray-600 mt-6 space-y-2">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold underline">
              Sign in
            </Link>
          </p>
          <p>
            <Link to="/" className="text-gray-500 hover:text-gray-700 text-xs inline-flex items-center gap-1 justify-center">
              <ArrowLeft size={12} strokeWidth={2} /> Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
