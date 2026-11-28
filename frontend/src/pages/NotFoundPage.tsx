import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Home,
  Building2,
  BedDouble,
  Search,
  ShieldCheck,
  HelpCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

import illustrationJpg from '../assets/404-illustration.jpg';
import illustrationSvg from '../assets/404-illustration.svg';

export default function NotFoundPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/hostels?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/hostels');
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F5EBD0] py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center">
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center text-center">
        {/* Eyebrow Trust Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FDF2F4] border border-[#F4DCDD] text-[#7F011F] text-xs font-bold uppercase tracking-wider mb-6 shadow-sm">
          <Compass size={14} className="animate-spin-slow" />
          <span>Lost on Campus? &bull; Error 404</span>
        </div>

        {/* Hero Visual Illustration */}
        <div className="relative w-full max-w-[460px] mx-auto mb-8">
          <div className="relative overflow-hidden rounded-3xl bg-white/70 backdrop-blur-md border border-[#D9C9AA] shadow-xl p-3">
            <img
              src={illustrationJpg}
              alt="HostelHub 404 - Page Not Found Illustration"
              onError={(e) => {
                (e.target as HTMLImageElement).src = illustrationSvg;
              }}
              className="w-full h-[260px] sm:h-[300px] object-contain rounded-2xl transition-transform duration-500 hover:scale-[1.02]"
              loading="eager"
            />
          </div>

          {/* Floating Corner Accent */}
          <div className="absolute -bottom-3 -right-3 hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#D9C9AA] shadow-lg text-[#2D1720] text-xs font-bold">
            <Sparkles size={14} className="text-[#7F011F]" />
            <span>Page Not Found</span>
          </div>
        </div>

        {/* Heading & Subtitle */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#2D1720] tracking-tight mb-3">
          Page <span className="text-[#7F011F]">Not Found</span>
        </h1>
        <p className="text-[#66545A] text-sm sm:text-base max-w-xl mx-auto leading-relaxed mb-8">
          The page you are looking for might have been moved, renamed, or doesn't exist.
          Don't worry — let's help you get right back on track to finding your student stay.
        </p>

        {/* Quick Search Form */}
        <form
          onSubmit={handleSearch}
          className="w-full max-w-lg mb-8 flex items-center gap-2 bg-white rounded-2xl border border-[#D9C9AA] shadow-md p-2 focus-within:ring-2 focus-within:ring-[#7F011F]/20 focus-within:border-[#7F011F] transition-all"
        >
          <div className="relative flex-1 flex items-center pl-3">
            <Search size={18} className="text-[#7F011F] shrink-0 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hostels, areas, or colleges..."
              className="w-full bg-transparent text-sm text-[#2D1720] placeholder-[#66545A]/70 outline-none font-medium"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#7F011F] hover:bg-[#650019] text-white text-xs sm:text-sm font-bold shadow-sm transition-all shrink-0"
          >
            Search
          </button>
        </form>

        {/* Quick Action Navigation Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7F011F] hover:bg-[#650019] text-white text-sm font-bold shadow-sm hover:shadow transition-all"
          >
            <Home size={16} />
            <span>Back to Home</span>
          </Link>

          <Link
            to="/hostels"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#FAF5EB] text-[#2D1720] border border-[#D9C9AA] text-sm font-semibold shadow-sm transition-all"
          >
            <Building2 size={16} className="text-[#7F011F]" />
            <span>Browse Hostels</span>
          </Link>

          <Link
            to="/rooms"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#FAF5EB] text-[#2D1720] border border-[#D9C9AA] text-sm font-semibold shadow-sm transition-all"
          >
            <BedDouble size={16} className="text-[#7F011F]" />
            <span>Explore Rooms</span>
          </Link>
        </div>

        {/* Helpful Destinations Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-3xl text-left">
          <Link
            to="/hostels"
            className="group p-5 rounded-2xl bg-white/90 border border-[#D9C9AA]/80 shadow-sm hover:shadow-md hover:border-[#7F011F]/40 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FDF2F4] border border-[#F4DCDD] flex items-center justify-center text-[#7F011F] mb-3">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-bold text-sm text-[#2D1720] group-hover:text-[#7F011F] transition-colors mb-1">
                Verified Hostels
              </h3>
              <p className="text-xs text-[#66545A] leading-relaxed">
                Browse student residences with dedicated mess, WiFi, and safety checks.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#7F011F]">
              <span>View Listings</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          <Link
            to="/rooms"
            className="group p-5 rounded-2xl bg-white/90 border border-[#D9C9AA]/80 shadow-sm hover:shadow-md hover:border-[#7F011F]/40 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FDF2F4] border border-[#F4DCDD] flex items-center justify-center text-[#7F011F] mb-3">
                <BedDouble size={20} />
              </div>
              <h3 className="font-bold text-sm text-[#2D1720] group-hover:text-[#7F011F] transition-colors mb-1">
                Room Vacancies
              </h3>
              <p className="text-xs text-[#66545A] leading-relaxed">
                Check single, double, and deluxe room availability in real-time.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#7F011F]">
              <span>Check Vacancies</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          <Link
            to="/about"
            className="group p-5 rounded-2xl bg-white/90 border border-[#D9C9AA]/80 shadow-sm hover:shadow-md hover:border-[#7F011F]/40 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#FDF2F4] border border-[#F4DCDD] flex items-center justify-center text-[#7F011F] mb-3">
                <HelpCircle size={20} />
              </div>
              <h3 className="font-bold text-sm text-[#2D1720] group-hover:text-[#7F011F] transition-colors mb-1">
                Help &amp; Support
              </h3>
              <p className="text-xs text-[#66545A] leading-relaxed">
                Learn about HostelHub verification or contact our team directly.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#7F011F]">
              <span>About HostelHub</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
