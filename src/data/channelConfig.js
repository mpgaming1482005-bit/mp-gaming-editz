import gamingPoster from '../assets/gallery/gaming-battle-arena.jpg';
import editingPoster from '../assets/gallery/editing-timeline-studio.jpg';

export const BRAND_INFO = {
  name: 'MP GAMING EDITZ',
  tagline: 'GAMING IS AN ART. EDITING IS MY PASSION.',
  youtubeUrl: 'https://www.youtube.com/@mpgamingeditz2005',
  youtubeChannelId: 'UCnKKbAEsYtap5xW520-NA0Q',
  instagramUrl: 'https://www.instagram.com/_mp_gaming_editz_0_0/',
  instagramHandle: '@_mp_gaming_editz_0_0',
};

export const BACKGROUND_VIDEOS = [
  {
    id: 'gaming-bg',
    label: 'Gaming Setup',
    src: `${import.meta.env.BASE_URL}videos/gaming-bg.mp4`,
    poster: gamingPoster,
  },
  {
    id: 'editing-bg',
    label: 'Video Editing Studio',
    src: `${import.meta.env.BASE_URL}videos/editing-bg.mp4`,
    poster: editingPoster,
  },
];

export const FEED_SYNC_CONFIG = {
  // Optional: Add a YouTube Data API v3 key for static hosting auto-sync.
  // In local Vite dev/preview, /api/youtube-feed syncs automatically without an API key.
  youtubeApiKey: '',
  // Optional: Add an Instagram Graph API long-lived token for automatic Reel & Post sync on upload.
  instagramAccessToken: '',
};

export const CONTACT_CONFIG = {
  // Add your real business email here when ready (e.g. 'contact@yourdomain.com').
  // Leave blank to avoid displaying any placeholder email.
  email: '',
  // Optional: Paste a Formspree or Web3Forms endpoint URL to deliver contact form messages directly.
  formEndpoint: '',
  availabilityLabel:
    'Open for gaming collaborations, montage requests, reels, and creative video editing inquiries.',
};

/**
 * Verified real uploads from https://www.youtube.com/@mpgamingeditz2005
 * Ordered from most recently uploaded to oldest; also used as fallback when offline.
 * Live sync automatically refreshes both Videos and Shorts when you upload new content.
 */
