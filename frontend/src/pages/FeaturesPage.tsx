import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  GraduationCap,
  Building2,
  ShieldCheck,
  BedDouble,
  MessageSquare,
  FileCheck,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  Coins,
  Star,
  Search,
} from 'lucide-react';

type AudienceFilter = 'ALL' | 'STUDENTS' | 'OWNERS' | 'SAFETY';

interface FeatureItem {
  id: string;
  category: 'STUDENTS' | 'OWNERS' | 'SAFETY';
  categoryLabel: string;
  title: string;
  description: string;
  icon: typeof Building2;
  highlights: string[];
}

const ALL_FEATURES: FeatureItem[] = [
  // Student Features
  {
    id: 'verified-discovery',
    category: 'STUDENTS',
    categoryLabel: 'For Students',
    title: 'Verified Hostel Discovery',
    description:
      'Search and browse physically verified student hostels near academic institutes with genuine photos and transparent terms.',
    icon: Building2,
    highlights: ['Zero brokerage or hidden agency fees', 'Verified dining, WiFi, and safety checks'],
  },
  {
    id: 'live-vacancies',
    category: 'STUDENTS',
    categoryLabel: 'For Students',
    title: 'Real-Time Bed Vacancies',
    description:
      'Check exact live bed availability across single, shared, and deluxe room configurations before planning your visit.',
    icon: BedDouble,
    highlights: ['Instant vacant bed count updates', 'Clear monthly rent and deposit details'],
  },
  {
    id: 'direct-enquiry',
    category: 'STUDENTS',
    categoryLabel: 'For Students',
    title: 'Direct Owner Chat & Enquiries',
    description:
      'Communicate directly with hostel management through a dedicated discussion thread without third-party interference.',
    icon: MessageSquare,
    highlights: ['Real-time notification alerts', 'Track proposal and booking status'],
  },
  {
    id: 'digital-admission',
    category: 'STUDENTS',
    categoryLabel: 'For Students',
    title: 'Digital Admissions & ID Verification',
    description:
      'Confirm room allocations online with secure document upload for fast, paperless student onboarding.',
    icon: FileCheck,
    highlights: ['Encrypted ID document storage', 'Instant digital admission record'],
  },

  // Owner Features
  {
    id: 'easy-onboarding',
    category: 'OWNERS',
    categoryLabel: 'For Hostel Owners',
    title: 'Streamlined Property Onboarding',
    description:
      'Submit your property for platform verification, get certified with the Verified Partner badge, and start receiving verified inquiries.',
    icon: UserCheck,
    highlights: ['Official HostelHub Verified certification', 'Super-admin KYC validation'],
  },
  {
    id: 'room-inventory',
    category: 'OWNERS',
    categoryLabel: 'For Hostel Owners',
    title: 'Room & Capacity Management',
    description:
      'Full inventory control: add rooms, set capacities, configure single or per-bed deposits, and manage pricing effortlessly.',
    icon: Building2,
    highlights: ['Flexible per-bed or per-room deposit policies', 'Automated vacancy tracking per floor'],
  },
  {
    id: 'proposal-workflow',
    category: 'OWNERS',
    categoryLabel: 'For Hostel Owners',
    title: 'Booking Proposals & Approvals',
    description:
      'Review student inquiries, send custom admission proposals, agree on rent terms, and allocate beds in one unified dashboard.',
    icon: MessageSquare,
    highlights: ['One-click proposal generation', 'Automatic bed lock upon confirmation'],
  },
  {
    id: 'warden-occupants',
    category: 'OWNERS',
    categoryLabel: 'For Hostel Owners',
    title: 'Warden & Resident Directory',
    description:
      'Assign wardens to manage day-to-day operations and access a centralized roster of active occupants and contact details.',
    icon: UserCheck,
    highlights: ['Role-based warden access control', 'Comprehensive resident history'],
  },

  // Safety & Platform Features
  {
    id: 'zero-brokerage',
    category: 'SAFETY',
    categoryLabel: 'Platform Guarantee',
    title: 'Zero Brokerage Guarantee',
    description:
      'HostelHub connects students directly to property owners. No middle agents, no surprise fees, and no commissions taken.',
    icon: Coins,
    highlights: ['100% direct pricing transparency', 'Direct payments to hostel owners'],
  },
  {
    id: 'authentic-reviews',
    category: 'SAFETY',
    categoryLabel: 'Platform Guarantee',
    title: 'Moderated Student Reviews',
    description:
      'Read authentic reviews and ratings from actual verified residents regarding food quality, cleanliness, and security.',
    icon: Star,
    highlights: ['Anti-spam moderation system', 'Transparent student feedback scores'],
  },
  {
    id: 'safety-inspection',
    category: 'SAFETY',
    categoryLabel: 'Platform Guarantee',
    title: 'Safety & Security Standards',
    description:
      'Every certified property is checked for basic resident security measures including CCTV coverage, warden availability, and secure entry.',
    icon: ShieldCheck,
    highlights: ['CCTV & security audit checks', 'Emergency contact readiness'],
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Search & Explore',
    desc: 'Browse verified hostels near your university, compare live vacancy numbers, and inspect real room photos.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Direct Enquiry',
    desc: 'Ask questions directly to the property owner through threaded messages with zero agent brokerage.',
    icon: MessageSquare,
  },
  {
    step: '03',
    title: 'Confirm & Move In',
    desc: 'Receive your room proposal, complete digital ID verification, and secure your admission with complete confidence.',
    icon: CheckCircle2,
  },
];

