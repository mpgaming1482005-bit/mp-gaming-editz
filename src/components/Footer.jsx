import { Instagram, Youtube } from 'lucide-react';
import logoImg from '../assets/mp-gaming-logo.png';

const QUICK_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Videos', href: '#videos' },
  { label: 'Instagram', href: '#instagram-reels' },
  { label: 'Contact', href: '#contact' },
];

export default function Footer({ brand }) {
  const scrollTo = (e, href) => {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="relative border-t border-white/10 bg-[#05050a]/95 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          {/* Original Brand Logo & Tagline */}
          <div className="flex flex-col items-center gap-3 md:flex-row md:items-center">
            <img
              src={logoImg}
              alt="MP GAMING EDITZ Logo"
              className="h-14 w-14 object-contain drop-shadow-[0_0_16px_rgba(0,212,255,0.4)]"
            />
            <div className="text-center md:text-left">
              <p className="font-display text-base font-extrabold tracking-wider text-white">
                MP GAMING <span className="text-cyan-400">EDITZ</span>
              </p>
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                {brand.tagline}
              </p>
            </div>
          </div>

          {/* Quick Navigation */}
          <nav aria-label="Footer Navigation" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {QUICK_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => scrollTo(e, link.href)}
                className="font-heading text-sm font-semibold uppercase tracking-wider text-slate-400 transition hover:text-cyan-300"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Social Links */}
          <div className="flex items-center gap-3">
            <a
              href={brand.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="MP GAMING EDITZ on YouTube"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/10 text-rose-400 transition hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-[0_0_20px_rgba(255,46,76,0.45)]"
            >
              <Youtube className="h-5 w-5" />
            </a>
            <a
              href={brand.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="MP GAMING EDITZ on Instagram"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-500/35 bg-purple-500/10 text-purple-300 transition hover:-translate-y-0.5 hover:border-cyan-400 hover:text-cyan-300 hover:shadow-[0_0_20px_rgba(0,212,255,0.45)]"
            >
              <Instagram className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 text-center text-xs text-slate-400 sm:text-sm">
          © 2026 MP GAMING EDITZ. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
