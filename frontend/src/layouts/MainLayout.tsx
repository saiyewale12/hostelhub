import { Link, Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function MainLayout() {
  const { pathname } = useLocation();
  const pageHasOwnFooter = pathname === '/' || pathname === '/hostels' || pathname === '/login';

  return (
    <div className="min-h-screen flex flex-col bg-sand-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {!pageHasOwnFooter && <footer className="mt-auto border-t border-primary-800 bg-primary-800 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr] lg:px-8">
          <div>
            <div className="mb-4 flex items-center gap-2.5 text-white">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary-100 text-sm font-bold text-primary-700">
                H
              </div>
              <span className="text-xl font-extrabold tracking-[-0.06em]">HostelHub</span>
            </div>
            <p className="max-w-xs text-sm leading-6 text-white/80">
              Discover safe, comfortable and verified student living spaces with a platform built for
              modern campus life.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-secondary-100">Quick Links</h4>
            <ul className="space-y-3 text-sm text-white/80">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/hostels">Hostels</Link></li>
              <li><Link to="/rooms">Rooms</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-secondary-100">Support</h4>
            <ul className="space-y-3 text-sm text-white/80">
              <li><Link to="/features">Features</Link></li>
              <li><Link to="/login">Sign in</Link></li>
              <li><Link to="/signup">List Your Hostel</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-secondary-100">Contact</h4>
            <ul className="space-y-3 text-sm text-white/80">
              <li><a href="mailto:hello@hostelhub.com">hello@hostelhub.com</a></li>
              <li><a href="tel:+919876543210">+91 98765 43210</a></li>
              <li>Pune, India</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/15 px-4 py-4 text-sm text-white/70 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
            <p>© {new Date().getFullYear()} HostelHub. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <a href="mailto:hello@hostelhub.com?subject=Privacy%20and%20terms" className="hover:text-secondary-100">Privacy &amp; Terms</a>
            </div>
          </div>
        </div>
      </footer>}
    </div>
  );
}
