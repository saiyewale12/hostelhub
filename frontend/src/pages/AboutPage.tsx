import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  UsersRound,
  Users,
  Star,
  ShieldCheck,
  Check,
  CheckCircle2,
  GraduationCap,
  UserCheck,
  Target,
  HeartHandshake,
  MessageSquare,
  Sparkles,
  Info,
} from 'lucide-react';

const valueHighlights = [
  { title: 'Safe & Secure', tone: 'blue', text: 'Trusted by many' },
  { title: 'People Focused', tone: 'purple', text: 'Built for real needs' },
  { title: 'A Better Tomorrow', tone: 'green', text: 'Helping communities grow' },
];

const purposeCards: Array<{ id: string; title: string; text: string; icon: ReactNode; tone: string }> = [
  { id: 'mission', title: 'Our Mission', text: 'To simplify hostel management and create a safe, convenient, and transparent experience for everyone.', icon: <Target size={22} strokeWidth={2} />, tone: 'blue' },
  { id: 'vision', title: 'Our Vision', text: 'To become the most trusted hostel management platform, connecting communities and improving lives.', icon: <Building2 size={22} strokeWidth={2} />, tone: 'green' },
  { id: 'values', title: 'Our Values', text: 'Trust, transparency, simplicity, and community — everything we do is centered around people.', icon: <HeartHandshake size={22} strokeWidth={2} />, tone: 'purple' },
];

const stats: Array<{ value: number; suffix: string; label: string; icon: ReactNode; decimal: number }> = [
  { value: 50, suffix: '+', label: 'Partnered Hostels', icon: <Building2 size={24} strokeWidth={1.8} />, decimal: 0 },
  { value: 2500, suffix: '+', label: 'Happy Residents', icon: <UsersRound size={24} strokeWidth={1.8} />, decimal: 0 },
  { value: 4.8, suffix: '/5', label: 'Average Rating', icon: <Star size={24} strokeWidth={1.8} fill="currentColor" />, decimal: 1 },
  { value: 100, suffix: '%', label: 'Committed to Safer Living', icon: <ShieldCheck size={24} strokeWidth={1.8} />, decimal: 0 },
];

