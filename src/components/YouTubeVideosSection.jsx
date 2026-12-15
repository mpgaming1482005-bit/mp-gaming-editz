import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  Film,
  Flame,
  Play,
  Plus,
  RefreshCw,
  Smartphone,
  Trash2,
  TrendingUp,
  X,
  Youtube,
} from 'lucide-react';

const STORAGE_KEY = 'mp_gaming_editz_youtube_videos_v1';

export function extractYouTubeId(input) {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return { id: trimmed, detectedShort: null };
  }

  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtu.be')) {
      return { id: url.pathname.replace('/', '').slice(0, 11), detectedShort: false };
    }
    if (url.searchParams.get('v')) {
      return { id: url.searchParams.get('v').slice(0, 11), detectedShort: false };
    }
    const shortsMatch = url.pathname.match(/\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return { id: shortsMatch[1], detectedShort: true };
    const embedMatch = url.pathname.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch) return { id: embedMatch[1], detectedShort: false };
  } catch {
    const match = trimmed.match(/([a-zA-Z0-9_-]{11})/);
    if (match) return { id: match[1], detectedShort: null };
  }
  return null;
}

function formatCompactViews(count) {
  if (!count || Number.isNaN(count)) return '';
  if (count >= 1000000) return `${(count / 1000000).toFixed(1).replace(/\.0$/, '')}M views`;
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}K views`;
  return `${count} views`;
}

export default function YouTubeVideosSection({ brand, syncConfig, initialVideos }) {
  const [liveItems, setLiveItems] = useState(initialVideos);
  const [syncStatus, setSyncStatus] = useState('syncing');
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const [contentType, setContentType] = useState('shorts'); // 'shorts' | 'videos'
  const [sortMode, setSortMode] = useState('recent'); // 'recent' | 'highest'
  const [showAll, setShowAll] = useState(false);

  const [customItems, setCustomItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showManager, setShowManager] = useState(false);
  const [videoInput, setVideoInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [manualType, setManualType] = useState('short'); // 'short' | 'video'
  const [formError, setFormError] = useState('');
  const [activeVideo, setActiveVideo] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [customItems]);

  const syncYouTubeFeed = useCallback(
    async (forceRefresh = false) => {
      setSyncStatus('syncing');
      try {
        const res = await fetch(
          `/api/youtube-feed${forceRefresh ? '?refresh=1' : ''}`
        );
        if (res.ok) {
          const payload = await res.json();
          if (Array.isArray(payload.videos) && payload.videos.length > 0) {
            setLiveItems(payload.videos);
            setSyncStatus('live');
            setLastSyncedAt(payload.syncedAt || new Date().toISOString());
            return;
          }
        }
      } catch {
        // Fallback to static synced feed JSON, API key, or verified snapshot
      }

      try {
        const staticRes = await fetch(
          `${import.meta.env.BASE_URL}youtube-feed.json`,
          { cache: 'no-store' }
        );
        if (staticRes.ok) {
          const staticPayload = await staticRes.json();
          if (Array.isArray(staticPayload.videos) && staticPayload.videos.length > 0) {
            setLiveItems(staticPayload.videos);
            setSyncStatus('live');
            setLastSyncedAt(staticPayload.syncedAt || new Date().toISOString());
            return;
          }
        }
      } catch {
        // Fallback to API key or verified snapshot
      }

      if (syncConfig?.youtubeApiKey && brand.youtubeChannelId) {
        try {
          const searchRes = await fetch(
            `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${brand.youtubeChannelId}&maxResults=25&order=date&type=video&key=${syncConfig.youtubeApiKey}`
          );
          if (searchRes.ok) {
            const searchJson = await searchRes.json();
            const ids = (searchJson.items || [])
              .map((item) => item.id?.videoId)
              .filter(Boolean);
            if (ids.length > 0) {
              const statsRes = await fetch(
                `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${ids.join(',')}&key=${syncConfig.youtubeApiKey}`
              );
              if (statsRes.ok) {
                const statsJson = await statsRes.json();
                const mapped = (statsJson.items || []).map((v) => {
                  const viewsCount = Number(v.statistics?.viewCount || 0);
                  return {
                    id: v.id,
                    title: v.snippet?.title || 'YouTube Video',
                    category: 'YouTube Video',
                    isShort: false,
                    viewsCount,
                    viewsLabel: formatCompactViews(viewsCount),
                  };
                });
                if (mapped.length > 0) {
                  setLiveItems(mapped);
                  setSyncStatus('live');
                  setLastSyncedAt(new Date().toISOString());
                  return;
                }
              }
            }
          }
        } catch {
          // Fall through to snapshot
        }
      }

      setSyncStatus('snapshot');
    },
    [brand.youtubeChannelId, syncConfig?.youtubeApiKey]
  );

  useEffect(() => {
    syncYouTubeFeed(false);
  }, [syncYouTubeFeed]);

  const allItems = useMemo(() => {
    const merged = [...customItems, ...liveItems];
    const seen = new Set();
    return merged.filter((v) => {
      if (seen.has(v.id)) return false;
      seen.add(v.id);
      return true;
    });
  }, [customItems, liveItems]);

  const shortsList = useMemo(
    () => allItems.filter((item) => Boolean(item.isShort)),
    [allItems]
  );
  const videosList = useMemo(
    () => allItems.filter((item) => !item.isShort),
    [allItems]
  );

  const activeList = contentType === 'shorts' ? shortsList : videosList;

  const latestItem = activeList[0] || null;
  const highestReachedItem = useMemo(() => {
    if (activeList.length === 0) return null;
    return [...activeList].sort(
      (a, b) => (b.viewsCount || 0) - (a.viewsCount || 0)
    )[0];
  }, [activeList]);

  const displayedItems = useMemo(() => {
    const list =
      sortMode === 'highest'
        ? [...activeList].sort(
            (a, b) => (b.viewsCount || 0) - (a.viewsCount || 0)
          )
        : activeList;
    return showAll ? list : list.slice(0, 6);
  }, [activeList, showAll, sortMode]);

  const handleAddVideo = (e) => {
    e.preventDefault();
    const parsed = extractYouTubeId(videoInput);
    if (!parsed) {
      setFormError('Enter a valid 11-character YouTube Video ID or YouTube URL.');
      return;
    }
    if (!titleInput.trim()) {
      setFormError('Please enter a title.');
      return;
    }
    if (allItems.some((v) => v.id === parsed.id)) {
      setFormError('This YouTube item is already listed.');
      return;
    }

    const isShort =
      parsed.detectedShort !== null ? parsed.detectedShort : manualType === 'short';

    setCustomItems((prev) => [
      {
        id: parsed.id,
        title: titleInput.trim(),
        category: isShort ? 'YouTube Short' : 'YouTube Video',
        isShort,
        viewsCount: 0,
        viewsLabel: 'New Upload',
        isLocal: true,
      },
      ...prev,
    ]);
    setContentType(isShort ? 'shorts' : 'videos');
    setVideoInput('');
    setTitleInput('');
    setFormError('');
  };

  const handleRemoveCustom = (id) => {
    setCustomItems((prev) => prev.filter((v) => v.id !== id));
  };

  const handleCopyConfig = async () => {
    const snippet = JSON.stringify(
      allItems.map(({ id, title, category, isShort, viewsLabel, viewsCount }) => ({
        id,
        title,
        category,
        isShort,
        viewsLabel,
        viewsCount,
      })),
      null,
      2
    );
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section id="videos" className="relative px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left"
        >
          <div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
              <span className="font-heading inline-flex items-center gap-2 rounded-full border border-rose-500/35 bg-rose-500/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.25em] text-rose-300">
                <Youtube className="h-3.5 w-3.5" />
                YouTube Channel
              </span>
              <span
                className={`font-heading inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                  syncStatus === 'live'
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-cyan-400/35 bg-cyan-500/10 text-cyan-300'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    syncStatus === 'live'
                      ? 'animate-pulse bg-emerald-400'
                      : 'bg-cyan-400'
                  }`}
                />
                {syncStatus === 'live'
                  ? 'Auto-Synced Live'
                  : syncStatus === 'syncing'
                    ? 'Syncing Channel...'
                    : 'Verified Channel Feed'}
              </span>
            </div>

            <h2 className="font-display mt-4 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
              YouTube <span className="neon-gradient-text">Shorts &amp; Videos</span>
            </h2>
            <p className="mt-3 max-w-2xl text-base text-slate-300">
              Separately organized Shorts and full Videos from{' '}
              <span className="font-semibold text-white">@mpgamingeditz2005</span>
              {lastSyncedAt && (
                <span className="text-slate-400">
                  {' '}
                  · Synced {new Date(lastSyncedAt).toLocaleTimeString()}
                </span>
              )}
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => syncYouTubeFeed(true)}
              disabled={syncStatus === 'syncing'}
              className="btn-neon-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 font-heading text-xs font-bold uppercase tracking-wider text-slate-100 disabled:opacity-60 sm:text-sm"
            >
              <RefreshCw
                className={`h-4 w-4 text-cyan-400 ${
                  syncStatus === 'syncing' ? 'animate-spin' : ''
                }`}
              />
              <span>Refresh Feed</span>
            </button>

            <button
              type="button"
              onClick={() => setShowManager((prev) => !prev)}
              className="btn-neon-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 font-heading text-xs font-bold uppercase tracking-wider text-slate-100 sm:text-sm"
            >
              <Plus className="h-4 w-4 text-purple-400" />
              <span>{showManager ? 'Hide Manager' : 'Add Video / Short'}</span>
            </button>

            <a
              href={brand.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-neon-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-white sm:text-sm"
            >
              <span>WATCH MORE</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </motion.div>

        {/* Separate Platform Type Switcher: YouTube Shorts vs YouTube Videos */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div
            role="tablist"
            aria-label="Separate YouTube Shorts and Videos"
            className="flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              role="tab"
              aria-selected={contentType === 'shorts'}
              onClick={() => {
                setContentType('shorts');
                setShowAll(false);
              }}
              className={`font-heading inline-flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-bold uppercase tracking-wider transition-all ${
                contentType === 'shorts'
                  ? 'btn-neon-primary text-white'
                  : 'border border-white/15 bg-[#0d0f1a]/80 text-slate-300 hover:border-cyan-400/50 hover:text-white'
              }`}
            >
              <Smartphone className="h-4 w-4" />
              <span>YouTube Shorts</span>
              <span className="rounded-md bg-black/35 px-2 py-0.5 text-xs">
                {shortsList.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={contentType === 'videos'}
              onClick={() => {
                setContentType('videos');
                setShowAll(false);
              }}
              className={`font-heading inline-flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-bold uppercase tracking-wider transition-all ${
                contentType === 'videos'
                  ? 'btn-neon-primary text-white'
                  : 'border border-white/15 bg-[#0d0f1a]/80 text-slate-300 hover:border-cyan-400/50 hover:text-white'
              }`}
            >
              <Film className="h-4 w-4" />
              <span>YouTube Videos</span>
              <span className="rounded-md bg-black/35 px-2 py-0.5 text-xs">
                {videosList.length}
              </span>
            </button>
          </div>

          {activeList.length > 0 && (
            <div
              role="tablist"
              aria-label="Sort YouTube items"
              className="flex flex-wrap items-center gap-2.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={sortMode === 'recent'}
                onClick={() => setSortMode('recent')}
                className={`font-heading inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all sm:text-sm ${
                  sortMode === 'recent'
                    ? 'border border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                    : 'border border-white/10 bg-[#0d0f1a]/80 text-slate-300 hover:border-cyan-400/45 hover:text-white'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>Recently Uploaded</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={sortMode === 'highest'}
                onClick={() => setSortMode('highest')}
                className={`font-heading inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all sm:text-sm ${
                  sortMode === 'highest'
                    ? 'border border-rose-400/60 bg-rose-500/20 text-rose-200'
                    : 'border border-white/10 bg-[#0d0f1a]/80 text-slate-300 hover:border-rose-400/45 hover:text-white'
                }`}
              >
                <TrendingUp className="h-4 w-4" />
                <span>Highest Reached</span>
              </button>
            </div>
          )}
        </div>

        {/* Manual Video / Short Adder Drawer */}
        <AnimatePresence>
          {showManager && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="glass-card mt-6 rounded-2xl border border-cyan-400/30 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="font-display text-base font-bold uppercase tracking-wide text-white">
                      Manual YouTube Video / Short Manager
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">
                      New uploads sync automatically via{' '}
                      <code className="text-cyan-300">/api/youtube-feed</code>. You can
                      also paste any YouTube Short or Video URL below.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyConfig}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400/50"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copied JSON' : 'Copy Config JSON'}</span>
                  </button>
                </div>

                <form onSubmit={handleAddVideo} className="mt-5 grid gap-4 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <label
                      htmlFor="yt-video-id"
                      className="font-heading mb-1 block text-xs font-bold uppercase tracking-wider text-slate-300"
                    >
                      YouTube URL or Video ID
                    </label>
                    <input
                      id="yt-video-id"
                      type="text"
                      value={videoInput}
                      onChange={(e) => setVideoInput(e.target.value)}
                      placeholder="https://youtube.com/shorts/... or /watch?v=..."
                      className="w-full rounded-xl border border-white/15 bg-[#090a12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label
                      htmlFor="yt-video-title"
                      className="font-heading mb-1 block text-xs font-bold uppercase tracking-wider text-slate-300"
                    >
                      Title
                    </label>
                    <input
                      id="yt-video-title"
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      placeholder="Enter video or Short title"
                      className="w-full rounded-xl border border-white/15 bg-[#090a12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label
                      htmlFor="yt-item-type"
                      className="font-heading mb-1 block text-xs font-bold uppercase tracking-wider text-slate-300"
                    >
                      Type
                    </label>
                    <select
                      id="yt-item-type"
                      value={manualType}
                      onChange={(e) => setManualType(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#090a12] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="short">YouTube Short</option>
                      <option value="video">YouTube Video</option>
                    </select>
                  </div>
                  <div className="flex items-end md:col-span-2">
                    <button
                      type="submit"
                      className="btn-neon-primary flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 font-heading text-sm font-bold uppercase tracking-wider text-white"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add</span>
                    </button>
                  </div>
                </form>

                {formError && (
                  <p className="mt-3 text-xs font-medium text-rose-400">{formError}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Tab Content */}
        {activeList.length > 0 ? (
          <>
            {/* Spotlight Row for active type (Shorts or Videos) */}
            {latestItem && highestReachedItem && (
              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <div className="glass-card glass-card-hover group relative overflow-hidden rounded-3xl border border-cyan-400/30 p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="font-heading inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
                      <Clock className="h-3.5 w-3.5" />
                      Latest {contentType === 'shorts' ? 'Short' : 'Video'}
                    </span>
                    {latestItem.viewsLabel && (
                      <span className="font-heading inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
                        <Eye className="h-3.5 w-3.5 text-cyan-400" />
                        {latestItem.viewsLabel}
                      </span>
                    )}
                  </div>

                  <div className="grid items-center gap-5 sm:grid-cols-12">
                    <button
                      type="button"
                      onClick={() => setActiveVideo(latestItem)}
                      className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black sm:col-span-6"
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${latestItem.id}/hqdefault.jpg`}
                        alt={latestItem.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/30" />
                      <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cyan-500/90 text-slate-950 shadow-[0_0_24px_rgba(0,212,255,0.6)] transition-transform group-hover:scale-110">
                        <Play className="ml-0.5 h-5 w-5 fill-slate-950" />
                      </span>
                    </button>

                    <div className="sm:col-span-6">
                      <p className="font-heading text-xs font-bold uppercase tracking-wider text-purple-300">
                        Recently Uploaded
                      </p>
                      <h3 className="font-display mt-1.5 line-clamp-2 text-lg font-bold text-white">
                        {latestItem.title}
                      </h3>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveVideo(latestItem)}
                          className="btn-neon-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-heading text-xs font-bold uppercase tracking-wider text-white"
                        >
                          <Play className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Watch Now</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass-card glass-card-hover group relative overflow-hidden rounded-3xl border border-rose-500/35 p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="font-heading inline-flex items-center gap-1.5 rounded-lg border border-rose-500/45 bg-rose-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-rose-300">
                      <Flame className="h-3.5 w-3.5" />
                      Highest Reached {contentType === 'shorts' ? 'Short' : 'Video'}
                    </span>
                    {highestReachedItem.viewsLabel && (
                      <span className="font-heading inline-flex items-center gap-1.5 rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-rose-200">
                        <TrendingUp className="h-3.5 w-3.5" />
                        {highestReachedItem.viewsLabel}
                      </span>
                    )}
                  </div>

                  <div className="grid items-center gap-5 sm:grid-cols-12">
                    <button
                      type="button"
                      onClick={() => setActiveVideo(highestReachedItem)}
                      className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black sm:col-span-6"
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${highestReachedItem.id}/hqdefault.jpg`}
                        alt={highestReachedItem.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/30" />
                      <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-rose-600/90 text-white shadow-[0_0_24px_rgba(255,46,76,0.65)] transition-transform group-hover:scale-110">
                        <Play className="ml-0.5 h-5 w-5 fill-white" />
                      </span>
                    </button>

                    <div className="sm:col-span-6">
                      <p className="font-heading text-xs font-bold uppercase tracking-wider text-rose-300">
                        #1 Top Reached
                      </p>
                      <h3 className="font-display mt-1.5 line-clamp-2 text-lg font-bold text-white">
                        {highestReachedItem.title}
                      </h3>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveVideo(highestReachedItem)}
                          className="btn-neon-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-heading text-xs font-bold uppercase tracking-wider text-white"
                        >
                          <Play className="h-3.5 w-3.5 fill-white" />
                          <span>Watch Top Hit</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Cards Grid */}
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {displayedItems.map((video, index) => (
                <motion.article
                  key={`${contentType}-${sortMode}-${video.id}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: (index % 6) * 0.04 }}
                  className="glass-card glass-card-hover group relative overflow-hidden rounded-2xl"
                >
                  <button
                    type="button"
                    onClick={() => setActiveVideo(video)}
                    aria-label={`Play ${video.title}`}
                    className="relative block aspect-video w-full overflow-hidden bg-black text-left focus:outline-none"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                      alt={video.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06060b] via-black/30 to-transparent opacity-80 transition-opacity group-hover:opacity-65" />

                    <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-rose-600/90 text-white shadow-[0_0_28px_rgba(255,46,76,0.65)] transition-transform duration-300 group-hover:scale-110">
                      <Play className="ml-0.5 h-6 w-6 fill-white" />
                    </span>

                    <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                      <span className="font-heading rounded-lg border border-white/15 bg-black/75 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300 backdrop-blur-md">
                        {sortMode === 'highest'
                          ? `#${index + 1} Top Reach`
                          : index === 0
                            ? 'Latest Upload'
                            : video.isShort
                              ? 'Short'
                              : 'Video'}
                      </span>

                      {video.viewsLabel && (
                        <span className="font-heading inline-flex items-center gap-1 rounded-lg border border-rose-400/35 bg-black/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-200 backdrop-blur-md">
                          <Eye className="h-3 w-3 text-rose-400" />
                          {video.viewsLabel}
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="flex items-start justify-between gap-3 p-5">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display line-clamp-2 text-sm font-bold leading-snug text-white sm:text-base">
                        {video.title}
                      </h3>
                      <div className="mt-3 flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setActiveVideo(video)}
                          className="font-heading inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300 transition hover:text-white"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>Play Embedded</span>
                        </button>
                        <a
                          href={
                            video.isShort
                              ? `https://www.youtube.com/shorts/${video.id}`
                              : `https://www.youtube.com/watch?v=${video.id}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-heading inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-400 transition hover:text-rose-300"
                        >
                          <span>Open</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>

                    {video.isLocal && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCustom(video.id)}
                        aria-label={`Remove ${video.title}`}
                        className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-rose-500/50 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>

            {activeList.length > 6 && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="btn-neon-secondary rounded-xl px-7 py-3 font-heading text-sm font-bold uppercase tracking-wider text-white"
                >
                  {showAll
                    ? 'Show Top 6 Only'
                    : `Show All ${activeList.length} ${contentType === 'shorts' ? 'Shorts' : 'Videos'}`}
                </button>
              </div>
            )}
          </>
        ) : (
          /* Honest Empty State for YouTube Videos tab when only Shorts exist */
          <div className="glass-card mt-8 rounded-3xl border border-white/10 p-8">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <span className="font-heading inline-flex items-center gap-2 rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <Film className="h-3.5 w-3.5" />
                  YouTube Full Videos (@mpgamingeditz2005/videos)
                </span>
                <h3 className="font-display mt-3 text-xl font-bold uppercase text-white">
                  No Long-Form Videos Uploaded Yet
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                  Your channel currently has <strong className="text-white">{shortsList.length} Shorts</strong> and
                  no standard horizontal videos under <code className="text-cyan-300">/videos</code>.
                  As soon as you upload a full-length video on YouTube, live sync will
                  automatically display it here!
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setContentType('shorts')}
                  className="btn-neon-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-heading text-xs font-bold uppercase tracking-wider text-white"
                >
                  <Smartphone className="h-4 w-4" />
                  <span>View {shortsList.length} Shorts</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setManualType('video');
                    setShowManager(true);
                  }}
                  className="btn-neon-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-heading text-xs font-bold uppercase tracking-wider text-white"
                >
                  <Plus className="h-4 w-4 text-cyan-400" />
                  <span>Add Video Link</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Embedded YouTube Player Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveVideo(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card relative w-full max-w-4xl overflow-hidden rounded-2xl border border-cyan-400/35"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                <div className="min-w-0 pr-4">
                  <h3 className="font-display truncate text-sm font-bold uppercase text-white sm:text-base">
                    {activeVideo.title}
                  </h3>
                  {activeVideo.viewsLabel && (
                    <p className="font-heading text-xs font-semibold uppercase tracking-wider text-rose-300">
                      {activeVideo.viewsLabel}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video player"
                  className="rounded-lg border border-white/15 p-1.5 text-slate-300 transition hover:border-rose-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="aspect-video w-full bg-black">
                <iframe
                  title={activeVideo.title}
                  src={`https://www.youtube.com/embed/${activeVideo.id}?autoplay=1&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
