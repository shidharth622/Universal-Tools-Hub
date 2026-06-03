import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const siteUrl = (process.env.VITE_SITE_URL || 'https://universaltoolshub.com').replace(/\/$/, '');
const toolsSource = fs.readFileSync(path.join(root, 'src/data/tools.ts'), 'utf8');
const specSources = [
  'src/data/bankingPaymentData.ts',
  'src/data/aiImageStudioData.ts',
  'src/data/aiVideoStudioData.ts',
  'src/data/imageGenerationData.ts',
  'src/data/videoGenerationData.ts',
].map(file => {
  const fullPath = path.join(root, file);
  return fs.existsSync(fullPath) ? fs.readFileSync(fullPath, 'utf8') : '';
});
const specToolIds = specSources.flatMap(source => [
  ...[...source.matchAll(/id: '([^']+)'/g)].map(match => match[1]),
  ...[...source.matchAll(/tool\('([^']+)'/g)].map(match => match[1]),
]);
const toolIds = [
  ...new Set([
    ...[...toolsSource.matchAll(/id: '([^']+)'/g)].map(match => match[1]),
    ...specToolIds,
  ]),
].filter(id => id !== '1' && id !== '2');
const categoryIds = [...toolsSource.matchAll(/\{ id: '([^']+)', name:/g)].map(match => match[1]);

const platformToolMap = {
  instagram: ['instagram-bio', 'instagram-caption-generator', 'instagram-hashtag-generator', 'instagram-username-generator'],
  youtube: ['youtube-title-generator', 'youtube-description-generator', 'youtube-tags', 'youtube-keyword-finder', 'youtube-script-generator'],
  tiktok: ['tiktok-viral-caption-generator', 'tiktok-hashtag-generator', 'tiktok-username-generator'],
  facebook: ['facebook-caption-generator', 'facebook-ad-copy-generator', 'facebook-bio-generator'],
  twitter: ['twitter-tweet-generator', 'twitter-viral-tweet-generator', 'twitter-thread-generator', 'twitter-bio-generator'],
  linkedin: ['linkedin-headline-generator', 'linkedin-post-generator', 'linkedin-profile-optimizer'],
  whatsapp: ['whatsapp-link-generator', 'whatsapp-qr-generator'],
  telegram: ['telegram-username-generator', 'telegram-bio-generator'],
};
const intents = ['best', 'generator', 'examples', 'ideas'];
const audiences = ['boys', 'girls', 'business', 'gaming', 'fitness', 'travel', 'fashion', 'food', 'creators', 'influencers', 'students', 'coaches'];
const toolName = id => id.replace(/^(instagram|youtube|tiktok|facebook|twitter|linkedin|whatsapp|telegram)-/, '').replace(/-/g, ' ');
const slugify = input => input.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pseo = Object.entries(platformToolMap).flatMap(([platform, ids]) =>
  ids.flatMap(id => audiences.flatMap(audience => intents.map(intent => slugify(`${intent}-${platform}-${toolName(id)}-for-${audience}`)))),
);

const staticPaths = ['/', '/tools', '/trending', '/new', '/blog', '/premium', '/about', '/contact', '/privacy', '/terms', '/adpolicy', '/refund', '/cookies', '/disclaimer'];
const paths = [
  ...staticPaths,
  ...categoryIds.map(id => `/category/${id}`),
  ...toolIds.map(id => `/tools/${id}`),
  ...pseo.map(slug => `/${slug}`),
];

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
  .map(p => {
    const toolPath = p.startsWith('/tools/') ? p.slice('/tools/'.length) : p.slice(1);
    const priority = p === '/' ? '1.0' : p.startsWith('/category') ? '0.8' : toolIds.includes(toolPath) ? '0.9' : '0.7';
    const changefreq = p === '/' || toolIds.includes(toolPath) ? 'weekly' : 'monthly';
    return `  <url><loc>${siteUrl}${p}</loc><lastmod>${today}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
  })
  .join('\n')}\n</urlset>\n`;

const robots = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /*?session_id=\nDisallow: /*?canceled=\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

fs.writeFileSync(path.join(root, 'public/sitemap.xml'), sitemap);
fs.writeFileSync(path.join(root, 'public/robots.txt'), robots);
console.log(`Generated ${paths.length} sitemap URLs`);
