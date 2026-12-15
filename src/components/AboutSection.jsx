import { motion } from 'framer-motion';
import { Clapperboard, Crosshair, Flame, Gamepad2, Scissors, Smartphone } from 'lucide-react';

const PILLARS = [
  {
    title: 'Gaming Content',
    description:
      'High-intensity gaming sessions packed with competitive action, sharp decision-making, and entertaining creator energy.',
    icon: Gamepad2,
    accent: 'from-purple-500 to-cyan-400',
    glow: 'group-hover:shadow-[0_0_25px_rgba(168,85,247,0.35)]',
  },
  {
    title: 'Gameplay Highlights',
    description:
      'Clutch moments, squad wipes, and peak plays captured in crisp fidelity so every decisive second stands out.',
    icon: Crosshair,
    accent: 'from-cyan-400 to-blue-500',
    glow: 'group-hover:shadow-[0_0_25px_rgba(0,212,255,0.35)]',
  },
  {
    title: 'Cinematic Edits',
    description:
      'Atmospheric color grading, dramatic pacing, and seamless camera transitions that transform raw footage into cinema.',
    icon: Clapperboard,
    accent: 'from-rose-500 to-purple-500',
    glow: 'group-hover:shadow-[0_0_25px_rgba(255,46,76,0.35)]',
  },
  {
    title: 'Creative Video Editing',
    description:
      'Custom sound design, velocity curves, motion graphics, and stylized visual storytelling tailored to each track.',
    icon: Scissors,
    accent: 'from-purple-500 to-rose-500',
    glow: 'group-hover:shadow-[0_0_25px_rgba(168,85,247,0.35)]',
  },
  {
    title: 'Gaming Montages',
    description:
      'Beat-synced montage sequences built around high-impact drops, fluid speed ramps, and electrifying VFX.',
    icon: Flame,
    accent: 'from-rose-500 to-cyan-400',
    glow: 'group-hover:shadow-[0_0_25px_rgba(255,46,76,0.35)]',
  },
  {
    title: 'Short-Form Gaming Videos',
    description:
      'Scroll-stopping vertical YouTube Shorts and Instagram Reels engineered for maximum punch in seconds.',
    icon: Smartphone,
    accent: 'from-cyan-400 to-purple-500',
    glow: 'group-hover:shadow-[0_0_25px_rgba(0,212,255,0.35)]',
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="relative px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="font-heading inline-block rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
            About My Channel
          </span>
          <h2 className="font-display mt-4 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
            Where Gameplay Meets{' '}
            <span className="neon-gradient-text">Visual Craft</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            <strong className="text-white">MP GAMING EDITZ</strong> is a creative
            hub dedicated to next-level gaming entertainment and dynamic video
            editing—blending competitive skill with rhythmic cuts, atmospheric
            color grading, and high-impact effects.
          </p>
        </motion.div>

        {/* 6 Pillars Grid */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className="glass-card glass-card-hover group relative overflow-hidden rounded-2xl p-6"
              >
                {/* Top Accent Line */}
                <div
                  className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${item.accent} opacity-75 transition-opacity group-hover:opacity-100`}
                />

                <div
                  className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} p-[1px] ${item.glow} transition-shadow`}
                >
                  <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#0b0c16]">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                </div>

                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
