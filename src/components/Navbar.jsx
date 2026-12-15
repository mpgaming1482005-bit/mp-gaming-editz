import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Youtube } from 'lucide-react';
import logoImg from '../assets/mp-gaming-logo.png';

const NAV_ITEMS = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Videos', href: '#videos', id: 'videos' },
  { label: 'Instagram', href: '#instagram-reels', id: 'instagram-reels' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

export default function Navbar({ youtubeUrl }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const scrollPos = window.scrollY + 140;
      for (let i = NAV_ITEMS.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(NAV_ITEMS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(NAV_ITEMS[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#07070e]/85 shadow-[0_10px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl'
          : 'border-b border-transparent bg-[#06060b]/55 backdrop-blur-md'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, '#home')}
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-purple-500/35 bg-[#0e101c] p-1 shadow-[0_0_18px_rgba(168,85,247,0.3)] transition-transform duration-300 group-hover:scale-105 group-hover:border-cyan-400/60">
            <img
              src={logoImg}
              alt="MP GAMING EDITZ Logo"
              className="h-full w-full object-contain drop-shadow-[0_0_8px_rgba(0,212,255,0.45)]"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-sm font-extrabold tracking-wider text-white sm:text-base">
              MP GAMING <span className="text-cyan-400">EDITZ</span>
            </span>
            <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em] text-purple-300/80">
              Gaming &amp; Visuals
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`relative rounded-lg px-3.5 py-2 font-heading text-sm font-semibold uppercase tracking-wider transition-colors duration-200 ${
                  isActive
                    ? 'text-cyan-300'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-purple-500 via-cyan-400 to-rose-500 shadow-[0_0_10px_rgba(0,212,255,0.8)]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </a>
            );
          })}
        </div>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-neon-primary hidden items-center gap-2 rounded-xl px-4 py-2 font-heading text-sm font-bold uppercase tracking-wider text-white sm:inline-flex"
          >
            <Youtube className="h-4 w-4" />
            <span>Subscribe</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-100 transition hover:border-cyan-400/50 hover:text-cyan-300 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/10 bg-[#090a13]/95 backdrop-blur-xl lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className={`block rounded-xl px-4 py-3 font-heading text-base font-semibold uppercase tracking-wider transition ${
                      isActive
                        ? 'border border-cyan-400/35 bg-cyan-500/10 text-cyan-300'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}

              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-neon-primary mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-heading text-sm font-bold uppercase tracking-wider text-white"
              >
                <Youtube className="h-4 w-4" />
                <span>Watch on YouTube</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
