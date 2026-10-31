import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  BedDouble,
  Users,
  CreditCard,
  Wrench,
  BarChart3,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';

const featureCards: Array<{ title: string; text: string; icon: ReactNode; accent: string }> = [
  {
    title: 'Multi-Hostel Management',
    text: 'Manage multiple hostels from a single platform with complete control.',
    icon: <Building2 size={24} strokeWidth={1.8} />,
    accent: 'sky',
  },
  {
    title: 'Room Management',
    text: 'Easily handle room allocations, availability, and occupancy.',
    icon: <BedDouble size={24} strokeWidth={1.8} />,
    accent: 'blue',
  },
  {
    title: 'Student Management',
    text: 'Keep track of students, stay history, and important records.',
    icon: <Users size={24} strokeWidth={1.8} />,
    accent: 'violet',
  },
  {
    title: 'Rent & Billing',
    text: 'Automate rent collection, generate invoices, and track payments.',
    icon: <CreditCard size={24} strokeWidth={1.8} />,
    accent: 'green',
  },
  {
    title: 'Complaints & Support',
    text: 'Resolve issues quickly with a transparent and organized system.',
    icon: <Wrench size={24} strokeWidth={1.8} />,
    accent: 'amber',
  },
  {
    title: 'Reports & Insights',
    text: 'Get better visibility to make smarter decisions and improve operations.',
    icon: <BarChart3 size={24} strokeWidth={1.8} />,
    accent: 'mint',
  },
];

const trustHighlights: Array<{ label: string; icon: ReactNode }> = [
  { label: 'Multi-Hostel Support', icon: <Building2 size={15} strokeWidth={2} /> },
  { label: 'Room Availability', icon: <BedDouble size={15} strokeWidth={2} /> },
  { label: 'Secure & Reliable', icon: <ShieldCheck size={15} strokeWidth={2} /> },
  { label: 'Simple Management', icon: <SlidersHorizontal size={15} strokeWidth={2} /> },
];

export default function FeaturesPage() {
  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]');
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (mediaQuery.matches) {
      elements.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );

    elements.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="catalog-page feature-page">
      <section className="catalog-hero feature-hero">
        <div className="catalog-hero-inner feature-hero-inner">
          <div className="catalog-hero-copy" data-reveal>
            <h1>
              Smart Management
              <span>Happens Here</span>
            </h1>
            <p>
              HostelHub brings together the tools and features you need to make hostel management,
              student support, and daily operations simpler and more efficient.
            </p>
            <div className="feature-hero-badges">
              {trustHighlights.map((item, index) => (
                <span key={item.label} className="feature-badge inline-flex items-center gap-1.5" style={{ transitionDelay: `${index * 120}ms` }} data-reveal>
                  {item.icon} {item.label}
                </span>
              ))}
            </div>
          </div>

          <div className="feature-visual" data-reveal>
            <div className="feature-device-frame">
              <div className="feature-device-header">
                <span className="device-dot" />
                <span className="device-dot" />
                <span className="device-dot" />
              </div>
              <div className="feature-device-body">
                <div className="feature-panel feature-panel-main">
                  <div className="panel-row compact">
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="panel-chart">
                    <span style={{ height: '42%' }} />
                    <span style={{ height: '60%' }} />
                    <span style={{ height: '52%' }} />
                    <span style={{ height: '78%' }} />
                    <span style={{ height: '69%' }} />
                    <span style={{ height: '92%' }} />
                  </div>
                </div>
                <div className="feature-panel feature-panel-side">
                  <div className="mini-metric" />
                  <div className="mini-track">
                    <span />
                  </div>
                  <div className="mini-tiles">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="catalog-section feature-section">
        <div className="catalog-section-head" data-reveal>
          <h2>Everything you need in one place</h2>
        </div>

        <div className="feature-grid">
          {featureCards.map((card, index) => (
            <article key={card.title} className={`feature-card ${card.accent}`} data-reveal style={{ transitionDelay: `${index * 120}ms` }}>
              <div className="feature-card-icon">{card.icon}</div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="feature-cta-wrap">
        <div className="feature-cta" data-reveal>
          <div className="feature-cta-copy">
            <p>Ready to experience the difference?</p>
            <h2>Better Management. Brighter Futures.</h2>
          </div>
          <div className="feature-cta-actions">
            <Link to="/signup" className="catalog-primary-btn">Get Started</Link>
            <a href="mailto:hello@hostelhub.com" className="catalog-secondary-btn">Contact Us</a>
          </div>
        </div>
      </section>
    </div>
  );
}
