import { motion } from 'framer-motion';
import { ArrowUpRight, Bell, Instagram, Sparkles, Youtube } from 'lucide-react';

export default function SocialSection({ brand }) {
  return (
    <section id="social" className="relative px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <span className="font-heading inline-flex items-center gap-2 rounded-full border border-purple-500/35 bg-purple-950/35 px-4 py-1 text-xs font-bold uppercase tracking-[0.25em] text-purple-200">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            Connect With The Channel
          </span>
          <h2 className="font-display mt-4 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
            Join The <span className="neon-gradient-text">MP GAMING EDITZ</span> Community
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            Stay locked in for fresh gaming uploads, creative montages, trending
            reels, and behind-the-scenes edits across our official platforms.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {/* YouTube Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55 }}
            className="glass-card glass-card-hover group relative overflow-hidden rounded-3xl p-8"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-rose-600/20 blur-3xl transition-opacity duration-300 group-hover:opacity-100" />

            <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-500/45 bg-rose-500/15 shadow-[0_0_28px_rgba(255,46,76,0.35)] transition-transform duration-300 group-hover:scale-110">
                  <Youtube className="h-8 w-8 text-rose-400" />
                </div>
                <div>
                  <span className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-rose-300">
                    Official YouTube
                  </span>
                  <h3 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
                    @mpgamingeditz2005
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    Full videos, gaming montages, cinematic edits &amp; Shorts
                  </p>
                </div>
              </div>
            </div>

            <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <span className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-400">
                Turn on notifications for new drops
              </span>
              <a
                href={brand.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-neon-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-white sm:text-sm"
              >
                <Bell className="h-4 w-4" />
                <span>SUBSCRIBE</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>

          {/* Instagram Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55 }}
            className="glass-card glass-card-hover group relative overflow-hidden rounded-3xl p-8"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-purple-600/25 blur-3xl transition-opacity duration-300 group-hover:opacity-100" />

            <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-500/45 bg-gradient-to-br from-purple-500/20 via-rose-500/20 to-cyan-500/20 shadow-[0_0_28px_rgba(168,85,247,0.38)] transition-transform duration-300 group-hover:scale-110">
                  <Instagram className="h-8 w-8 text-purple-300" />
                </div>
                <div>
                  <span className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
                    Official Instagram
                  </span>
                  <h3 className="font-display mt-1 text-lg font-bold text-white sm:text-xl">
                    @_mp_gaming_editz_0_0
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    Trending reels, edit previews, &amp; daily creator updates
                  </p>
                </div>
              </div>
            </div>

            <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <span className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-400">
                DM for collaborations &amp; edits
              </span>
              <a
                href={brand.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-neon-secondary inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-white sm:text-sm"
              >
                <Instagram className="h-4 w-4 text-rose-400" />
                <span>FOLLOW</span>
                <ArrowUpRight className="h-4 w-4 text-cyan-300" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
