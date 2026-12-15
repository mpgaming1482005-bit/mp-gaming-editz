import fs from 'node:fs';
import path from 'node:path';

const CHANNEL_HANDLE = '@mpgamingeditz2005';
const OUT_FILE = path.resolve(process.cwd(), 'public', 'youtube-feed.json');

function parseViewsText(text) {
  if (!text) return { viewsLabel: '', viewsCount: 0 };
  const match = text.match(/([\d.,]+)\s*(thousand|million|K|M|B)?\s*views/i);
  if (!match) return { viewsLabel: '', viewsCount: 0 };
  let num = parseFloat(match[1].replace(/,/g, ''));
  if (Number.isNaN(num)) return { viewsLabel: '', viewsCount: 0 };
  const unit = (match[2] || '').toLowerCase();
  let suffix = '';
  if (unit === 'thousand' || unit === 'k') {
    num *= 1000;
    suffix = 'K';
  } else if (unit === 'million' || unit === 'm') {
    num *= 1000000;
    suffix = 'M';
  } else if (unit === 'b') {
    num *= 1000000000;
    suffix = 'B';
  }
  return {
    viewsLabel: `${match[1]}${suffix} views`,
    viewsCount: Math.round(num),
  };
}

function extractYouTubeItemsFromHtml(html, defaultIsShort) {
  const match = html.match(/var ytInitialData = (\{.*?\});<\/script>/);
  if (!match) return [];

  let data;
  try {
    data = JSON.parse(match[1]);
  } catch {
    return [];
  }

  const items = [];
  const seen = new Set();

  function walk(node) {
    if (!node || typeof node !== 'object') return;

    if (node.shortsLockupViewModel) {
      const s = node.shortsLockupViewModel;
      const id = s.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId;
      const title = s.overlayMetadata?.primaryText?.content || 'YouTube Short';
      const a11y = s.accessibilityText || '';
      if (id && !seen.has(id)) {
        seen.add(id);
        const { viewsLabel, viewsCount } = parseViewsText(a11y);
        items.push({
          id,
          title,
          category: 'YouTube Short',
          isShort: true,
          viewsLabel,
          viewsCount,
        });
      }
    }

    if (node.videoRenderer && node.videoRenderer.videoId) {
      const v = node.videoRenderer;
      const id = v.videoId;
      if (!seen.has(id)) {
        seen.add(id);
        const title =
          v.title?.runs?.map((r) => r.text).join('') ||
          v.title?.simpleText ||
          'YouTube Video';
        const viewStr =
          v.shortViewCountText?.simpleText ||
          v.viewCountText?.simpleText ||
          v.viewCountText?.runs?.map((r) => r.text).join('') ||
          '';
        const { viewsLabel, viewsCount } = parseViewsText(viewStr);
        items.push({
          id,
          title,
          category: defaultIsShort ? 'YouTube Short' : 'YouTube Video',
          isShort: Boolean(defaultIsShort),
          viewsLabel,
          viewsCount,
        });
      }
    }

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) walk(node[i]);
    } else {
      const vals = Object.values(node);
      for (let i = 0; i < vals.length; i += 1) walk(vals[i]);
    }
  }

  walk(data);
  return items;
}

async function run() {
  const headers = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Accept-Language': 'en-US,en;q=0.9',
  };

  try {
    const [videosRes, shortsRes] = await Promise.all([
      fetch(`https://www.youtube.com/${CHANNEL_HANDLE}/videos`, { headers }).catch(
        () => null
      ),
      fetch(`https://www.youtube.com/${CHANNEL_HANDLE}/shorts`, { headers }).catch(
        () => null
      ),
    ]);

    const videosHtml = videosRes && videosRes.ok ? await videosRes.text() : '';
    const shortsHtml = shortsRes && shortsRes.ok ? await shortsRes.text() : '';

    const longVideos = videosHtml ? extractYouTubeItemsFromHtml(videosHtml, false) : [];
    const shorts = shortsHtml ? extractYouTubeItemsFromHtml(shortsHtml, true) : [];

    const merged = [];
    const seen = new Set();
    for (const item of [...longVideos, ...shorts]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }

    if (merged.length > 0) {
      fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
      fs.writeFileSync(
        OUT_FILE,
        JSON.stringify(
          {
            source: 'live',
            syncedAt: new Date().toISOString(),
            videos: merged,
          },
          null,
          2
        )
      );
      console.log(`Synced ${merged.length} YouTube items to ${OUT_FILE}`);
      return;
    }

    console.warn('No items extracted from YouTube; keeping existing feed if present.');
  } catch (err) {
    console.warn('YouTube sync skipped:', err instanceof Error ? err.message : err);
  }
}

run();
