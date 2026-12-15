import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  Film,
  Image as ImageIcon,
  Instagram,
  KeyRound,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';

const IG_ITEMS_STORAGE_KEY = 'mp_gaming_editz_ig_items_v2';
const IG_TOKEN_STORAGE_KEY = 'mp_gaming_editz_ig_token_v1';

function extractInstagramItem(input) {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    const match = url.pathname.match(/\/(reel|reels|p)\/([A-Za-z0-9_-]+)/);
    if (match) {
      const kind = match[1] === 'p' ? 'post' : 'reel';
      const pathSegment = kind === 'post' ? 'p' : 'reel';
      const code = match[2];
      return {
        code,
        kind,
        permalink: `https://www.instagram.com/${pathSegment}/${code}/`,
        embedUrl: `https://www.instagram.com/${pathSegment}/${code}/embed`,
      };
    }
  } catch {
    if (/^[A-Za-z0-9_-]{6,20}$/.test(trimmed)) {
      return {
        code: trimmed,
        kind: null,
        permalink: `https://www.instagram.com/reel/${trimmed}/`,
        embedUrl: `https://www.instagram.com/reel/${trimmed}/embed`,
      };
    }
  }
  return null;
}

function parseReachInput(str) {
  const clean = (str || '').trim();
  if (!clean) return { reachLabel: '', reachCount: 0 };
  const m = clean.match(/([\d.,]+)\s*([KMB])?/i);
  if (!m) return { reachLabel: clean, reachCount: 0 };
  let val = parseFloat(m[1].replace(/,/g, ''));
  const suffix = (m[2] || '').toUpperCase();
  if (suffix === 'K') val *= 1000;
  if (suffix === 'M') val *= 1000000;
  if (suffix === 'B') val *= 1000000000;
  return {
    reachLabel: `${m[1]}${suffix} reach`,
    reachCount: Math.round(val),
  };
}

