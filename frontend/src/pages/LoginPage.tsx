import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { roleHomePath } from '../components/RoleRoute';
import {
  CalendarDays,
  CreditCard,
  MessageCircle,
  Bell,
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname;

  const features: Array<{ icon: ReactNode; title: string; text: string }> = [
    { icon: <CalendarDays size={20} strokeWidth={1.8} />, title: 'Manage Bookings', text: 'View and manage your room details' },
    { icon: <CreditCard size={20} strokeWidth={1.8} />, title: 'Easy Payments', text: 'Pay rent and view transaction history' },
    { icon: <MessageCircle size={20} strokeWidth={1.8} />, title: 'Raise Requests', text: 'Report issues and track status' },
    { icon: <Bell size={20} strokeWidth={1.8} />, title: 'Stay Updated', text: 'Get important notices and announcements' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const authUser = await authService.login({ email, password });
      login(authUser);
      const searchParams = new URLSearchParams(location.search);
      const redirectParam = searchParams.get('redirect');
      const target = from && from !== '/dashboard' ? from : (redirectParam || roleHomePath(authUser.role));
      navigate(target, { replace: true });
    } catch (err: any) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        setError('Invalid email or password. Please check your credentials and try again.');
      } else {
        setError('Unable to connect to server. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-shell">
      <div className="auth-content-wrap">
        <section className="auth-hero-panel">
          <div className="auth-badge">
            <span className="auth-badge-icon">
              <Building2 size={13} strokeWidth={2.2} />
            </span>
            Welcome Back
          </div>

          <h1 className="auth-title">
            Your Hostel
            <span>Journey Continues</span>
          </h1>

          <p className="auth-subtitle">
            Sign in to access your personalized dashboard, manage your stay, make payments,
            raise requests and more — all in one place.
          </p>

          <div className="auth-feature-list">
            {features.map((feature) => (
              <div key={feature.title} className="auth-feature-item">
                <div className="auth-feature-icon">{feature.icon}</div>
                <div className="auth-feature-copy">
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="auth-slogan">Better<br />Stays<br />Brighter<br />Futures</div>

          <div className="auth-room-card">
            <img
              src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80"
              alt="Modern hostel bedroom"
            />
          </div>
        </section>

        <section className="auth-form-panel">
          <div className="auth-form-card">
            <div className="auth-form-icon">
              <Building2 size={24} strokeWidth={2} />
            </div>

            <h2>Sign in to HostelHub</h2>
            <p>Enter your credentials to access your hostel dashboard</p>

            {error && (
              <div className="auth-error flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0 text-amber-600" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-field">
                <label htmlFor="email">Email address</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">
                    <Mail size={16} strokeWidth={2} />
                  </span>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@hostel.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="password">Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">
                    <Lock size={16} strokeWidth={2} />
                  </span>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} strokeWidth={2} /> : <Eye size={16} strokeWidth={2} />}
                  </button>
                </div>
              </div>

              <div className="auth-form-links">
                <a href="mailto:hello@hostelhub.com?subject=Password%20assistance" className="auth-link">
                  Forgot password?
                </a>
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <div className="auth-footer">
              <p>
                Don&apos;t have an account?{' '}
                <Link to="/signup" className="auth-link auth-link-primary">
                  Create an account
                </Link>
              </p>
              <Link to="/" className="auth-back-link inline-flex items-center gap-1.5 justify-center">
                <ArrowLeft size={14} strokeWidth={2} /> Back to home
              </Link>
            </div>
          </div>
        </section>
      </div>

      <footer className="auth-page-footer">
        <div className="auth-footer-brand-wrap">
          <div className="auth-footer-brand">
            <span className="auth-footer-brand-icon">
              <Building2 size={14} strokeWidth={2} />
            </span>
            HostelHub
          </div>
          <p>Better Stays, Brighter Futures.</p>
        </div>

        <div className="auth-footer-links">
          <div>
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/hostels">Hostels</Link></li>
              <li><Link to="/rooms">Rooms</Link></li>
              <li><Link to="/features">Features</Link></li>
            </ul>
          </div>
          <div>
            <h4>Support</h4>
            <ul>
              <li><Link to="/features">Help Center</Link></li>
              <li><a href="mailto:hello@hostelhub.com">Contact Us</a></li>
              <li><a href="mailto:hello@hostelhub.com?subject=Privacy%20Policy">Privacy Policy</a></li>
              <li><a href="mailto:hello@hostelhub.com?subject=Terms%20of%20Service">Terms of Service</a></li>
            </ul>
          </div>
          <div>
            <h4>Connect With Us</h4>
            <div className="auth-footer-socials">
              <a href="https://www.linkedin.com/" aria-label="LinkedIn">in</a>
              <a href="https://x.com/" aria-label="X">𝕏</a>
              <a href="https://www.facebook.com/" aria-label="Facebook">f</a>
              <a href="https://www.instagram.com/" aria-label="Instagram">◎</a>
            </div>
            <p className="auth-copyright">© 2026 HostelHub. All rights reserved.</p>
          </div>
        </div>

        <div className="auth-footer-tagline">Students<br />Today<br />Leaders<br />Tomorrow</div>
      </footer>
    </div>
  );
}
