import { json, rateLimit } from '../stripe/_utils.js';

function getVideoId(input) {
  const value = String(input || '').trim();
  const match = value.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([^&?/]+)/);
  return match ? match[1] : value.match(/^[a-zA-Z0-9_-]{11}$/) ? value : '';
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'youtube-tags', 40, 60_000)) return;

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return json(res, 503, { error: 'YOUTUBE_API_KEY missing on server.' });

  const videoId = getVideoId(req.query?.url || req.query?.id);
  if (!videoId) return json(res, 400, { error: 'Valid YouTube URL or video id required.' });

  try {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${encodeURIComponent(videoId)}&key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok) return json(res, response.status, { error: data.error?.message || 'YouTube request failed.' });
    const snippet = data.items?.[0]?.snippet;
    if (!snippet) return json(res, 404, { error: 'No public video data found.' });
    return json(res, 200, {
      videoId,
      title: snippet.title || '',
      channelTitle: snippet.channelTitle || '',
      tags: Array.isArray(snippet.tags) ? snippet.tags : [],
      publishedAt: snippet.publishedAt || '',
      statistics: data.items?.[0]?.statistics || {},
    });
  } catch {
    return json(res, 500, { error: 'Could not fetch YouTube data.' });
  }
}