const serveCards: Array<{ title: string; text: string; button: string; icon: ReactNode; image: string; accent: string }> = [
  { title: 'Hostel Owners', text: 'Manage your properties, rooms, residents and operations — all from one platform.', button: 'Grow Your Hostel →', icon: <Building2 size={22} strokeWidth={2} />, image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=80', accent: 'blue' },
  { title: 'Students', text: 'Find your ideal stay, manage your room, pay rent, raise requests and more.', button: 'Find Your Home →', icon: <GraduationCap size={22} strokeWidth={2} />, image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80', accent: 'green' },
  { title: 'Wardens', text: 'Keep everything organized with easy tools for day-to-day hostel management.', button: 'Manage with Ease →', icon: <UserCheck size={22} strokeWidth={2} />, image: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=900&q=80', accent: 'purple' },
];

const benefits: Array<{ title: string; text: string; icon: ReactNode }> = [
  { title: 'Simpler Operations', text: 'Keep room, payment, and resident details running smoothly without extra stress.', icon: <CheckCircle2 size={22} strokeWidth={2} /> },
  { title: 'Faster Communication', text: 'Share updates, requests, and notices in one place so everyone stays informed.', icon: <MessageSquare size={22} strokeWidth={2} /> },
  { title: 'Better Experience', text: 'Create a welcoming, organized environment that supports growth and trust.', icon: <Sparkles size={22} strokeWidth={2} /> },
  { title: 'Stronger Community', text: 'Connect students, owners, and wardens around shared goals and daily peace of mind.', icon: <Users size={22} strokeWidth={2} /> },
];

export default function AboutPage() {
  const [visibleStats, setVisibleStats] = useState(false);
  const [animatedValues, setAnimatedValues] = useState<number[]>(new Array(stats.length).fill(0));
  const statTriggerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (mediaQuery.matches) {
      setVisibleStats(true);
      setAnimatedValues(stats.map((item) => item.value));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleStats(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    if (statTriggerRef.current) observer.observe(statTriggerRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visibleStats) return;

    const duration = 1200;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;

      setAnimatedValues(
        stats.map((item) => {
          const raw = item.value * eased;
          const precision = item.decimal || 0;
          return Number(raw.toFixed(precision));
        })
      );

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    const frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visibleStats]);

  useEffect(() => {
    const revealItems = document.querySelectorAll('[data-reveal]');
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (mediaQuery.matches) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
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
      { threshold: 0.16 }
    );

    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="about-page">
      <header className="about-hero-shell">
        <div className="about-hero-inner">
          <div className="about-hero-copy" data-reveal>
            <span className="about-tag">
              <span className="about-tag-icon"><Info size={12} strokeWidth={2.5} /></span>
              About Us
            </span>
            <h1>
              More Than Just
              <span>Room Management</span>
            </h1>
            <p>
              HostelHub is a modern platform designed to make hostel living simple, organized, and worry-free for everyone — owners, students, and wardens.
            </p>

            <div className="about-value-row">
              {valueHighlights.map((item, index) => (
                <div key={item.title} className={`about-chip ${item.tone}`} style={{ animationDelay: `${index * 180}ms` }} data-reveal>
                  <span className="about-chip-mark"><Check size={12} strokeWidth={2.5} /></span>
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.text}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="about-hero-art" data-reveal>
            <div className="about-illustration-card">
              <div className="about-illustration-label">Better Living Better Tomorrow</div>
              <div className="about-illustration-media">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80"
                  alt="Students smiling outside a hostel"
                />
              </div>
              <div className="about-floating-note about-floating-note-top">Better<br />Stays<br />Brighter<br />Futures</div>
              <div className="about-floating-note about-floating-note-right">A Comfortable<br />Place to Live<br />A Brighter<br />Future to Build</div>
            </div>
          </div>
        </div>
      </header>

      <main className="about-main">
        <section className="about-intro">
          <p>
            We believe that a comfortable and well-managed living space creates a better learning, working, and living experience.
          </p>
        </section>

        <section className="about-purpose-grid">
          {purposeCards.map((card, index) => (
            <article key={card.id} className="about-purpose-card" data-reveal style={{ transitionDelay: `${index * 120}ms` }}>
              <div className={`about-icon-wrap ${card.tone}`}>
                <span>{card.icon}</span>
              </div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </section>

        <section className="about-community-block">
          <div className="about-section-title center" data-reveal>
            <h2>Trusted by a Growing Community</h2>
            <p>Join thousands of students, owners, and wardens who rely on HostelHub every day.</p>
          </div>

          <div ref={statTriggerRef} className="about-stat-grid">
            {stats.map((stat, index) => (
              <div key={stat.label} className="about-stat-card" data-reveal style={{ transitionDelay: `${index * 120}ms` }}>
                <div className="about-stat-icon" aria-hidden="true">{stat.icon}</div>
                <div className="about-stat-value">
                  {index === 2 ? animatedValues[index].toFixed(1) : Math.round(animatedValues[index])}
                  {stat.suffix}
                </div>
                <div className="about-stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="about-serve-block">
          <div className="about-section-title center" data-reveal>
            <h2>Who We Serve</h2>
            <p>HostelHub is built for everyone in the hostel community.</p>
          </div>

          <div className="about-serve-grid">
            {serveCards.map((card, index) => (
              <article key={card.title} className={`about-serve-card ${card.accent}`} data-reveal style={{ transitionDelay: `${index * 150}ms` }}>
                <div className="about-serve-portrait">
                  <img src={card.image} alt={card.title} />
                </div>
                <div className="about-serve-body">
                  <div className="about-serve-icon">{card.icon}</div>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                  <Link to={card.title === 'Students' ? '/hostels' : '/login'} className="about-card-button">{card.button}</Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="about-benefits-block">
          <div className="about-section-title center" data-reveal>
            <h2>Why HostelHub</h2>
            <p>HostelHub is built for everyone in the hostel community.</p>
          </div>

          <div className="about-benefits-grid">
            {benefits.map((benefit, index) => (
              <article key={benefit.title} className="about-benefit-card" data-reveal style={{ transitionDelay: `${index * 120}ms` }}>
                <div className="about-benefit-icon">{benefit.icon}</div>
                <h3>{benefit.title}</h3>
                <p>{benefit.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-cta" data-reveal>
          <div className="about-cta-copy">
            <p className="about-cta-tag">Be a Part of a Better Living Experience</p>
            <h2>Be a Part of a Better Living Experience</h2>
            <p>Whether you&apos;re a student looking for a place to stay or a hostel owner ready to go digital — HostelHub is here for you.</p>
          </div>

          <div className="about-cta-actions">
            <Link to="/signup" className="about-primary-btn">Get Started Today</Link>
            <a href="mailto:hello@hostelhub.com" className="about-secondary-btn">Contact Us</a>
          </div>
        </section>
      </main>
    </div>
  );
}