export default function FeaturesPage() {
  const [activeFilter, setActiveFilter] = useState<AudienceFilter>('ALL');

  const filteredFeatures =
    activeFilter === 'ALL'
      ? ALL_FEATURES
      : ALL_FEATURES.filter((item) => item.category === activeFilter);

  return (
    <div className="min-h-screen bg-[#F5EBD0] text-[#2D1720]">
      {/* ── Hero Section ───────────────────────────────────── */}
      <section className="relative overflow-hidden pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-[#D9C9AA]/60">
        <div className="max-w-5xl mx-auto text-center">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FDF2F4] border border-[#F4DCDD] text-[#7F011F] text-xs font-bold uppercase tracking-wider mb-5 shadow-sm">
            <Sparkles size={14} />
            <span>Platform Capabilities</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-[#2D1720] tracking-tight mb-4">
            Built for Students.{' '}
            <span className="text-[#7F011F]">Powered for Owners.</span>
          </h1>

          <p className="text-sm sm:text-base text-[#66545A] max-w-2xl mx-auto leading-relaxed mb-8">
            HostelHub brings student accommodation into the modern age. Explore verified properties,
            track live bed vacancies, and connect directly with hostel owners—all on one transparent platform.
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
            <div className="p-3.5 rounded-2xl bg-white/85 border border-[#D9C9AA] shadow-sm text-center">
              <strong className="block text-lg sm:text-xl font-black text-[#7F011F]">100%</strong>
              <span className="text-xs font-semibold text-[#66545A]">Verified Properties</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/85 border border-[#D9C9AA] shadow-sm text-center">
              <strong className="block text-lg sm:text-xl font-black text-[#7F011F]">₹0</strong>
              <span className="text-xs font-semibold text-[#66545A]">Broker Commission</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/85 border border-[#D9C9AA] shadow-sm text-center">
              <strong className="block text-lg sm:text-xl font-black text-[#7F011F]">Real-Time</strong>
              <span className="text-xs font-semibold text-[#66545A]">Vacancy Tracking</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/85 border border-[#D9C9AA] shadow-sm text-center">
              <strong className="block text-lg sm:text-xl font-black text-[#7F011F]">Direct</strong>
              <span className="text-xs font-semibold text-[#66545A]">Owner Contact</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Interactive Category Filter ─────────────────────── */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-[#2D1720]">Explore Platform Features</h2>
            <p className="text-xs sm:text-sm text-[#66545A]">
              Filter by audience to see how HostelHub works for you
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white/80 rounded-2xl border border-[#D9C9AA] shadow-sm">
            <button
              type="button"
              onClick={() => setActiveFilter('ALL')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'ALL'
                  ? 'bg-[#7F011F] text-white shadow-sm'
                  : 'text-[#66545A] hover:text-[#2D1720] hover:bg-[#FAF5EB]'
              }`}
            >
              All Features
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('STUDENTS')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'STUDENTS'
                  ? 'bg-[#7F011F] text-white shadow-sm'
                  : 'text-[#66545A] hover:text-[#2D1720] hover:bg-[#FAF5EB]'
              }`}
            >
              <GraduationCap size={14} />
              <span>For Students</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('OWNERS')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'OWNERS'
                  ? 'bg-[#7F011F] text-white shadow-sm'
                  : 'text-[#66545A] hover:text-[#2D1720] hover:bg-[#FAF5EB]'
              }`}
            >
              <Building2 size={14} />
              <span>For Owners</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('SAFETY')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'SAFETY'
                  ? 'bg-[#7F011F] text-white shadow-sm'
                  : 'text-[#66545A] hover:text-[#2D1720] hover:bg-[#FAF5EB]'
              }`}
            >
              <ShieldCheck size={14} />
              <span>Safety &amp; Trust</span>
            </button>
          </div>
        </div>

        {/* ── Feature Cards Grid ────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFeatures.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className="group flex flex-col justify-between p-6 rounded-2xl bg-white border border-[#D9C9AA] shadow-sm hover:shadow-md hover:border-[#7F011F]/50 transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-[#FDF2F4] border border-[#F4DCDD] flex items-center justify-center text-[#7F011F] group-hover:scale-105 transition-transform">
                      <Icon size={22} strokeWidth={2} />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#7F011F] bg-[#FDF2F4] px-2.5 py-0.5 rounded-full border border-[#F4DCDD]">
                      {item.categoryLabel}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#2D1720] mb-2 group-hover:text-[#7F011F] transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs text-[#66545A] leading-relaxed mb-4">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-100 space-y-1.5">
                  {item.highlights.map((bullet) => (
                    <div key={bullet} className="flex items-center gap-2 text-xs text-[#2D1720] font-medium">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span>{bullet}</span>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── How It Works (Simple 3 Steps) ───────────────────── */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 border-t border-[#D9C9AA]/60 bg-white/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7F011F] bg-[#FDF2F4] px-3 py-1 rounded-full border border-[#F4DCDD]">
              Simple &amp; Direct
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#2D1720] mt-3">
              How HostelHub Works
            </h2>
            <p className="text-xs sm:text-sm text-[#66545A] max-w-lg mx-auto mt-1">
              Zero middlemen. Direct connection from browsing to moving in.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WORKFLOW_STEPS.map((step) => {
              const StepIcon = step.icon;
              return (
                <div
                  key={step.step}
                  className="p-6 rounded-2xl bg-white border border-[#D9C9AA] shadow-sm relative flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-black text-[#7F011F] bg-[#FDF2F4] px-2.5 py-1 rounded-lg border border-[#F4DCDD]">
                        STEP {step.step}
                      </span>
                      <StepIcon size={20} className="text-[#7F011F]" />
                    </div>
                    <h3 className="text-base font-bold text-[#2D1720] mb-2">{step.title}</h3>
                    <p className="text-xs text-[#66545A] leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Call To Action ──────────────────────────────────── */}
      <section className="py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto p-8 sm:p-10 rounded-3xl bg-white border border-[#D9C9AA] shadow-lg text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2F4] border border-[#F4DCDD] flex items-center justify-center text-[#7F011F] mb-4">
            <Sparkles size={24} />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#2D1720] mb-3">
            Ready to find or list student housing?
          </h2>
          <p className="text-xs sm:text-sm text-[#66545A] max-w-lg mx-auto mb-6 leading-relaxed">
            Join students and property owners across India experiencing transparent, secure hostel living.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/hostels"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7F011F] hover:bg-[#650019] text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
            >
              <span>Explore Hostels</span>
              <ArrowRight size={15} />
            </Link>

            <Link
              to="/signup?role=owner"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FAF5EB] hover:bg-white text-[#2D1720] border border-[#D9C9AA] text-xs sm:text-sm font-semibold shadow-sm transition-all"
            >
              <Building2 size={15} className="text-[#7F011F]" />
              <span>List Your Property</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