export const YOUTUBE_VIDEOS = [
  {
    id: 'YfEtI6fb9ww',
    title: '#2026life#trendingshorts #sadstatus #whatsappstatus',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.3K views',
    viewsCount: 1300,
  },
  {
    id: 'AoyQA7BxCuc',
    title: '🏖️🌊🥰 #trendingshorts #mindrelaxing #sadstatus #whatsappstatus',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.2K views',
    viewsCount: 1200,
  },
  {
    id: 'X3uiPCgXKsE',
    title: '#trending #vote #tvk #tvkvijay #politics #thalapathyvijay #viral',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '2.7K views',
    viewsCount: 2700,
  },
  {
    id: '7NM47qguBk8',
    title: '#nature #love #trending #naturephotography #salem #pecocke',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.2K views',
    viewsCount: 1200,
  },
  {
    id: '_gec4h5uNXM',
    title: '#trending #ammanthiruvizha #temple #mariyammamuthumariyamma #viral',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.3K views',
    viewsCount: 1300,
  },
  {
    id: 'QZ4WNjNx-9Y',
    title: '#hometown #salem #naturephotography #valapady #trending #native #vairal #funny #entertainment',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '416 views',
    viewsCount: 416,
  },
  {
    id: 'hZKbj9PKNHQ',
    title: '#tvk#trending#vijay#thalapathy#viral#vetpalar#tamilagavettrikazhagam ❤️💛❤️',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.5K views',
    viewsCount: 1500,
  },
  {
    id: 's0gD4MsrGH4',
    title: '#justweboys#trending#friendship#hostellife#friendsforever#roommates',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.3K views',
    viewsCount: 1300,
  },
  {
    id: 'Pb2nJ1xEouQ',
    title: '#annathagachi #trending #anna #thagachi #annathagachiwhatsappstatus',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.2K views',
    viewsCount: 1200,
  },
  {
    id: '5ZGtQ3NUuKg',
    title: '#trending #fun #entertainment #event #vaagai2k26 #vsbeckarur #vairal #friendship #college',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.5K views',
    viewsCount: 1500,
  },
  {
    id: 'Jlg_GdCB8Do',
    title: '#vsbeckarur #vaagai2k26 #trending #entertainment #event #vsbpayaluga #fun #everyone',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.8K views',
    viewsCount: 1800,
  },
  {
    id: 'oVaGW5SwJak',
    title: '#vsbeckarur #vaagai2k26 #trending #entertainment #event #karur',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.3K views',
    viewsCount: 1300,
  },
  {
    id: '6HOHOb4GPwQ',
    title: "Already accepted everything but sometimes it's still hurting 👀💔🥺#breakup #trending #whatsappstatus",
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.9K views',
    viewsCount: 1900,
  },
  {
    id: 'mGg47VSDQQY',
    title: 'kadhal... 👀💔🥺#kadhal #breakup #whatsappstatus #trending',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '270 views',
    viewsCount: 270,
  },
  {
    id: 'DfR-LwxftD4',
    title: 'Alagana oru ninaiu #trending #whatsappstatus #sad',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '154 views',
    viewsCount: 154,
  },
  {
    id: 'y0_c9BtvUHs',
    title: 'manasa yadi norukkura #sad #blackscreen #whatsappstatus #breakup #albumsong #trending #onesidelove',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '142 views',
    viewsCount: 142,
  },
  {
    id: 'vs5bkTU1GIo',
    title: 'manasa yadi norukkura #albumsong #blackscreen #lyricvideo #whatsappstatus #trending #broken #breakup',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '319 views',
    viewsCount: 319,
  },
  {
    id: '7WOTe078p9s',
    title: '#mvlove #blackscreen #whatsapp #trending #amaran #sivakarthikeyan #saipallavi #love',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '173 views',
    viewsCount: 173,
  },
  {
    id: 'ZbNBCqM-Je8',
    title: 'pesadi rathiye rathiye #kadhalan #urvashi',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '4K views',
    viewsCount: 4000,
  },
  {
    id: '3r12P1SlCOg',
    title: 'pesadi rathiye rathiye #kadhalan #urvashi',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '984 views',
    viewsCount: 984,
  },
  {
    id: 'ik91C-0C8M8',
    title: '🙏📿#karuppusamysongwhatsappstatustamil',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '85 views',
    viewsCount: 85,
  },
  {
    id: '3n-Zn3dqm6w',
    title: '#mm love 💕# black screen',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '232 views',
    viewsCount: 232,
  },
  {
    id: 'mX2kNiAT1pg',
    title: 'thalapathy Vijay birthday WhatsApp status tamil 🎉#thalapathy',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '2K views',
    viewsCount: 2000,
  },
  {
    id: 'bns_LHuWniA',
    title: 'thalapathy Vijay birthday WhatsApp status#thalapathy',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '26K views',
    viewsCount: 26000,
  },
  {
    id: 'ISerQYVSDJ8',
    title: 'ithayathai niruthinal song WhatsApp status',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '1.5K views',
    viewsCount: 1500,
  },
  {
    id: '4knKfwOdauY',
    title: 'love 💕',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '382 views',
    viewsCount: 382,
  },
  {
    id: '8sgLg0PPix8',
    title: 'premkumar name whatsapp status',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '5K views',
    viewsCount: 5000,
  },
  {
    id: 'W2P67zlvIIA',
    title: 'pk letter / love whatsapp status',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '2.8K views',
    viewsCount: 2800,
  },
  {
    id: 'WsIl3ArF2uk',
    title: 'muniyappan whatsapp status in tamil',
    category: 'YouTube Short',
    isShort: true,
    viewsLabel: '492 views',
    viewsCount: 492,
  },
];

/**
 * Add your Instagram Reels and Posts here manually, OR connect
 * `FEED_SYNC_CONFIG.instagramAccessToken` for automatic updates when you upload.
 * kind: 'reel' | 'post'
 */
export const INSTAGRAM_ITEMS = [];
