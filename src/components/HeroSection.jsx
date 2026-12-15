import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Film, Gamepad2, Instagram, Sparkles, Youtube } from 'lucide-react';
import logoImg from '../assets/mp-gaming-logo.png';

export default function HeroSection({ brand }) {
  const [pointer, setPointer] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPointer({ x, y });
  };

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      className="relative flex min-h-[calc(100vh-4.5rem)] items-center overflow-hidden px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* Dynamic Mouse-Tracking Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(620px circle at ${pointer.x}% ${pointer.y}%, rgba(0, 212, 255, 0.12), rgba(168, 85, 247, 0.08) 40%, transparent 70%)`,
        }}
        aria-hidden="true"
      />

      {/* Cinematic Rim Glow Beams */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-purple-600/20 via-cyan-500/15 to-rose-500/20 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-12">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center lg:col-span-7 lg:text-left"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-500/40 bg-purple-950/35 px-4 py-1.5 backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <span className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-purple-200 sm:text-sm">
              Official Creator Hub
            </span>
          </div>

          <h1 className="font-display text-3xl font-black uppercase leading-[1.1] tracking-tight text-white sm:text-5xl xl:text-6xl">
            WELCOME TO{' '}
            <span className="neon-gradient-text block pt-1">
              MP GAMING EDITZ
            </span>
          </h1>

          <p className="font-heading mt-5 text-lg font-bold uppercase tracking-[0.14em] text-cyan-300 text-glow-blue sm:text-2xl">
            {brand.tagline}
          </p>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 lg:mx-0 sm:text-lg">
            Step into a high-voltage arena where clutch gameplay meets precision
            post-production. From adrenaline-fueled montages and beat-synced
            reels to cinematic visual effects, every frame is crafted to hit
            different.
          </p>

          {/* Feature Pills */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 sm:text-sm">
              <Gamepad2 className="h-4 w-4 text-purple-400" />
              Gameplay Highlights
            </span>
            <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 sm:text-sm">
              <Film className="h-4 w-4 text-cyan-400" />
              Cinematic Edits &amp; VFX
            </span>
          </div>

          {/* Primary Action Buttons */}
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
            <a
              href={brand.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-neon-primary inline-flex w-full items-center justify-center gap-2.5 rounded-xl px-7 py-4 font-display text-sm font-bold uppercase tracking-wider text-white sm:w-auto"
            >
              <Youtube className="h-5 w-5" />
              <span>WATCH ON YOUTUBE</span>
            </a>

            <a
              href={brand.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-neon-secondary inline-flex w-full items-center justify-center gap-2.5 rounded-xl px-7 py-4 font-display text-sm font-bold uppercase tracking-wider text-slate-100 sm:w-auto"
            >
              <Instagram className="h-5 w-5 text-rose-400" />
              <span>FOLLOW ON INSTAGRAM</span>
            </a>
          </div>
        </motion.div>

        {/* Right Showcase: Original Channel Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex items-center justify-center lg:col-span-5"
        >
          <div className="relative flex h-72 w-72 items-center justify-center sm:h-96 sm:w-96 lg:h-[26rem] lg:w-[26rem]">
            {/* Rotating Outer Neon Ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-full border border-dashed border-cyan-400/35"
              aria-hidden="true"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-4 rounded-full border border-purple-500/30"
              aria-hidden="true"
            />

            {/* Intense Neon Backdrop Glow */}
            <div
              className="absolute inset-6 rounded-full bg-gradient-to-tr from-rose-500/30 via-purple-600/30 to-cyan-400/30 blur-3xl"
              aria-hidden="true"
            />

            {/* Original Logo */}
            <motion.div
              animate={{ y: [-6, 6, -6] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 flex h-full w-full items-center justify-center p-4"
            >
              <img
                src={logoImg}
                alt="MP GAMING EDITZ Original Channel Emblem"
                className="max-h-full max-w-full object-contain drop-shadow-[0_0_32px_rgba(0,212,255,0.45)]"
              />
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }}
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        aria-label="Scroll to About section"
        className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1 text-slate-400 transition hover:text-cyan-300 sm:flex"
      >
        <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.25em]">
          Explore
        </span>
        <ChevronDown className="h-5 w-5" />
      </motion.a>
    </section>
  );
}
