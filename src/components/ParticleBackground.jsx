import { useEffect, useRef, useState } from 'react';
import { BACKGROUND_VIDEOS } from '../data/channelConfig';

const COLORS = [
  'rgba(168, 85, 247, 0.55)', // Neon Purple
  'rgba(0, 212, 255, 0.55)',  // Electric Blue
  'rgba(255, 46, 76, 0.48)',  // Crimson Red
];

export default function ParticleBackground() {
  const canvasRef = useRef(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Crossfade seamlessly between gaming and video-editing background clips
  useEffect(() => {
    if (reducedMotion || BACKGROUND_VIDEOS.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveVideoIndex((prev) => (prev + 1) % BACKGROUND_VIDEOS.length);
    }, 10000);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return undefined;

    const ctx = canvas.getContext('2d');
    let animationId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const particleCount = isMobile ? 22 : 46;

    const particles = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42 - 0.12,
      radius: Math.random() * 2 + 0.8,
      color: COLORS[i % COLORS.length],
      alpha: Math.random() * 0.55 + 0.25,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();

        if (!isMobile) {
          for (let j = i + 1; j < particles.length; j += 1) {
            const p2 = particles[j];
            const dx = p.x - p2.x;
            const dy = p.y - p2.y;
            const dist = Math.hypot(dx, dy);

            if (dist < 120) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = 'rgba(168, 85, 247, 0.12)';
              ctx.globalAlpha = (1 - dist / 120) * 0.4;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }
        }
      }

      ctx.globalAlpha = 1;
      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(animationId);
    };
  }, [reducedMotion]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#06060b]" aria-hidden="true">
      {/* Looping Gaming & Video Editing Background Videos */}
      {!reducedMotion ? (
        BACKGROUND_VIDEOS.map((clip, idx) => (
          <video
            key={clip.id}
            src={clip.src}
            poster={clip.poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              idx === activeVideoIndex ? 'opacity-30' : 'opacity-0'
            }`}
          />
        ))
      ) : (
        <img
          src={BACKGROUND_VIDEOS[0].poster}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
      )}

      {/* Dark Cinema Readability Scrim + Neon Color Wash */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#06060b]/85 via-[#06060b]/75 to-[#06060b]/95" />
      <div className="absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-purple-600/20 blur-[130px]" />
      <div className="absolute -right-32 top-1/4 h-[26rem] w-[26rem] rounded-full bg-cyan-500/15 blur-[130px]" />
      <div className="absolute bottom-0 left-1/3 h-[24rem] w-[24rem] rounded-full bg-rose-600/15 blur-[140px]" />
      <div className="cyber-grid absolute inset-0 opacity-35" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
