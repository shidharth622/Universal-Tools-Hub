import { tools } from '../data/tools';

export type ProgrammaticSeoPage = {
  slug: string;
  platform: string;
  topic: string;
  audience: string;
  intent: string;
  toolId: string;
  title: string;
  description: string;
  keywords: string[];
};

const platformToolMap: Record<string, string[]> = {
  instagram: ['instagram-bio', 'instagram-caption-generator', 'instagram-hashtag-generator', 'instagram-username-generator'],
  youtube: ['youtube-title-generator', 'youtube-description-generator', 'youtube-tags', 'youtube-keyword-finder', 'youtube-script-generator'],
  tiktok: ['tiktok-viral-caption-generator', 'tiktok-hashtag-generator', 'tiktok-username-generator'],
  facebook: ['facebook-caption-generator', 'facebook-ad-copy-generator', 'facebook-bio-generator'],
  twitter: ['twitter-tweet-generator', 'twitter-viral-tweet-generator', 'twitter-thread-generator', 'twitter-bio-generator'],
  linkedin: ['linkedin-headline-generator', 'linkedin-post-generator', 'linkedin-profile-optimizer'],
  whatsapp: ['whatsapp-link-generator', 'whatsapp-qr-generator'],
  telegram: ['telegram-username-generator', 'telegram-bio-generator'],
};

const intentTemplates = [
  { intent: 'best', label: 'Best', suffix: 'ideas' },
  { intent: 'generator', label: 'Generator', suffix: 'templates' },
  { intent: 'examples', label: 'Examples', suffix: 'examples' },
  { intent: 'ideas', label: 'Ideas', suffix: 'content ideas' },
];

const audiences = [
  'boys',
  'girls',
  'business',
  'gaming',
  'fitness',
  'travel',
  'fashion',
  'food',
  'creators',
  'influencers',
  'students',
  'coaches',
];

function slugify(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function toolKeyword(toolId: string) {
  const tool = tools.find(t => t.id === toolId);
  return (tool?.name || toolId.replace(/-/g, ' ')).replace(/^YouTube |^Instagram |^TikTok |^Facebook |^Twitter\/X |^LinkedIn |^WhatsApp |^Telegram /, '');
}

export const programmaticSeoPages: ProgrammaticSeoPage[] = Object.entries(platformToolMap).flatMap(([platform, toolIds]) =>
  toolIds.flatMap(toolId =>
    audiences.flatMap(audience =>
      intentTemplates.map(template => {
        const keyword = toolKeyword(toolId);
        const slug = slugify(`${template.intent}-${platform}-${keyword}-for-${audience}`);
        return {
          slug,
          platform,
          topic: keyword,
          audience,
          intent: template.intent,
          toolId,
          title: `${template.label} ${platform[0].toUpperCase()}${platform.slice(1)} ${keyword} for ${audience} (Free Tool) 2026`,
          description: `Get ${platform} ${keyword.toLowerCase()} ${template.suffix} for ${audience}. Includes examples, tips, FAQs, mistakes to avoid, and a free tool to create better content faster.`,
          keywords: [
            `${platform} ${keyword.toLowerCase()} for ${audience}`,
            `best ${platform} ${keyword.toLowerCase()}`,
            `free ${platform} ${keyword.toLowerCase()} generator`,
            `${platform} ${audience} ${keyword.toLowerCase()} ideas`,
          ],
        };
      }),
    ),
  ),
);

export function getProgrammaticPage(slug: string | null | undefined) {
  if (!slug) return undefined;
  return programmaticSeoPages.find(page => page.slug === slug);
}

export function getProgrammaticPagesForTool(toolId: string, limit = 8) {
  return programmaticSeoPages.filter(page => page.toolId === toolId).slice(0, limit);
}

export function getProgrammaticPagesForCategory(categoryId: string, limit = 12) {
  const categoryToolIds = tools.filter(tool => tool.category === categoryId).map(tool => tool.id);
  return programmaticSeoPages.filter(page => categoryToolIds.includes(page.toolId)).slice(0, limit);
}

