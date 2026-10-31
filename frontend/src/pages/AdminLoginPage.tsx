import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'SUPER_ADMIN' ? '/superadmin' : '/dashboard'} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const authUser = await authService.login({ email: email.trim(), password });
      if (authUser.role !== 'SUPER_ADMIN') {
        setError('This sign-in is for super-admin accounts only.');
        return;
      }
      login(authUser);
      navigate('/superadmin', { replace: true });
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(message ?? 'Could not sign in. Check your credentials and connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-sand-50 px-4 py-12 sm:px-6">
      <section className="mx-auto grid min-h-[min(720px,calc(100vh-6rem))] max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl md:grid-cols-2">
        <div className="flex flex-col justify-between bg-primary-800 p-8 text-white sm:p-12">
          <Link to="/" className="flex items-center gap-3 text-xl font-extrabold text-white" aria-label="HostelHub home">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-sand-100 text-primary-800">H</span>
            HostelHub <span className="font-medium text-white/70">Admin</span>
          </Link>
          <div className="py-12">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sand-100">Company administration portal</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight">Manage your HostelHub workspace.</h1>
            <p className="mt-4 max-w-md leading-7 text-white/80">Sign in with an administrator account to access the panels and data authorized for your role.</p>
          </div>
          <p className="text-sm text-white/65">Access is verified by the backend. Administrator roles cannot be selected or assigned here.</p>
        </div>

        <div className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-wider text-primary-700">Secure sign in</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">Super-admin login</h2>
              <p className="mt-2 text-slate-600">Use your provisioned admin email and password.</p>
            </div>
            {error && (
              <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 flex items-start gap-2.5">
                <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" strokeWidth={2} />
                <span>{error}</span>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="admin-email" className="label">Email address</label>
                <input id="admin-email" className="input" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={loading} />
              </div>
              <div>
                <label htmlFor="admin-password" className="label">Password</label>
                <input id="admin-password" className="input" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} disabled={loading} />
              </div>
              <button type="submit" className="btn-primary w-full px-5 py-3" disabled={loading}>{loading ? 'Signing in…' : 'Sign in to Super Admin'}</button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-600">Looking for the regular sign-in? <Link to="/login" className="font-semibold text-primary-700 hover:underline">Go to user login</Link></p>
            <Link to="/" className="mt-6 inline-flex items-center justify-center gap-1.5 w-full text-center text-sm text-slate-500 hover:text-primary-700">
              <ArrowLeft size={14} strokeWidth={2} /> Back to HostelHub
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
