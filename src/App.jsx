import ParticleBackground from './components/ParticleBackground';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import YouTubeVideosSection from './components/YouTubeVideosSection';
import InstagramReelsSection from './components/InstagramReelsSection';
import SocialSection from './components/SocialSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import {
  BRAND_INFO,
  CONTACT_CONFIG,
  FEED_SYNC_CONFIG,
  INSTAGRAM_ITEMS,
  YOUTUBE_VIDEOS,
} from './data/channelConfig';

export default function App() {
  return (
    <div className="relative min-h-screen bg-[#06060b] text-slate-100">
      <ParticleBackground />
      <Navbar youtubeUrl={BRAND_INFO.youtubeUrl} />

      <main className="relative z-10">
        <HeroSection brand={BRAND_INFO} />
        <AboutSection />
        <YouTubeVideosSection
          brand={BRAND_INFO}
          syncConfig={FEED_SYNC_CONFIG}
          initialVideos={YOUTUBE_VIDEOS}
        />
        <InstagramReelsSection
          brand={BRAND_INFO}
          syncConfig={FEED_SYNC_CONFIG}
          initialItems={INSTAGRAM_ITEMS}
        />
        <SocialSection brand={BRAND_INFO} />
        <ContactSection brand={BRAND_INFO} contact={CONTACT_CONFIG} />
      </main>

      <Footer brand={BRAND_INFO} />
    </div>
  );
}