export default function InstagramReelsSection({
  brand,
  syncConfig,
  initialItems,
}) {
  const [token, setToken] = useState(() => {
    if (syncConfig?.instagramAccessToken) return syncConfig.instagramAccessToken;
    try {
      return localStorage.getItem(IG_TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [tokenDraft, setTokenDraft] = useState(token);
  const [syncedItems, setSyncedItems] = useState([]);
  const [syncState, setSyncState] = useState('idle');
  const [syncError, setSyncError] = useState('');

  const [customItems, setCustomItems] = useState(() => {
    try {
      const saved = localStorage.getItem(IG_ITEMS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [contentType, setContentType] = useState('reel'); // 'reel' | 'post'
  const [sortMode, setSortMode] = useState('recent'); // 'recent' | 'highest'
  const [panelMode, setPanelMode] = useState(null); // null | 'add' | 'token'
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [reachInput, setReachInput] = useState('');
  const [manualKind, setManualKind] = useState('reel');
  const [formError, setFormError] = useState('');
  const [activeItem, setActiveItem] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(IG_ITEMS_STORAGE_KEY, JSON.stringify(customItems));
    } catch {
      // Ignore storage error
    }
  }, [customItems]);

  const fetchInstagramMedia = useCallback(async (activeToken) => {
    if (!activeToken) return;
    setSyncState('syncing');
    setSyncError('');
    try {
      const url = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=24&access_token=${encodeURIComponent(activeToken)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Instagram Graph API rejected the token or request.');
      const json = await res.json();
      const mapped = (json.data || [])
        .filter((m) => m.permalink)
        .map((m) => {
          const parsed = extractInstagramItem(m.permalink);
          const kind =
            parsed?.kind || (m.media_type === 'VIDEO' ? 'reel' : 'post');
          const engagement = Number(m.like_count || 0) + Number(m.comments_count || 0);
          return {
            code: parsed?.code || m.id,
            kind,
            permalink: m.permalink,
            embedUrl:
              parsed?.embedUrl ||
              `https://www.instagram.com/${kind === 'post' ? 'p' : 'reel'}/${parsed?.code || m.id}/embed`,
            title: m.caption || (kind === 'reel' ? 'Instagram Reel' : 'Instagram Post'),
            thumbnailUrl: m.thumbnail_url || m.media_url || '',
            uploadedAt: m.timestamp || '',
            reachCount: engagement,
            reachLabel: engagement > 0 ? `${engagement} interactions` : 'Synced',
            isSynced: true,
          };
        });
      setSyncedItems(mapped);
      setSyncState('live');
    } catch (err) {
      setSyncState('error');
      setSyncError(
        err instanceof Error ? err.message : 'Unable to sync Instagram Graph API.'
      );
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchInstagramMedia(token);
    }
  }, [fetchInstagramMedia, token]);

  const allItems = useMemo(() => {
    const merged = [...customItems, ...syncedItems, ...initialItems];
    const seen = new Set();
    return merged.filter((item) => {
      const key = item.code || item.permalink;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [customItems, initialItems, syncedItems]);

  const reelsList = useMemo(
    () => allItems.filter((item) => item.kind !== 'post'),
    [allItems]
  );
  const postsList = useMemo(
    () => allItems.filter((item) => item.kind === 'post'),
    [allItems]
  );

  const activeList = contentType === 'reel' ? reelsList : postsList;

  const sortedList = useMemo(() => {
    if (sortMode === 'highest') {
      return [...activeList].sort((a, b) => (b.reachCount || 0) - (a.reachCount || 0));
    }
    return [...activeList].sort((a, b) => {
      const tA = a.uploadedAt ? Date.parse(a.uploadedAt) : 0;
      const tB = b.uploadedAt ? Date.parse(b.uploadedAt) : 0;
      return tB - tA;
    });
  }, [activeList, sortMode]);

  const handleAddItem = (e) => {
    e.preventDefault();
    const parsed = extractInstagramItem(urlInput);
    if (!parsed) {
      setFormError('Enter a valid Instagram Reel or Post URL (e.g. /reel/... or /p/...).');
      return;
    }
    if (!titleInput.trim()) {
      setFormError('Please enter a title or caption.');
      return;
    }
    if (allItems.some((r) => r.code === parsed.code)) {
      setFormError('This Instagram link is already listed.');
      return;
    }

    const kind = parsed.kind || manualKind;
    const pathSegment = kind === 'post' ? 'p' : 'reel';
    const { reachLabel, reachCount } = parseReachInput(reachInput);

    setCustomItems((prev) => [
      {
        code: parsed.code,
        kind,
        permalink: `https://www.instagram.com/${pathSegment}/${parsed.code}/`,
        embedUrl: `https://www.instagram.com/${pathSegment}/${parsed.code}/embed`,
        title: titleInput.trim(),
        reachLabel,
        reachCount,
        uploadedAt: new Date().toISOString(),
        isLocal: true,
      },
      ...prev,
    ]);
    setContentType(kind);
    setUrlInput('');
    setTitleInput('');
    setReachInput('');
    setFormError('');
  };

  const handleSaveToken = (e) => {
    e.preventDefault();
    const trimmed = tokenDraft.trim();
    try {
      if (trimmed) localStorage.setItem(IG_TOKEN_STORAGE_KEY, trimmed);
      else localStorage.removeItem(IG_TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    setToken(trimmed);
    if (!trimmed) {
      setSyncedItems([]);
      setSyncState('idle');
    }
    setPanelMode(null);
  };

  const handleRemoveCustom = (code) => {
    setCustomItems((prev) => prev.filter((r) => r.code !== code));
  };

  const handleCopyConfig = async () => {
    const snippet = JSON.stringify(allItems, null, 2);
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <section
      id="instagram-reels"
      className="relative px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
          className="flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left"
        >
          <div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
              <span className="font-heading inline-flex items-center gap-2 rounded-full border border-purple-500/35 bg-purple-500/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.25em] text-purple-200">
                <Instagram className="h-3.5 w-3.5 text-rose-400" />
                Instagram Channel
              </span>
              {syncState === 'live' && (
                <span className="font-heading inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  Graph API Synced
                </span>
              )}
            </div>

            <h2 className="font-display mt-4 text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
              Instagram <span className="neon-gradient-text">Reels &amp; Posts</span>
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm text-slate-300 sm:text-base">
              Separately organized Reels and Posts from{' '}
              <span className="font-semibold text-white">{brand.instagramHandle}</span>,
              sorted by recently uploaded and highest reached.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {token && (
              <button
                type="button"
                onClick={() => fetchInstagramMedia(token)}
                className="btn-neon-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 font-heading text-xs font-bold uppercase tracking-wider text-white sm:text-sm"
              >
                <RefreshCw
                  className={`h-4 w-4 text-cyan-400 ${
                    syncState === 'syncing' ? 'animate-spin' : ''
                  }`}
                />
                <span>Refresh Instagram</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPanelMode((m) => (m === 'add' ? null : 'add'))}
              className="btn-neon-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 font-heading text-xs font-bold uppercase tracking-wider text-white sm:text-sm"
            >
              <Plus className="h-4 w-4 text-cyan-400" />
              <span>Add Reel / Post</span>
            </button>

            <button
              type="button"
              onClick={() => setPanelMode((m) => (m === 'token' ? null : 'token'))}
              className="btn-neon-secondary inline-flex items-center gap-2 rounded-xl px-4 py-3 font-heading text-xs font-bold uppercase tracking-wider text-white sm:text-sm"
            >
              <KeyRound className="h-4 w-4 text-purple-400" />
              <span>Auto-Sync API</span>
            </button>

            <a
              href={brand.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-neon-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-white sm:text-sm"
            >
              <Instagram className="h-4 w-4" />
              <span>VIEW INSTAGRAM</span>
            </a>
          </div>
        </motion.div>

        {/* Separate Tabs: Instagram Reels vs Instagram Posts */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div
            role="tablist"
            aria-label="Separate Instagram Reels and Posts"
            className="flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              role="tab"
              aria-selected={contentType === 'reel'}
              onClick={() => setContentType('reel')}
              className={`font-heading inline-flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-bold uppercase tracking-wider transition-all ${
                contentType === 'reel'
                  ? 'btn-neon-primary text-white'
                  : 'border border-white/15 bg-[#0d0f1a]/80 text-slate-300 hover:border-cyan-400/50 hover:text-white'
              }`}
            >
              <Film className="h-4 w-4" />
              <span>Instagram Reels</span>
              <span className="rounded-md bg-black/35 px-2 py-0.5 text-xs">
                {reelsList.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={contentType === 'post'}
              onClick={() => setContentType('post')}
              className={`font-heading inline-flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-bold uppercase tracking-wider transition-all ${
                contentType === 'post'
                  ? 'btn-neon-primary text-white'
                  : 'border border-white/15 bg-[#0d0f1a]/80 text-slate-300 hover:border-cyan-400/50 hover:text-white'
              }`}
            >
              <ImageIcon className="h-4 w-4" />
              <span>Instagram Posts</span>
              <span className="rounded-md bg-black/35 px-2 py-0.5 text-xs">
                {postsList.length}
              </span>
            </button>
          </div>

          {activeList.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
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

        {/* Add Reel / Post Drawer */}
        <AnimatePresence>
          {panelMode === 'add' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="glass-card mt-6 rounded-2xl border border-purple-500/35 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="font-display text-base font-bold uppercase text-white">
                      Add Instagram Reel or Post
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Paste an Instagram Reel (<code className="text-cyan-300">/reel/...</code>)
                      or Post (<code className="text-purple-300">/p/...</code>) URL to embed it in
                      its own tab.
                    </p>
                  </div>
                  {allItems.length > 0 && (
                    <button
                      type="button"
                      onClick={handleCopyConfig}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-cyan-300"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'Copied JSON' : 'Copy Config JSON'}</span>
                    </button>
                  )}
                </div>

                <form onSubmit={handleAddItem} className="mt-5 grid gap-4 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <label
                      htmlFor="ig-item-url"
                      className="font-heading mb-1 block text-xs font-bold uppercase tracking-wider text-slate-300"
                    >
                      Instagram Reel or Post URL
                    </label>
                    <input
                      id="ig-item-url"
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://www.instagram.com/reel/... or /p/..."
                      className="w-full rounded-xl border border-white/15 bg-[#090a12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label
                      htmlFor="ig-item-title"
                      className="font-heading mb-1 block text-xs font-bold uppercase tracking-wider text-slate-300"
                    >
                      Title / Caption
                    </label>
                    <input
                      id="ig-item-title"
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      placeholder="Gaming Edit / Post Title"
                      className="w-full rounded-xl border border-white/15 bg-[#090a12] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label
                      htmlFor="ig-item-kind"
                      className="font-heading mb-1 block text-xs font-bold uppercase tracking-wider text-slate-300"
                    >
                      Type
                    </label>
                    <select
                      id="ig-item-kind"
                      value={manualKind}
                      onChange={(e) => setManualKind(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#090a12] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="reel">Instagram Reel</option>
                      <option value="post">Instagram Post</option>
                    </select>
                  </div>
                  <div className="md:col-span-1">
                    <label
                      htmlFor="ig-item-reach"
                      className="font-heading mb-1 block text-xs font-bold uppercase tracking-wider text-slate-300"
                    >
                      Reach
                    </label>
                    <input
                      id="ig-item-reach"
                      type="text"
                      value={reachInput}
                      onChange={(e) => setReachInput(e.target.value)}
                      placeholder="15K"
                      className="w-full rounded-xl border border-white/15 bg-[#090a12] px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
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

        {/* Instagram Graph API Auto-Sync Drawer */}
        <AnimatePresence>
          {panelMode === 'token' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <form
                onSubmit={handleSaveToken}
                className="glass-card mt-6 rounded-2xl border border-cyan-400/35 p-6"
              >
                <h3 className="font-display text-base font-bold uppercase text-white">
                  Automatic Instagram Sync (Graph API)
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Connect an official Meta Instagram Graph API token to automatically
                  separate and update your Reels and Posts whenever you upload.
                </p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="password"
                    value={tokenDraft}
                    onChange={(e) => setTokenDraft(e.target.value)}
                    placeholder="Paste Instagram Graph API Access Token..."
                    className="flex-1 rounded-xl border border-white/15 bg-[#090a12] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-neon-primary rounded-xl px-6 py-2.5 font-heading text-sm font-bold uppercase tracking-wider text-white"
                  >
                    Save &amp; Sync
                  </button>
                </div>
                {syncError && (
                  <p className="mt-3 text-xs text-rose-400">{syncError}</p>
                )}
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grid or Clean Empty State per Tab */}
        {sortedList.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sortedList.map((item, idx) => (
              <article
                key={`${contentType}-${item.code}`}
                className="glass-card glass-card-hover group flex flex-col overflow-hidden rounded-2xl"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#190c26] via-[#0d0e1a] to-[#230b19]">
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/40 bg-purple-500/20 shadow-[0_0_25px_rgba(168,85,247,0.4)]">
                        {item.kind === 'post' ? (
                          <ImageIcon className="h-7 w-7 text-cyan-300" />
                        ) : (
                          <Instagram className="h-7 w-7 text-rose-400" />
                        )}
                      </div>
                      <p className="font-heading mt-3 text-xs font-bold uppercase tracking-widest text-purple-200">
                        {item.kind === 'post' ? 'Instagram Post' : 'Instagram Reel'}
                      </p>
                    </div>
                  )}

                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <span className="font-heading rounded-lg border border-purple-400/35 bg-black/75 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200 backdrop-blur-md">
                      {sortMode === 'highest'
                        ? `#${idx + 1} Top Reach`
                        : idx === 0
                          ? `Latest ${item.kind === 'post' ? 'Post' : 'Reel'}`
                          : item.kind === 'post'
                            ? 'Post'
                            : 'Reel'}
                    </span>

                    {item.reachLabel && (
                      <span className="font-heading inline-flex items-center gap-1 rounded-lg border border-rose-400/35 bg-black/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-200 backdrop-blur-md">
                        <Eye className="h-3 w-3 text-rose-400" />
                        {item.reachLabel}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveItem(item)}
                    aria-label={`Open ${item.title}`}
                    className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-gradient-to-tr from-purple-600 to-rose-500 text-white shadow-[0_0_28px_rgba(168,85,247,0.65)] transition-transform duration-300 group-hover:scale-110"
                  >
                    <Play className="ml-0.5 h-6 w-6 fill-white" />
                  </button>
                </div>

                <div className="flex flex-1 items-start justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <h3 className="font-display line-clamp-2 text-base font-bold text-white">
                      {item.title}
                    </h3>
                    <div className="mt-3 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setActiveItem(item)}
                        className="font-heading inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300 hover:text-white"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>View Embed</span>
                      </button>
                      <a
                        href={item.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-heading inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-rose-300"
                      >
                        <span>Instagram</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  {item.isLocal && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCustom(item.code)}
                      aria-label={`Remove ${item.title}`}
                      className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-rose-500/50 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="glass-card mt-8 rounded-3xl border border-purple-500/25 p-7 sm:p-8">
            <div className="grid items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <span className="font-heading inline-flex items-center gap-1.5 rounded-lg border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-purple-200">
                  <Instagram className="h-3.5 w-3.5 text-rose-400" />
                  MP Editz · {brand.instagramHandle}
                </span>
                <h3 className="font-display mt-3 text-xl font-bold uppercase text-white sm:text-2xl">
                  {contentType === 'reel'
                    ? 'Connect Your Instagram Reels'
                    : 'Connect Your Instagram Posts'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Instagram does not expose individual{' '}
                  {contentType === 'reel' ? 'Reels' : 'Posts'} without an official Graph
                  API token. Click <strong>Add Reel / Post</strong> to embed your{' '}
                  {contentType === 'reel' ? 'Reels' : 'Posts'} directly, or connect{' '}
                  <strong>Auto-Sync API</strong> so new uploads separate into Reels and
                  Posts automatically.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setManualKind(contentType);
                    setPanelMode('add');
                  }}
                  className="btn-neon-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-heading text-xs font-bold uppercase tracking-wider text-white"
                >
                  <Plus className="h-4 w-4 text-cyan-400" />
                  <span>Add {contentType === 'reel' ? 'Reel' : 'Post'}</span>
                </button>
                <a
                  href={brand.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-neon-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-heading text-xs font-bold uppercase tracking-wider text-white"
                >
                  <span>Open Instagram</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Embedded Instagram Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card w-full max-w-md overflow-hidden rounded-2xl border border-purple-500/40"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                <div className="min-w-0 pr-3">
                  <h3 className="font-display truncate text-sm font-bold text-white">
                    {activeItem.title}
                  </h3>
                  {activeItem.reachLabel && (
                    <p className="font-heading text-xs font-semibold uppercase tracking-wider text-rose-300">
                      {activeItem.reachLabel}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label="Close Instagram embed"
                  className="rounded-lg border border-white/15 p-1.5 text-slate-300 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="aspect-[9/14] w-full bg-black">
                <iframe
                  title={activeItem.title}
                  src={activeItem.embedUrl}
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
