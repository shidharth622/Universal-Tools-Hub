export type ImageGenerationToolMode =
  | 'prompt'
  | 'enhancer'
  | 'negative'
  | 'aspect'
  | 'size'
  | 'library'
  | 'bulk'
  | 'guide';

export type ImageFieldType = 'text' | 'textarea' | 'select' | 'number';

export interface ImageGenerationField {
  name: string;
  label: string;
  type?: ImageFieldType;
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

export interface PromptSettings {
  primaryLabel: string;
  subjectFields: string[];
  detailFields: string[];
  negativeType: string;
  platformField?: string;
  aspectField?: string;
  modelNote?: string;
  secondaryOutputs?: string[];
  tips?: string[];
}

export interface ImageGenerationToolSpec {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  icon: string;
  tags: string[];
  featured?: boolean;
  requiresApi?: boolean;
  apiNote?: string;
  apiEnv?: string;
  mode: ImageGenerationToolMode;
  fields: ImageGenerationField[];
  initialValues: Record<string, string>;
  requiredFields: string[];
  promptSettings?: PromptSettings;
  estimatedTime: string;
  difficulty: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
}

const yesNo = ['yes', 'no'];
const aspectOptions = ['1:1', '3:4', '4:5', '9:16', '16:9', '21:9'];
const qualityOptions = ['high quality', 'ultra realistic', 'photorealistic', 'professional', 'cinematic'];

export const imageStylesData = [
  'realistic',
  'cinematic',
  '3D',
  'anime',
  'watercolor',
  'oil painting',
  'vector',
  'fantasy',
  'cyberpunk',
  'luxury',
  'minimal',
];

export const lightingStylesData = [
  'soft light',
  'studio light',
  'rim light',
  'golden hour',
  'neon light',
  'dramatic light',
  'natural light',
  'product studio',
  'cinematic light',
  'premium studio',
];

export const cameraAnglesData = [
  'close-up',
  'wide shot',
  'top view',
  '45-degree',
  'macro',
  'low angle',
  'portrait',
  'product shot',
  'front',
  'floating product',
];

export const aspectRatioData = [
  { ratio: '1:1', label: 'Square', size: '1080x1080', useCases: ['Instagram post', 'product image', 'profile avatar'] },
  { ratio: '3:4', label: 'Portrait card', size: '1200x1600', useCases: ['portrait', 'wedding card', 'product detail'] },
  { ratio: '4:5', label: 'Social portrait', size: '1080x1350', useCases: ['Instagram feed', 'fashion', 'poster'] },
  { ratio: '9:16', label: 'Vertical story', size: '1080x1920', useCases: ['Instagram story', 'reel cover', 'mobile wallpaper'] },
  { ratio: '16:9', label: 'Widescreen', size: '1280x720', useCases: ['YouTube thumbnail', 'website hero', 'video cover'] },
  { ratio: '21:9', label: 'Cinematic wide', size: '2560x1080', useCases: ['website hero', 'banner', 'cinematic scene'] },
];

export const negativePromptTemplatesData: Record<string, string[]> = {
  portrait: ['blurry face', 'distorted face', 'bad anatomy', 'extra fingers', 'uneven eyes', 'plastic skin', 'watermark', 'low resolution'],
  product: ['warped product', 'wrong logo', 'misspelled text', 'extra objects', 'dirty background', 'low resolution', 'watermark', 'harsh reflections'],
  anime: ['bad hands', 'extra fingers', 'distorted eyes', 'low detail', 'muddy colors', 'watermark', 'cropped face'],
  logo: ['misspelled text', 'complex background', 'photo realism', 'thin unreadable lines', 'watermark', 'mockup only'],
  food: ['unappetizing texture', 'messy plate', 'bad lighting', 'overexposed', 'low resolution', 'plastic food'],
  fashion: ['distorted clothing', 'bad pose', 'extra limbs', 'wrinkled product unless intended', 'low detail', 'watermark'],
  'real estate': ['distorted architecture', 'curved walls', 'messy room', 'overexposed windows', 'low resolution', 'watermark'],
  '3D render': ['low poly', 'jagged edges', 'bad reflections', 'floating artifacts', 'incorrect proportions', 'watermark'],
  general: ['blurry', 'low resolution', 'watermark', 'text errors', 'distorted details', 'duplicate objects', 'noise', 'oversaturated'],
};

export const productPromptTemplatesData = [
  { platform: 'Amazon', notes: 'Use a clean product-first composition, white or neutral background, accurate product proportions, no fake reviews or badges.' },
  { platform: 'Shopify', notes: 'Use brand-forward lifestyle or studio visuals, consistent lighting, and enough blank space for product-page layouts.' },
  { platform: 'Instagram', notes: 'Use scroll-stopping color contrast, lifestyle context, and square or portrait composition.' },
  { platform: 'website hero', notes: 'Use wide composition, strong focal point, and clear negative space for headline copy.' },
  { platform: 'ad creative', notes: 'Use benefit-led composition, CTA-safe empty space, and strong product readability.' },
];

export const socialMediaImageTemplatesData = [
  { platform: 'YouTube thumbnail', ratio: '16:9', size: '1280x720' },
  { platform: 'Instagram post', ratio: '1:1 or 4:5', size: '1080x1080 or 1080x1350' },
  { platform: 'Instagram story', ratio: '9:16', size: '1080x1920' },
  { platform: 'Instagram reel', ratio: '9:16', size: '1080x1920' },
  { platform: 'Facebook cover', ratio: '16:9', size: '1640x924' },
  { platform: 'LinkedIn banner', ratio: '4:1', size: '1584x396' },
];

export const weddingImageTemplatesData = [
  'royal',
  'Gujarati',
  'Indian',
  'floral',
  'luxury',
  'mandap',
  'invitation background',
];

export const festivalPosterTemplatesData = [
  'Diwali',
  'Holi',
  'Eid',
  'Navratri',
  'Christmas',
  'New Year',
  'Ganesh Chaturthi',
];

export const imageGenerationCategoryFaqs = [
  ['What are Image Generation Tools?', 'Image Generation Tools help users create professional prompts, negative prompts, image ideas, aspect ratios, and creative instructions for AI image generators.'],
  ['Do these tools generate real images?', 'Prompt tools generate text prompts. Real image generation requires backend/API integration with an image generation service.'],
  ['Are these tools free?', 'Yes, the basic prompt generators, prompt enhancer, negative prompt generator, aspect ratio guide, and image size calculator are free to use.'],
  ['Can I use prompts in Midjourney, DALL-E, Stable Diffusion, Flux, Leonardo AI, or Ideogram?', 'Yes, prompts can be used in most AI image generation platforms, but output depends on the model.'],
  ['Can I generate product images for e-commerce?', 'Yes, Product Image Prompt Generator, 3D Product Render Prompt Generator, and Pet Product Image Prompt Generator help create professional product image prompts.'],
  ['Can I create thumbnails and ad creatives?', 'Yes, YouTube Thumbnail Prompt Generator, Ad Creative Prompt Generator, Instagram Post Prompt Generator, and Business Poster Prompt Generator are included.'],
  ['Can I download prompts?', 'Yes, tools support copy and TXT download. Bulk Prompt Generator supports CSV export.'],
] as const;

export const imageGenerationRelatedCategoryIds = [
  'image',
  'ai',
  'social',
  'marketing-tools',
  'ecommerce-seller-tools',
  'wedding-invitation-tools',
  'business-startup-tools',
  'developer',
];

export const imageGenerationFeaturedToolIds = [
  'ai-image-prompt-generator',
  'product-image-prompt-generator',
  '3d-product-render-prompt-generator',
  'youtube-thumbnail-prompt-generator',
  'logo-prompt-generator',
  'ad-creative-prompt-generator',
  'image-prompt-enhancer',
  'negative-prompt-generator',
  'image-aspect-ratio-guide',
  'bulk-image-prompt-generator',
];

export const promptLibraryData = [
  {
    id: 'luxury-perfume-product',
    category: 'Product photography',
    title: 'Luxury perfume product photo',
    prompt: 'Luxury perfume bottle on a glossy black reflective platform, premium studio lighting, subtle mist, gold accent highlights, sharp product focus, elegant commercial product photography, 1:1.',
    negative: negativePromptTemplatesData.product.join(', '),
  },
  {
    id: 'minimal-logo',
    category: 'Logo design',
    title: 'Minimal brand logo',
    prompt: 'Minimal flat vector logo mark for a premium modern brand, simple geometric symbol, balanced negative space, two-color palette, clean scalable brand identity, white background.',
    negative: negativePromptTemplatesData.logo.join(', '),
  },
  {
    id: 'viral-youtube-thumbnail',
    category: 'YouTube thumbnails',
    title: 'High contrast YouTube thumbnail',
    prompt: 'High contrast YouTube thumbnail, expressive subject on the right, dramatic background, bold empty text space on the left, bright rim light, sharp face, cinematic color grading, 16:9.',
    negative: negativePromptTemplatesData.general.join(', '),
  },
  {
    id: 'instagram-fashion-post',
    category: 'Instagram posts',
    title: 'Fashion editorial post',
    prompt: 'Premium fashion editorial photo for Instagram, stylish outfit, clean urban location, soft natural light, confident pose, brand color accents, magazine-style composition, 4:5.',
    negative: negativePromptTemplatesData.fashion.join(', '),
  },
  {
    id: 'royal-wedding-invitation',
    category: 'Wedding invitation',
    title: 'Royal Indian wedding card',
    prompt: 'Royal Indian wedding invitation background, elegant palace arch, floral border, gold ornamental details, warm ivory and maroon palette, clear center space for names and date, 3:4.',
    negative: negativePromptTemplatesData.general.join(', '),
  },
  {
    id: 'diwali-business-poster',
    category: 'Festival posters',
    title: 'Diwali business greeting poster',
    prompt: 'Diwali business greeting poster background, warm diya lights, elegant rangoli details, gold and deep blue palette, premium festive composition, clear text-safe area, 4:5.',
    negative: negativePromptTemplatesData.general.join(', '),
  },
  {
    id: 'real-estate-living-room',
    category: 'Real estate images',
    title: 'Modern living room render',
    prompt: 'Photorealistic modern luxury living room, warm natural daylight, clean interior styling, realistic materials, wide-angle architectural photography, balanced composition, 16:9.',
    negative: negativePromptTemplatesData['real estate'].join(', '),
  },
  {
    id: 'food-restaurant-shot',
    category: 'Food photography',
    title: 'Restaurant food photography',
    prompt: 'Restaurant-style food photography, plated dish with fresh garnish, 45-degree camera angle, soft side lighting, shallow depth of field, appetizing texture, premium menu image, 4:5.',
    negative: negativePromptTemplatesData.food.join(', '),
  },
  {
    id: 'website-saas-hero',
    category: 'Website hero images',
    title: 'SaaS hero visual',
    prompt: 'Professional SaaS website hero image, abstract product dashboard elements, clean glass panels, blue and coral accent palette, wide composition with empty headline space, 16:9.',
    negative: negativePromptTemplatesData.general.join(', '),
  },
  {
    id: 'anime-fantasy-scene',
    category: 'Anime art',
    title: 'Fantasy anime scene',
    prompt: 'Cinematic fantasy anime scene, heroic character overlooking glowing valley, dramatic clouds, magical light, detailed outfit, emotional atmosphere, high detail, 16:9.',
    negative: negativePromptTemplatesData.anime.join(', '),
  },
  {
    id: 'professional-portrait',
    category: 'Portraits',
    title: 'Professional portrait',
    prompt: 'Professional portrait photo, confident subject, clean studio background, 85mm lens look, soft key light, natural skin texture, polished corporate profile image, 3:4.',
    negative: negativePromptTemplatesData.portrait.join(', '),
  },
  {
    id: 'pet-product-lifestyle',
    category: 'Pet product images',
    title: 'Pet product lifestyle shot',
    prompt: 'Pet product lifestyle image, happy dog using a clean modern pet accessory, bright natural home setting, playful premium mood, sharp product visibility, 1:1.',
    negative: negativePromptTemplatesData.product.join(', '),
  },
];

const text = (name: string, label: string, placeholder?: string, required = false): ImageGenerationField => ({ name, label, placeholder, required });
const textarea = (name: string, label: string, placeholder?: string, required = false): ImageGenerationField => ({ name, label, type: 'textarea', placeholder, required });
const select = (name: string, label: string, options: string[], required = false): ImageGenerationField => ({ name, label, type: 'select', options, required });
const number = (name: string, label: string, placeholder?: string, required = false): ImageGenerationField => ({ name, label, type: 'number', placeholder, required });

const tool = (
  id: string,
  name: string,
  description: string,
  mode: ImageGenerationToolMode,
  fields: ImageGenerationField[],
  initialValues: Record<string, string>,
  requiredFields: string[],
  promptSettings: PromptSettings | undefined,
  options: Partial<ImageGenerationToolSpec> = {},
): ImageGenerationToolSpec => ({
  id,
  name,
  description,
  shortDescription: options.shortDescription || description,
  icon: options.icon || 'AI',
  tags: options.tags || ['AI image', 'image prompt', 'prompt generator'],
  featured: options.featured,
  requiresApi: options.requiresApi,
  apiNote: options.apiNote,
  apiEnv: options.apiEnv,
  mode,
  fields,
  initialValues,
  requiredFields,
  promptSettings,
  estimatedTime: options.estimatedTime || 'Instant',
  difficulty: options.difficulty || 'Easy',
  seoTitle: options.seoTitle || `${name} - Free AI Image Prompt Tool`,
  seoDescription: options.seoDescription || description,
  keywords: options.keywords || [name.toLowerCase(), id.replace(/-/g, ' '), 'AI image prompt generator'],
});

const promptOnlyNote = 'This tool creates professional prompts for AI image generators. It does not generate images directly unless image generation API is connected.';
const generationApiNote = 'Real image generation requires backend/API integration. Do not expose API keys in frontend.';
const editingApiNote = 'Image editing, upscaling, and background removal require backend/API integration or a dedicated image processing service.';

export const imageGenerationToolSpecs: ImageGenerationToolSpec[] = [
  tool('ai-image-prompt-generator', 'AI Image Prompt Generator', 'Generate detailed AI image prompts for DALL-E, Midjourney, Stable Diffusion, Flux, Leonardo AI, Ideogram, and other image models.', 'prompt', [
    text('mainSubject', 'Main subject', 'Example: luxury smartwatch on a glass table', true),
    text('scene', 'Scene/background', 'Example: futuristic studio with reflections'),
    select('style', 'Style', imageStylesData, true),
    select('lighting', 'Lighting', lightingStylesData),
    select('cameraAngle', 'Camera angle', cameraAnglesData),
    select('mood', 'Mood', ['elegant', 'premium', 'dramatic', 'happy', 'calm', 'futuristic']),
    text('colorPalette', 'Color palette', 'Example: black, silver, electric blue'),
    select('aspectRatio', 'Aspect ratio', aspectOptions),
    select('qualityLevel', 'Quality level', qualityOptions),
    select('avoidText', 'Avoid text', yesNo),
  ], { style: 'realistic', lighting: 'studio light', cameraAngle: 'product shot', mood: 'premium', aspectRatio: '1:1', qualityLevel: 'professional', avoidText: 'yes' }, ['mainSubject', 'style'], {
    primaryLabel: 'Detailed prompt',
    subjectFields: ['mainSubject'],
    detailFields: ['scene', 'style', 'lighting', 'cameraAngle', 'mood', 'colorPalette', 'qualityLevel', 'avoidText'],
    negativeType: 'general',
    aspectField: 'aspectRatio',
    platformField: 'platform',
    modelNote: 'Works as a general prompt for DALL-E, Midjourney, Stable Diffusion, Flux, Leonardo AI, Ideogram, and similar image models.',
    secondaryOutputs: ['Short prompt', 'Suggested model/platform notes', 'Prompt quality tips'],
  }, { featured: true, tags: ['AI image', 'prompt generator', 'AI art', 'Midjourney', 'DALL-E'], seoTitle: 'AI Image Prompt Generator - Create Professional AI Art Prompts', seoDescription: 'Generate detailed AI image prompts with style, lighting, camera angle, mood, aspect ratio, and negative prompts.', keywords: ['AI image prompt generator', 'image prompt generator', 'AI art prompt', 'Midjourney prompt', 'DALL-E prompt'] }),

  tool('product-image-prompt-generator', 'Product Image Prompt Generator', 'Generate professional product photography prompts for e-commerce, ads, websites, and social media.', 'prompt', [
    text('productName', 'Product name', 'Example: black wireless headphones', true),
    text('productCategory', 'Product category', 'Example: electronics'),
    text('materialColor', 'Material/color', 'Example: matte black metal and soft leather'),
    select('backgroundStyle', 'Background style', ['white studio', 'luxury dark', 'marble', 'gradient', 'lifestyle', 'nature', 'futuristic', 'minimal']),
    select('lighting', 'Lighting', ['softbox', 'rim light', 'cinematic', 'natural light', 'premium studio']),
    select('cameraAngle', 'Camera angle', ['front', '45 degree', 'top view', 'close-up', 'macro', 'floating product']),
    select('platform', 'Platform', ['Amazon', 'Shopify', 'Instagram', 'website hero', 'ad creative']),
    select('mood', 'Mood', ['premium', 'clean', 'luxury', 'playful', 'professional']),
  ], { backgroundStyle: 'white studio', lighting: 'softbox', cameraAngle: '45 degree', platform: 'Shopify', mood: 'premium' }, ['productName'], {
    primaryLabel: 'Product image prompt',
    subjectFields: ['productName', 'productCategory'],
    detailFields: ['materialColor', 'backgroundStyle', 'lighting', 'cameraAngle', 'platform', 'mood'],
    negativeType: 'product',
    platformField: 'platform',
    secondaryOutputs: ['Background prompt', 'Platform-specific image notes', 'Product photography tips'],
    tips: ['Keep the product shape accurate.', 'Use clean background contrast for marketplace images.', 'Avoid fake labels, reviews, and certification badges.'],
  }, { featured: true, icon: 'PROD', tags: ['product image', 'e-commerce', 'product photo', 'Amazon', 'Shopify'], seoTitle: 'Product Image Prompt Generator - Create E-commerce Product Photo Prompts', seoDescription: 'Create professional e-commerce product photo prompts for marketplaces, ads, websites, and social media.', keywords: ['product image prompt generator', 'ecommerce product photo prompt', 'Amazon product image prompt', 'Shopify product photo prompt'] }),

  tool('3d-product-render-prompt-generator', '3D Product Render Prompt Generator', 'Generate 3D product render prompts for premium product showcase, exploded views, animations, and tech-style visuals.', 'prompt', [
    text('productName', 'Product name', 'Example: wireless charging dock', true),
    select('productType', 'Product type', ['headphones', 'perfume bottle', 'watch', 'shoes', 'makeup box', 'phone', 'bottle', 'gadget', 'pet product', 'custom']),
    select('renderStyle', 'Render style', ['Apple-style', 'luxury', 'futuristic', 'exploded view', 'transparent material', 'cinematic studio', 'technical diagram']),
    select('background', 'Background', ['black studio', 'white studio', 'gradient', 'glass platform', 'floating']),
    select('detailLevel', 'Detail level', ['simple', 'professional', 'ultra-detailed']),
    select('lighting', 'Lighting', lightingStylesData),
    select('cameraAngle', 'Camera angle', cameraAnglesData),
    select('aspectRatio', 'Aspect ratio', aspectOptions),
  ], { productType: 'gadget', renderStyle: 'Apple-style', background: 'glass platform', detailLevel: 'professional', lighting: 'studio light', cameraAngle: 'product shot', aspectRatio: '16:9' }, ['productName'], {
    primaryLabel: '3D render prompt',
    subjectFields: ['productName', 'productType'],
    detailFields: ['renderStyle', 'background', 'detailLevel', 'lighting', 'cameraAngle'],
    negativeType: '3D render',
    aspectField: 'aspectRatio',
    secondaryOutputs: ['Exploded view prompt', 'Animation prompt optional'],
  }, { featured: true, icon: '3D', tags: ['3D render', 'product render', 'exploded view', 'product showcase'], seoTitle: '3D Product Render Prompt Generator - Create Premium Product Render Prompts', seoDescription: 'Generate premium 3D product render prompts with exploded view, cinematic studio, technical diagram, and animation prompt options.', keywords: ['3D product render prompt', 'product render prompt generator', 'exploded view prompt', 'AI 3D render prompt'] }),

  tool('background-prompt-generator', 'Background Prompt Generator', 'Generate background prompts for products, thumbnails, social media, websites, and posters.', 'prompt', [
    select('backgroundType', 'Background type', ['luxury', 'studio', 'gradient', 'gaming', 'wedding', 'product', 'YouTube thumbnail', 'app UI', 'festival', 'real estate']),
    text('colorTheme', 'Color theme', 'Example: emerald and gold'),
    text('mood', 'Mood', 'Example: elegant and calm'),
    select('lighting', 'Lighting', lightingStylesData),
    select('texture', 'Texture', ['marble', 'glass', 'metal', 'paper', 'floral', 'abstract', 'neon']),
    select('aspectRatio', 'Aspect ratio', aspectOptions),
  ], { backgroundType: 'luxury', lighting: 'soft light', texture: 'glass', aspectRatio: '16:9' }, ['backgroundType'], {
    primaryLabel: 'Background prompt',
    subjectFields: ['backgroundType'],
    detailFields: ['colorTheme', 'mood', 'lighting', 'texture'],
    negativeType: 'general',
    aspectField: 'aspectRatio',
    secondaryOutputs: ['Usage tips'],
  }, { icon: 'BG', tags: ['background prompt', 'AI background', 'poster background', 'thumbnail background'], seoTitle: 'Background Prompt Generator - Create AI Background Prompts', seoDescription: 'Create AI background prompts for products, thumbnails, posters, websites, social media, and app visuals.', keywords: ['background prompt generator', 'AI background prompt', 'thumbnail background prompt'] }),

  tool('youtube-thumbnail-prompt-generator', 'YouTube Thumbnail Prompt Generator', 'Generate prompts for YouTube thumbnail images.', 'prompt', [
    text('videoTopic', 'Video topic', 'Example: I tested 10 AI tools', true),
    text('mainSubject', 'Main subject/person/object', 'Example: creator holding laptop'),
    select('emotion', 'Emotion', ['shocked', 'excited', 'serious', 'curious', 'happy', 'angry']),
    select('thumbnailStyle', 'Thumbnail style', ['viral', 'tech', 'gaming', 'finance', 'education', 'luxury', 'cinematic']),
    text('background', 'Background', 'Example: glowing dashboard and charts'),
    text('colorTheme', 'Color theme', 'Example: yellow, black, cyan'),
    select('textPlaceholder', 'Text placeholder', yesNo),
    select('clickbaitLevel', 'Clickbait level', ['low', 'medium', 'high']),
  ], { emotion: 'excited', thumbnailStyle: 'viral', textPlaceholder: 'yes', clickbaitLevel: 'medium' }, ['videoTopic'], {
    primaryLabel: 'Thumbnail image prompt',
    subjectFields: ['videoTopic', 'mainSubject'],
    detailFields: ['emotion', 'thumbnailStyle', 'background', 'colorTheme', 'textPlaceholder', 'clickbaitLevel'],
    negativeType: 'general',
    aspectField: 'aspectRatio',
    secondaryOutputs: ['Text placement suggestion', 'Color/contrast tips'],
  }, { featured: true, icon: 'YT', tags: ['YouTube thumbnail', 'thumbnail prompt', 'viral thumbnail', 'creator'], seoTitle: 'YouTube Thumbnail Prompt Generator - Create Viral Thumbnail Prompts', seoDescription: 'Create YouTube thumbnail prompts with emotion, topic, layout, contrast, text placement, and negative prompts.', keywords: ['YouTube thumbnail prompt generator', 'viral thumbnail prompt', 'AI thumbnail prompt'] }),

  tool('instagram-post-image-prompt-generator', 'Instagram Post Image Prompt Generator', 'Generate Instagram image prompts for posts, reels covers, stories, and carousel covers.', 'prompt', [
    select('postType', 'Post type', ['square post', 'reel cover', 'story', 'carousel cover']),
    text('topicProduct', 'Topic/product', 'Example: skincare launch', true),
    select('style', 'Style', ['luxury', 'minimal', 'bold', 'pastel', 'cinematic', 'business', 'fashion', 'food', 'travel']),
    text('brandColors', 'Brand colors', 'Example: blush pink and white'),
    select('textPlaceholder', 'Text placeholder', yesNo),
    text('mood', 'Mood', 'Example: premium and fresh'),
  ], { postType: 'square post', style: 'luxury', textPlaceholder: 'yes' }, ['topicProduct'], {
    primaryLabel: 'Instagram image prompt',
    subjectFields: ['topicProduct', 'postType'],
    detailFields: ['style', 'brandColors', 'textPlaceholder', 'mood'],
    negativeType: 'general',
    secondaryOutputs: ['Suggested aspect ratio', 'Design tips'],
  }, { icon: 'IG', tags: ['Instagram', 'social media image', 'reel cover', 'story prompt'], seoTitle: 'Instagram Post Image Prompt Generator - Create Social Media Image Prompts', seoDescription: 'Create Instagram image prompts for posts, reels covers, stories, and carousel covers with brand style and aspect ratio guidance.', keywords: ['Instagram image prompt generator', 'Instagram post prompt', 'reel cover prompt', 'story image prompt'] }),

  tool('ad-creative-prompt-generator', 'Ad Creative Prompt Generator', 'Generate image prompts for Facebook, Instagram, Google, TikTok, and display ads.', 'prompt', [
    text('productService', 'Product/service', 'Example: online fitness coaching', true),
    text('targetAudience', 'Target audience', 'Example: busy professionals'),
    text('mainOffer', 'Main offer', 'Example: 7-day free trial'),
    text('cta', 'CTA', 'Example: Start today'),
    select('platform', 'Platform', ['Facebook', 'Instagram', 'Google Display', 'TikTok', 'LinkedIn']),
    select('adStyle', 'Ad style', ['premium', 'direct response', 'emotional', 'luxury', 'minimal', 'bold']),
    text('brandColors', 'Brand colors', 'Example: black and neon green'),
    text('productImageStyle', 'Product image style', 'Example: lifestyle with app mockup'),
  ], { platform: 'Instagram', adStyle: 'direct response' }, ['productService'], {
    primaryLabel: 'Ad creative prompt',
    subjectFields: ['productService', 'targetAudience'],
    detailFields: ['mainOffer', 'cta', 'platform', 'adStyle', 'brandColors', 'productImageStyle'],
    negativeType: 'general',
    platformField: 'platform',
    secondaryOutputs: ['Banner layout suggestion', 'CTA placement suggestion'],
  }, { featured: true, icon: 'ADS', tags: ['ad creative', 'marketing image', 'Facebook ads', 'Instagram ads'], seoTitle: 'Ad Creative Prompt Generator - Create Marketing Image Prompts', seoDescription: 'Create marketing image prompts for Meta, Google Display, TikTok, LinkedIn, and display ads with CTA and layout suggestions.', keywords: ['ad creative prompt generator', 'marketing image prompt', 'Facebook ad image prompt', 'Instagram ad creative prompt'] }),

  tool('logo-prompt-generator', 'Logo Prompt Generator', 'Generate AI logo design prompts.', 'prompt', [
    text('brandName', 'Brand name', 'Example: NovaPets', true),
    text('industry', 'Industry', 'Example: pet care'),
    select('logoStyle', 'Logo style', ['minimal', 'luxury', 'modern', 'mascot', '3D', 'flat vector', 'vintage', 'futuristic']),
    text('symbolIdea', 'Symbol idea', 'Example: simple paw and star'),
    text('colorPalette', 'Color palette', 'Example: teal and white'),
    select('fontStyle', 'Font style', ['bold', 'elegant', 'rounded', 'serif', 'sans-serif', 'handwritten']),
    select('avoidTextErrors', 'Avoid text errors', yesNo),
  ], { logoStyle: 'minimal', fontStyle: 'sans-serif', avoidTextErrors: 'yes' }, ['brandName'], {
    primaryLabel: 'Logo prompt',
    subjectFields: ['brandName', 'industry'],
    detailFields: ['logoStyle', 'symbolIdea', 'colorPalette', 'fontStyle', 'avoidTextErrors'],
    negativeType: 'logo',
    secondaryOutputs: ['Icon-only prompt', 'Brand mark prompt'],
    tips: ['Check trademark and brand availability before using any logo.', 'Ask for simple vector shapes and clean negative space.', 'Avoid relying on AI for perfect text rendering.'],
  }, { featured: true, icon: 'LOGO', tags: ['logo prompt', 'brand design', 'AI logo', 'vector logo'], seoTitle: 'Logo Prompt Generator - Create AI Logo Design Prompts', seoDescription: 'Generate AI logo design prompts with brand name, industry, logo style, symbol idea, colors, font style, and negative prompts.', keywords: ['logo prompt generator', 'AI logo design prompt', 'brand mark prompt', 'logo generator prompt'] }),

  tool('brand-mascot-prompt-generator', 'Brand Mascot Prompt Generator', 'Generate brand mascot character prompts.', 'prompt', [
    text('brandType', 'Brand type', 'Example: SaaS productivity app', true),
    select('mascotType', 'Mascot type', ['robot', 'animal', 'human', 'cute character', 'futuristic assistant', 'cartoon', '3D mascot']),
    select('personality', 'Personality', ['friendly', 'smart', 'funny', 'premium', 'trustworthy']),
    text('colors', 'Colors', 'Example: blue and white'),
    text('pose', 'Pose', 'Example: waving and holding a tablet'),
    select('useCase', 'Use case', ['website', 'app', 'logo', 'social media', 'ads']),
  ], { mascotType: '3D mascot', personality: 'friendly', useCase: 'website' }, ['brandType'], {
    primaryLabel: 'Mascot prompt',
    subjectFields: ['brandType', 'mascotType'],
    detailFields: ['personality', 'colors', 'pose', 'useCase'],
    negativeType: 'general',
    secondaryOutputs: ['Character sheet prompt'],
  }, { icon: 'MASK', tags: ['brand mascot', 'mascot prompt', 'character prompt', 'branding'], seoTitle: 'Brand Mascot Prompt Generator - Create AI Mascot Prompts', seoDescription: 'Create AI brand mascot prompts with personality, colors, pose, use case, and character sheet output.', keywords: ['brand mascot prompt generator', 'AI mascot prompt', 'mascot character prompt'] }),

  tool('avatar-prompt-generator', 'Avatar Prompt Generator', 'Generate profile avatar prompts.', 'prompt', [
    select('avatarType', 'Avatar type', ['professional', 'gaming', 'YouTube', 'LinkedIn', 'social media', '3D', 'anime', 'cartoon', 'futuristic']),
    text('genderAge', 'Gender/age optional', 'Example: adult woman'),
    text('outfit', 'Outfit', 'Example: navy blazer'),
    text('background', 'Background', 'Example: soft gradient studio'),
    select('style', 'Style', imageStylesData),
    text('mood', 'Mood', 'Example: confident and friendly'),
  ], { avatarType: 'professional', style: 'realistic' }, ['avatarType'], {
    primaryLabel: 'Avatar prompt',
    subjectFields: ['avatarType', 'genderAge'],
    detailFields: ['outfit', 'background', 'style', 'mood'],
    negativeType: 'portrait',
    secondaryOutputs: ['Profile picture prompt'],
    tips: ['Do not use this tool to impersonate real people or create misleading identity images.', 'Use original descriptions instead of claiming a real identity.', 'Review platform profile-picture rules before publishing.'],
  }, { icon: 'AV', tags: ['avatar prompt', 'profile picture', 'AI avatar', 'portrait'], seoTitle: 'Avatar Prompt Generator - Create AI Profile Picture Prompts', seoDescription: 'Create AI profile picture and avatar prompts for professional, gaming, YouTube, LinkedIn, anime, 3D, and social profiles.', keywords: ['avatar prompt generator', 'profile picture prompt', 'AI avatar prompt'] }),

  tool('character-design-prompt-generator', 'Character Design Prompt Generator', 'Generate character prompts for games, comics, animation, stories, and branding.', 'prompt', [
    text('characterType', 'Character type', 'Example: desert explorer', true),
    text('ageRange', 'Age range', 'Example: young adult'),
    text('personality', 'Personality', 'Example: brave and witty'),
    text('outfit', 'Outfit', 'Example: layered travel gear'),
    text('pose', 'Pose', 'Example: standing with compass'),
    text('scene', 'Scene', 'Example: ancient ruins at sunset'),
    select('style', 'Style', ['anime', 'realistic', '3D', 'cartoon', 'fantasy', 'sci-fi', 'cyberpunk']),
    text('props', 'Props', 'Example: map, lantern, gloves'),
    text('background', 'Background', 'Example: sandstorm horizon'),
  ], { style: 'fantasy' }, ['characterType'], {
    primaryLabel: 'Character design prompt',
    subjectFields: ['characterType', 'ageRange'],
    detailFields: ['personality', 'outfit', 'pose', 'scene', 'style', 'props', 'background'],
    negativeType: 'portrait',
    secondaryOutputs: ['Character sheet prompt'],
  }, { icon: 'CHAR', tags: ['character design', 'game character', 'comic character', 'AI character'], seoTitle: 'Character Design Prompt Generator - Create AI Character Prompts', seoDescription: 'Generate character design prompts for games, comics, animation, stories, and branding with character sheet output.', keywords: ['character design prompt generator', 'AI character prompt', 'character sheet prompt'] }),

  tool('anime-image-prompt-generator', 'Anime Image Prompt Generator', 'Generate anime-style image prompts.', 'prompt', [
    text('subject', 'Subject', 'Example: warrior standing on a rooftop', true),
    select('animeStyle', 'Anime style', ['cinematic anime', 'fantasy anime', 'slice of life', 'cyberpunk anime', 'magical', 'chibi', 'action']),
    text('scene', 'Scene', 'Example: neon city at night'),
    text('outfit', 'Outfit', 'Example: black cloak with glowing trim'),
    text('mood', 'Mood', 'Example: heroic and intense'),
    select('lighting', 'Lighting', lightingStylesData),
    select('aspectRatio', 'Aspect ratio', aspectOptions),
  ], { animeStyle: 'cinematic anime', lighting: 'neon light', aspectRatio: '16:9' }, ['subject'], {
    primaryLabel: 'Anime prompt',
    subjectFields: ['subject'],
    detailFields: ['animeStyle', 'scene', 'outfit', 'mood', 'lighting'],
    negativeType: 'anime',
    aspectField: 'aspectRatio',
    secondaryOutputs: ['Style tips'],
  }, { icon: 'ANM', tags: ['anime prompt', 'AI anime', 'anime art', 'character'], seoTitle: 'Anime Image Prompt Generator - Create Anime AI Art Prompts', seoDescription: 'Create anime AI art prompts with subject, anime style, scene, outfit, mood, lighting, aspect ratio, and negative prompts.', keywords: ['anime image prompt generator', 'anime AI prompt', 'cinematic anime prompt'] }),

  tool('realistic-portrait-prompt-generator', 'Realistic Portrait Prompt Generator', 'Generate realistic portrait photography prompts.', 'prompt', [
    select('portraitType', 'Portrait type', ['professional', 'fashion', 'cinematic', 'corporate', 'creative', 'lifestyle']),
    text('ageRange', 'Age range optional', 'Example: adult'),
    text('outfit', 'Outfit', 'Example: dark tailored suit'),
    text('background', 'Background', 'Example: neutral studio gray'),
    select('lighting', 'Lighting', lightingStylesData),
    select('cameraLens', 'Camera lens', ['50mm', '85mm', '35mm', 'portrait lens']),
    text('mood', 'Mood', 'Example: confident and calm'),
  ], { portraitType: 'professional', lighting: 'soft light', cameraLens: '85mm' }, ['portraitType'], {
    primaryLabel: 'Realistic portrait prompt',
    subjectFields: ['portraitType', 'ageRange'],
    detailFields: ['outfit', 'background', 'lighting', 'cameraLens', 'mood'],
    negativeType: 'portrait',
    secondaryOutputs: ['Camera settings prompt'],
    tips: ['Do not use this tool to impersonate real people or create misleading identity images.', 'Use consented, original references only when editing a real portrait through an API.', 'Avoid claims that the result represents a real person.'],
  }, { icon: 'PORT', tags: ['portrait prompt', 'realistic portrait', 'headshot', 'photography'], seoTitle: 'Realistic Portrait Prompt Generator - Create AI Portrait Prompts', seoDescription: 'Create realistic portrait photography prompts with lighting, lens, outfit, background, mood, and safety notes.', keywords: ['realistic portrait prompt generator', 'AI portrait prompt', 'professional headshot prompt'] }),

  tool('wedding-invitation-image-prompt-generator', 'Wedding Invitation Image Prompt Generator', 'Generate wedding card, invitation background, couple art, mandap, floral frame, and wedding poster prompts.', 'prompt', [
    select('weddingTheme', 'Wedding theme', ['royal', 'Gujarati', 'Indian', 'floral', 'luxury', 'minimal', 'palace', 'traditional', 'modern']),
    text('coupleNames', 'Couple names optional', 'Example: Aarya and Neel'),
    text('colorPalette', 'Color palette', 'Example: ivory, maroon, gold'),
    textarea('elements', 'Elements', 'flowers\nmandap\ngold border'),
    select('textPlaceholder', 'Text placeholder', yesNo),
    select('aspectRatio', 'Aspect ratio', ['3:4', '4:5', '9:16', '1:1']),
  ], { weddingTheme: 'royal', elements: 'flowers\nmandap\ngold border', textPlaceholder: 'yes', aspectRatio: '3:4' }, ['weddingTheme'], {
    primaryLabel: 'Wedding image prompt',
    subjectFields: ['weddingTheme', 'coupleNames'],
    detailFields: ['colorPalette', 'elements', 'textPlaceholder'],
    negativeType: 'general',
    aspectField: 'aspectRatio',
    secondaryOutputs: ['Invitation background prompt', 'Design tips'],
  }, { icon: 'WED', tags: ['wedding invitation', 'wedding card prompt', 'Indian wedding', 'invitation background'], seoTitle: 'Wedding Invitation Image Prompt Generator - Create Wedding Card AI Prompts', seoDescription: 'Generate wedding invitation image prompts for wedding cards, mandap visuals, floral frames, couple art, and invitation backgrounds.', keywords: ['wedding invitation image prompt', 'wedding card AI prompt', 'Indian wedding prompt'] }),

  tool('festival-poster-prompt-generator', 'Festival Poster Prompt Generator', 'Generate festival poster prompts.', 'prompt', [
    select('festival', 'Festival', ['Diwali', 'Holi', 'Eid', 'Navratri', 'Christmas', 'New Year', 'Raksha Bandhan', 'Ganesh Chaturthi', 'Janmashtami', 'Independence Day']),
    select('posterType', 'Poster type', ['social media', 'business greeting', 'sale poster', 'story', 'banner']),
    text('style', 'Style', 'Example: premium festive'),
    text('colors', 'Colors', 'Example: deep blue and gold'),
    select('textPlaceholder', 'Text placeholder', yesNo),
  ], { festival: 'Diwali', posterType: 'social media', textPlaceholder: 'yes' }, ['festival'], {
    primaryLabel: 'Festival poster prompt',
    subjectFields: ['festival', 'posterType'],
    detailFields: ['style', 'colors', 'textPlaceholder'],
    negativeType: 'general',
    secondaryOutputs: ['Background prompt'],
  }, { icon: 'FEST', tags: ['festival poster', 'Diwali prompt', 'holiday poster', 'social media poster'], seoTitle: 'Festival Poster Prompt Generator - Create Festival AI Poster Prompts', seoDescription: 'Create festival poster prompts for Diwali, Holi, Eid, Navratri, Christmas, New Year, greetings, banners, and sale posters.', keywords: ['festival poster prompt generator', 'Diwali poster prompt', 'AI festival poster prompt'] }),

  tool('business-poster-prompt-generator', 'Business Poster Prompt Generator', 'Generate business promotion poster prompts.', 'prompt', [
    text('businessType', 'Business type', 'Example: local bakery', true),
    text('offerProduct', 'Offer/product', 'Example: weekend cupcake sale'),
    select('posterStyle', 'Poster style', ['sale', 'launch', 'restaurant', 'real estate', 'gym', 'coaching', 'event', 'service']),
    text('brandColors', 'Brand colors', 'Example: red and cream'),
    text('cta', 'CTA', 'Example: Order now'),
    select('textPlaceholder', 'Text placeholder', yesNo),
  ], { posterStyle: 'sale', textPlaceholder: 'yes' }, ['businessType'], {
    primaryLabel: 'Business poster prompt',
    subjectFields: ['businessType', 'offerProduct'],
    detailFields: ['posterStyle', 'brandColors', 'cta', 'textPlaceholder'],
    negativeType: 'general',
    secondaryOutputs: ['Layout suggestion'],
  }, { icon: 'BIZ', tags: ['business poster', 'promotion poster', 'sale poster', 'local business'], seoTitle: 'Business Poster Prompt Generator - Create Business Promotion Image Prompts', seoDescription: 'Generate business promotion poster prompts for sales, launches, restaurants, real estate, gyms, coaching, events, and services.', keywords: ['business poster prompt generator', 'business promotion image prompt', 'sale poster prompt'] }),

  tool('social-media-banner-prompt-generator', 'Social Media Banner Prompt Generator', 'Generate social media banner prompts.', 'prompt', [
    select('platform', 'Platform', ['YouTube banner', 'Facebook cover', 'LinkedIn banner', 'X/Twitter banner', 'website banner']),
    text('brandTopic', 'Brand/topic', 'Example: AI marketing agency', true),
    text('style', 'Style', 'Example: professional futuristic'),
    text('colorTheme', 'Color theme', 'Example: navy, cyan, white'),
    select('textSpaceRequired', 'Text space required', yesNo),
  ], { platform: 'YouTube banner', textSpaceRequired: 'yes' }, ['brandTopic'], {
    primaryLabel: 'Banner prompt',
    subjectFields: ['brandTopic', 'platform'],
    detailFields: ['style', 'colorTheme', 'textSpaceRequired'],
    negativeType: 'general',
    platformField: 'platform',
    secondaryOutputs: ['Suggested aspect ratio', 'Composition tips'],
  }, { icon: 'BAN', tags: ['social media banner', 'YouTube banner', 'Facebook cover', 'LinkedIn banner'], seoTitle: 'Social Media Banner Prompt Generator - Create AI Banner Prompts', seoDescription: 'Create social media banner prompts with platform-specific aspect ratio, composition, text-safe space, and negative prompts.', keywords: ['social media banner prompt', 'YouTube banner prompt', 'LinkedIn banner prompt'] }),

  tool('app-ui-image-prompt-generator', 'App UI Image Prompt Generator', 'Generate app UI mockup image prompts.', 'prompt', [
    text('appType', 'App type', 'Example: finance tracker', true),
    select('screenType', 'Screen type', ['dashboard', 'login', 'landing page', 'analytics', 'e-commerce', 'fintech', 'social app', 'tools website']),
    select('uiStyle', 'UI style', ['minimal', 'glassmorphism', 'neumorphism', '3D', 'futuristic', 'dark mode', 'luxury']),
    select('device', 'Device', ['mobile', 'desktop', 'tablet']),
    text('colorPalette', 'Color palette', 'Example: slate, cyan, white'),
  ], { screenType: 'dashboard', uiStyle: 'minimal', device: 'mobile' }, ['appType'], {
    primaryLabel: 'UI mockup prompt',
    subjectFields: ['appType', 'screenType'],
    detailFields: ['uiStyle', 'device', 'colorPalette'],
    negativeType: 'general',
    secondaryOutputs: ['Hero mockup prompt'],
  }, { icon: 'UI', tags: ['app UI prompt', 'UI mockup', 'interface image', 'SaaS mockup'], seoTitle: 'App UI Image Prompt Generator - Create AI UI Mockup Prompts', seoDescription: 'Create app UI mockup image prompts for mobile, desktop, tablet, dashboards, login screens, analytics, e-commerce, fintech, and tools websites.', keywords: ['app UI image prompt', 'UI mockup prompt generator', 'AI UI prompt'] }),

  tool('website-hero-image-prompt-generator', 'Website Hero Image Prompt Generator', 'Generate website hero section image prompts.', 'prompt', [
    select('websiteType', 'Website type', ['SaaS', 'tools website', 'e-commerce', 'finance', 'travel', 'AI tools', 'education', 'agency', 'real estate']),
    select('heroStyle', 'Hero style', ['3D', 'glassmorphism', 'futuristic', 'professional', 'abstract', 'product-focused']),
    text('brandColors', 'Brand colors', 'Example: blue, white, coral'),
    text('layoutPreference', 'Layout preference', 'Example: subject on right with empty copy space'),
    select('aspectRatio', 'Aspect ratio', aspectOptions),
  ], { websiteType: 'SaaS', heroStyle: 'professional', aspectRatio: '16:9' }, ['websiteType'], {
    primaryLabel: 'Hero image prompt',
    subjectFields: ['websiteType', 'heroStyle'],
    detailFields: ['brandColors', 'layoutPreference'],
    negativeType: 'general',
    aspectField: 'aspectRatio',
    secondaryOutputs: ['Background prompt', 'Composition tips'],
  }, { icon: 'WEB', tags: ['website hero', 'hero image prompt', 'SaaS visual', 'web design'], seoTitle: 'Website Hero Image Prompt Generator - Create Website Hero AI Prompts', seoDescription: 'Generate website hero image prompts for SaaS, tools, e-commerce, finance, travel, AI, education, agency, and real estate websites.', keywords: ['website hero image prompt', 'hero prompt generator', 'SaaS hero image prompt'] }),

  tool('image-style-transfer-prompt-generator', 'Image Style Transfer Prompt Generator', 'Generate prompts to transform image style.', 'prompt', [
    textarea('originalImageDescription', 'Original image description', 'Example: portrait of a person in a blue jacket standing outdoors', true),
    select('targetStyle', 'Target style', ['cartoon', 'anime', 'oil painting', 'watercolor', 'pencil sketch', '3D', 'clay', 'cyberpunk', 'vintage', 'cinematic']),
    textarea('preserve', 'Preserve', 'face\npose\noutfit\nbackground\ncolors'),
    select('qualityLevel', 'Quality level', qualityOptions),
  ], { targetStyle: 'cinematic', preserve: 'face\npose\noutfit', qualityLevel: 'professional' }, ['originalImageDescription'], {
    primaryLabel: 'Style transfer prompt',
    subjectFields: ['originalImageDescription'],
    detailFields: ['targetStyle', 'preserve', 'qualityLevel'],
    negativeType: 'general',
    secondaryOutputs: ['Editing instruction prompt'],
  }, { icon: 'STYLE', requiresApi: true, apiEnv: 'VITE_IMAGE_EDIT_API_URL', apiNote: editingApiNote, estimatedTime: 'Prompt now, API later', tags: ['style transfer', 'image editing', 'photo style', 'API required'], seoTitle: 'Image Style Transfer Prompt Generator - Create Photo Style Change Prompts', seoDescription: 'Create style transfer prompts for transforming image style. Actual style transfer requires image editing API integration.', keywords: ['image style transfer prompt', 'photo style change prompt', 'AI style transfer prompt'] }),

  tool('image-editing-prompt-generator', 'Image Editing Prompt Generator', 'Generate prompts for editing existing images.', 'prompt', [
    textarea('currentImageDescription', 'Current image description', 'Example: product photo on a cluttered table', true),
    select('editType', 'Edit type', ['remove object', 'change background', 'add shadow', 'improve lighting', 'change color', 'upscale look', 'make professional', 'add object', 'retouch']),
    text('objectArea', 'Object/area to edit', 'Example: remove the coffee mug on the left'),
    textarea('desiredResult', 'Desired result', 'Example: clean studio product photo with soft shadow'),
    textarea('keepUnchanged', 'Keep unchanged details', 'Example: product shape, color, label, camera angle'),
  ], { editType: 'make professional' }, ['currentImageDescription'], {
    primaryLabel: 'Image editing prompt',
    subjectFields: ['currentImageDescription', 'editType'],
    detailFields: ['objectArea', 'desiredResult', 'keepUnchanged'],
    negativeType: 'general',
    secondaryOutputs: ['Masking instruction'],
  }, { icon: 'EDIT', requiresApi: true, apiEnv: 'VITE_IMAGE_EDIT_API_URL', apiNote: editingApiNote, estimatedTime: 'Prompt now, API later', tags: ['image editing', 'photo editing prompt', 'API required', 'masking'], seoTitle: 'Image Editing Prompt Generator - Create AI Photo Editing Prompts', seoDescription: 'Create AI image editing prompts, masking instructions, and negative prompts. Actual image editing requires backend/API integration.', keywords: ['image editing prompt generator', 'AI photo editing prompt', 'masking instruction prompt'] }),

  tool('background-remover-prompt-guide', 'Background Remover Prompt Guide', 'Guide users for background removal and create background replacement prompts.', 'guide', [
    text('imageSubject', 'Image subject', 'Example: black sneaker', true),
    text('currentBackground', 'Current background', 'Example: messy indoor table'),
    text('newBackgroundType', 'New background type', 'Example: clean white studio'),
    select('outputPurpose', 'Output purpose', ['product photo', 'profile photo', 'e-commerce', 'poster', 'social media']),
    select('edgeQuality', 'Edge quality', ['normal', 'hair/fur', 'transparent product', 'complex']),
  ], { outputPurpose: 'product photo', edgeQuality: 'normal' }, ['imageSubject'], {
    primaryLabel: 'Background removal instruction',
    subjectFields: ['imageSubject'],
    detailFields: ['currentBackground', 'newBackgroundType', 'outputPurpose', 'edgeQuality'],
    negativeType: 'product',
    secondaryOutputs: ['Replacement background prompt', 'API integration note'],
  }, { icon: 'BGR', requiresApi: true, apiEnv: 'VITE_BACKGROUND_REMOVE_API_URL', apiNote: editingApiNote, estimatedTime: 'Guide now, API later', tags: ['background remover', 'background removal guide', 'API required', 'product photo'], seoTitle: 'Background Remover Prompt Guide - Create Background Removal Instructions', seoDescription: 'Create background removal instructions and replacement background prompts. Real background removal requires backend/API integration.', keywords: ['background remover prompt guide', 'background removal instruction', 'background replacement prompt'] }),

  tool('image-upscale-prompt-guide', 'Image Upscale Prompt Guide', 'Create upscaling and enhancement instructions.', 'guide', [
    select('imageType', 'Image type', ['portrait', 'product', 'old photo', 'logo', 'poster', 'screenshot', 'artwork']),
    select('desiredScale', 'Desired scale', ['2x', '4x', 'HD', '4K']),
    textarea('enhancement', 'Enhancement', 'sharpen\ndenoise\nrestore details'),
  ], { imageType: 'product', desiredScale: '4K', enhancement: 'sharpen\ndenoise\nclean artifacts' }, ['imageType'], {
    primaryLabel: 'Upscale instruction prompt',
    subjectFields: ['imageType', 'desiredScale'],
    detailFields: ['enhancement'],
    negativeType: 'general',
    secondaryOutputs: ['Enhancement checklist', 'API integration note'],
  }, { icon: 'UP', requiresApi: true, apiEnv: 'VITE_IMAGE_UPSCALE_API_URL', apiNote: editingApiNote, estimatedTime: 'Guide now, API later', tags: ['image upscale', 'image enhancement', 'API required', 'restore photo'], seoTitle: 'Image Upscale Prompt Guide - Create AI Image Enhancement Instructions', seoDescription: 'Create upscaling and enhancement instructions for portraits, products, old photos, logos, posters, screenshots, and artwork.', keywords: ['image upscale prompt guide', 'AI image enhancement prompt', 'photo upscale instruction'] }),

  tool('passport-photo-prompt-guide', 'Passport Photo Prompt Guide', 'Create passport/photo ID style prompt and checklist.', 'guide', [
    text('countryPurpose', 'Country/purpose optional', 'Example: India passport renewal'),
    text('backgroundColor', 'Background color', 'Example: plain white'),
    text('outfit', 'Outfit', 'Example: dark shirt with collar'),
    select('photoType', 'Photo type', ['passport', 'visa', 'ID card', 'profile photo']),
    text('sizeRequirement', 'Size requirement manual input', 'Example: 2 x 2 inch or 35 x 45 mm'),
    select('expression', 'Expression', ['neutral', 'slight smile']),
    select('lighting', 'Lighting', lightingStylesData),
  ], { photoType: 'passport', expression: 'neutral', lighting: 'soft light' }, ['photoType'], {
    primaryLabel: 'Passport photo prompt',
    subjectFields: ['photoType', 'countryPurpose'],
    detailFields: ['backgroundColor', 'outfit', 'sizeRequirement', 'expression', 'lighting'],
    negativeType: 'portrait',
    secondaryOutputs: ['Checklist', 'Crop/size note'],
    tips: ['Always verify official passport/visa photo requirements.', 'Country-specific rules vary by authority and date.', 'Do not submit AI-generated images where official rules require an untouched real photo.'],
  }, { icon: 'ID', tags: ['passport photo', 'ID photo', 'visa photo', 'checklist'], seoTitle: 'Passport Photo Prompt Guide - Create ID Photo Prompt and Checklist', seoDescription: 'Create passport, visa, ID card, and profile photo prompts with checklist, crop notes, and official-requirement disclaimer.', keywords: ['passport photo prompt guide', 'ID photo prompt', 'visa photo checklist'] }),

  tool('image-prompt-enhancer', 'Image Prompt Enhancer', 'Convert simple prompt into professional detailed prompt.', 'enhancer', [
    textarea('simplePrompt', 'Simple prompt', 'Example: dog wearing sunglasses on beach', true),
    select('targetStyle', 'Target style', imageStylesData),
    select('platform', 'Platform', ['DALL-E', 'Midjourney', 'Stable Diffusion', 'Flux', 'Leonardo', 'Ideogram', 'general']),
    select('detailLevel', 'Detail level', ['medium', 'high', 'ultra']),
    select('aspectRatio', 'Aspect ratio', aspectOptions),
    select('addNegativePrompt', 'Add negative prompt', yesNo),
  ], { targetStyle: 'cinematic', platform: 'general', detailLevel: 'high', aspectRatio: '1:1', addNegativePrompt: 'yes' }, ['simplePrompt'], undefined, { featured: true, icon: 'ENH', tags: ['prompt enhancer', 'AI prompt', 'image prompt', 'Midjourney'], seoTitle: 'Image Prompt Enhancer - Improve Simple AI Image Prompts', seoDescription: 'Improve simple AI image prompts into professional detailed prompts with platform tips, negative prompts, style, and aspect ratio.', keywords: ['image prompt enhancer', 'improve AI image prompt', 'prompt enhancer for Midjourney'] }),

  tool('negative-prompt-generator', 'Negative Prompt Generator', 'Generate negative prompts for image models.', 'negative', [
    select('imageType', 'Image type', ['portrait', 'product', 'anime', 'logo', 'architecture', 'food', 'landscape', 'text poster', '3D render']),
    textarea('problemsToAvoid', 'Problems to avoid', 'blurry\nbad hands\ndistorted face\nwatermark\nextra fingers\ntext errors\nlow resolution\nnoise'),
  ], { imageType: 'portrait', problemsToAvoid: 'blurry\nbad hands\ndistorted face\nwatermark\nextra fingers\nlow resolution' }, ['imageType'], undefined, { featured: true, icon: 'NEG', tags: ['negative prompt', 'Stable Diffusion', 'AI image', 'prompt generator'], seoTitle: 'Negative Prompt Generator - Create Stable Diffusion Negative Prompts', seoDescription: 'Generate negative prompts for portraits, products, anime, logos, architecture, food, landscape, text posters, and 3D renders.', keywords: ['negative prompt generator', 'Stable Diffusion negative prompt', 'AI image negative prompt'] }),

  tool('image-aspect-ratio-guide', 'Image Aspect Ratio Guide', 'Suggest best aspect ratios for platforms.', 'aspect', [
    select('useCase', 'Platform/use case', ['Instagram post', 'Instagram story', 'Instagram reel', 'YouTube thumbnail', 'YouTube banner', 'Facebook cover', 'LinkedIn banner', 'Pinterest pin', 'product image', 'website hero', 'portrait', 'wedding card', 'mobile wallpaper', 'desktop wallpaper']),
  ], { useCase: 'Instagram story' }, ['useCase'], undefined, { featured: true, icon: 'RATIO', tags: ['aspect ratio', 'image size', 'social media size', 'guide'], seoTitle: 'Image Aspect Ratio Guide - Best Image Sizes for Social Media and Web', seoDescription: 'Find recommended image aspect ratios and pixel sizes for Instagram, YouTube, Facebook, LinkedIn, Pinterest, product images, websites, and wallpapers.', keywords: ['image aspect ratio guide', 'best image sizes', 'Instagram story size', 'YouTube thumbnail size'] }),

  tool('image-size-calculator', 'Image Size Calculator', 'Calculate image width/height by aspect ratio.', 'size', [
    number('currentWidth', 'Current width', '1080'),
    number('currentHeight', 'Current height', '1080'),
    select('targetAspectRatio', 'Target aspect ratio', aspectOptions),
    select('resizeMode', 'Resize mode', ['fit', 'crop', 'fill']),
    number('targetWidth', 'Target width optional', '1920'),
    number('targetHeight', 'Target height optional', ''),
  ], { currentWidth: '1080', currentHeight: '1080', targetAspectRatio: '16:9', resizeMode: 'fit', targetWidth: '1920' }, ['targetAspectRatio'], undefined, { icon: 'SIZE', tags: ['image size calculator', 'aspect ratio calculator', 'resize image', 'dimensions'], seoTitle: 'Image Size Calculator - Calculate Image Dimensions by Aspect Ratio', seoDescription: 'Calculate image width and height by target aspect ratio with fit, crop, fill guidance, copy result, and TXT download.', keywords: ['image size calculator', 'aspect ratio calculator', 'image dimension calculator'] }),

  tool('image-prompt-library', 'Image Prompt Library', 'Provide ready-made image prompt templates.', 'library', [
    text('search', 'Search prompt templates', 'Search product, logo, thumbnail, wedding, food, fashion...'),
    select('category', 'Filter by category', ['all', ...Array.from(new Set(promptLibraryData.map(item => item.category)))]),
  ], { category: 'all' }, [], undefined, { featured: true, icon: 'LIB', tags: ['prompt library', 'ready-made prompts', 'AI image prompts', 'templates'], seoTitle: 'Image Prompt Library - Ready Made AI Image Prompts', seoDescription: 'Search, filter, copy, download, and favorite ready-made AI image prompt templates for products, logos, thumbnails, wedding cards, posters, food, fashion, real estate, and more.', keywords: ['image prompt library', 'ready made AI image prompts', 'prompt templates'] }),

  tool('bulk-image-prompt-generator', 'Bulk Image Prompt Generator', 'Generate prompts for multiple products/topics at once.', 'bulk', [
    textarea('bulkItems', 'Bulk items', 'black headphones\npet water bottle\nluxury perfume\nleather shoes', true),
    select('promptType', 'Prompt type', ['product photo', 'social media post', 'ad creative', 'background', 'logo idea', 'website hero']),
    text('style', 'Style', 'Example: premium cinematic'),
    text('background', 'Background', 'Example: clean studio'),
    select('aspectRatio', 'Aspect ratio', aspectOptions),
  ], { bulkItems: 'black headphones\npet water bottle\nluxury perfume\nleather shoes', promptType: 'product photo', style: 'premium', background: 'clean studio', aspectRatio: '1:1' }, ['bulkItems'], undefined, { featured: true, icon: 'BULK', tags: ['bulk prompt generator', 'CSV export', 'product prompts', 'AI image'], seoTitle: 'Bulk Image Prompt Generator - Generate Multiple AI Image Prompts', seoDescription: 'Generate multiple AI image prompts from a bulk item list with shared style, background, aspect ratio, TXT export, and CSV download.', keywords: ['bulk image prompt generator', 'bulk AI prompts', 'CSV prompt export'] }),

  tool('ai-art-style-prompt-generator', 'AI Art Style Prompt Generator', 'Generate art-style prompts.', 'prompt', [
    text('subject', 'Subject', 'Example: mountain village under stars', true),
    select('artStyle', 'Art style', ['watercolor', 'oil painting', 'pencil sketch', 'digital art', 'fantasy art', 'cinematic', 'cyberpunk', 'vintage poster', '3D clay', 'pixel art']),
    text('mood', 'Mood', 'Example: peaceful and magical'),
    text('colorPalette', 'Color palette', 'Example: deep purple and warm gold'),
    select('detailLevel', 'Detail level', ['simple', 'detailed', 'ultra-detailed']),
  ], { artStyle: 'digital art', detailLevel: 'detailed' }, ['subject'], {
    primaryLabel: 'Art prompt',
    subjectFields: ['subject'],
    detailFields: ['artStyle', 'mood', 'colorPalette', 'detailLevel'],
    negativeType: 'general',
    secondaryOutputs: ['Style notes'],
  }, { icon: 'ART', tags: ['AI art', 'art style prompt', 'digital art', 'style generator'], seoTitle: 'AI Art Style Prompt Generator - Create AI Art Style Prompts', seoDescription: 'Generate art-style prompts for watercolor, oil painting, pencil sketch, digital art, fantasy, cinematic, cyberpunk, vintage poster, 3D clay, and pixel art.', keywords: ['AI art style prompt generator', 'art prompt generator', 'digital art prompt'] }),

  tool('food-photography-prompt-generator', 'Food Photography Prompt Generator', 'Generate food image prompts.', 'prompt', [
    text('foodItem', 'Food item', 'Example: spicy paneer tikka', true),
    text('cuisine', 'Cuisine', 'Example: Indian'),
    text('plateStyle', 'Plate style', 'Example: black ceramic plate'),
    text('background', 'Background', 'Example: rustic wooden table'),
    select('lighting', 'Lighting', lightingStylesData),
    select('cameraAngle', 'Camera angle', ['top-down', '45 degree', 'close-up', 'macro']),
    select('mood', 'Mood', ['restaurant', 'homemade', 'luxury', 'street food', 'healthy', 'festive']),
  ], { lighting: 'soft light', cameraAngle: '45 degree', mood: 'restaurant' }, ['foodItem'], {
    primaryLabel: 'Food photography prompt',
    subjectFields: ['foodItem', 'cuisine'],
    detailFields: ['plateStyle', 'background', 'lighting', 'cameraAngle', 'mood'],
    negativeType: 'food',
    secondaryOutputs: ['Styling tips'],
  }, { icon: 'FOOD', tags: ['food photography', 'food prompt', 'restaurant image', 'menu photo'], seoTitle: 'Food Photography Prompt Generator - Create Food Image Prompts', seoDescription: 'Generate food photography prompts with cuisine, plate style, background, lighting, camera angle, mood, negative prompt, and styling tips.', keywords: ['food photography prompt generator', 'food image prompt', 'restaurant food prompt'] }),

  tool('fashion-photo-prompt-generator', 'Fashion Photo Prompt Generator', 'Generate fashion, clothing, model, and outfit photo prompts.', 'prompt', [
    text('clothingProduct', 'Clothing/product', 'Example: embroidered kurta set', true),
    text('modelType', 'Model type optional', 'Example: adult model'),
    select('location', 'Location', ['studio', 'street', 'luxury indoor', 'outdoor', 'runway', 'lifestyle']),
    select('style', 'Style', ['premium', 'casual', 'editorial', 'luxury', 'streetwear', 'ethnic']),
    select('lighting', 'Lighting', lightingStylesData),
    text('pose', 'Pose', 'Example: walking pose with natural movement'),
  ], { location: 'studio', style: 'editorial', lighting: 'studio light' }, ['clothingProduct'], {
    primaryLabel: 'Fashion photo prompt',
    subjectFields: ['clothingProduct', 'modelType'],
    detailFields: ['location', 'style', 'lighting', 'pose'],
    negativeType: 'fashion',
    secondaryOutputs: ['Styling notes'],
  }, { icon: 'FASH', tags: ['fashion photo', 'clothing prompt', 'outfit image', 'editorial'], seoTitle: 'Fashion Photo Prompt Generator - Create AI Fashion Photography Prompts', seoDescription: 'Generate fashion, clothing, model, and outfit photo prompts with location, style, lighting, pose, negative prompt, and styling notes.', keywords: ['fashion photo prompt generator', 'AI fashion photography prompt', 'clothing product prompt'] }),

  tool('real-estate-image-prompt-generator', 'Real Estate Image Prompt Generator', 'Generate real estate, property, interior, exterior, and architecture prompts.', 'prompt', [
    select('propertyType', 'Property type', ['apartment', 'villa', 'office', 'shop', 'farmhouse', 'land', 'luxury home']),
    select('imageType', 'Image type', ['exterior', 'interior', 'living room', 'bedroom', 'kitchen', 'aerial', 'brochure']),
    select('style', 'Style', ['luxury', 'modern', 'minimal', 'realistic', 'cinematic']),
    select('lighting', 'Lighting', lightingStylesData),
    select('time', 'Time', ['day', 'sunset', 'night']),
  ], { propertyType: 'apartment', imageType: 'living room', style: 'modern', lighting: 'natural light', time: 'day' }, ['propertyType'], {
    primaryLabel: 'Real estate image prompt',
    subjectFields: ['propertyType', 'imageType'],
    detailFields: ['style', 'lighting', 'time'],
    negativeType: 'real estate',
    secondaryOutputs: ['Composition tips'],
  }, { icon: 'HOME', tags: ['real estate image', 'property prompt', 'interior prompt', 'architecture'], seoTitle: 'Real Estate Image Prompt Generator - Create Property Image Prompts', seoDescription: 'Generate real estate image prompts for property exteriors, interiors, living rooms, bedrooms, kitchens, aerial views, and brochures.', keywords: ['real estate image prompt generator', 'property image prompt', 'architecture prompt'] }),

  tool('pet-product-image-prompt-generator', 'Pet Product Image Prompt Generator', 'Generate pet product image prompts for dropshipping/e-commerce.', 'prompt', [
    text('productName', 'Product name', 'Example: portable pet water bottle', true),
    select('petType', 'Pet type', ['dog', 'cat', 'bird', 'fish', 'rabbit', 'general pet']),
    select('useCase', 'Use case', ['product-only', 'pet using product', 'lifestyle', 'ad creative', 'Amazon image', 'Shopify image']),
    text('background', 'Background', 'Example: bright park setting'),
    select('mood', 'Mood', ['cute', 'premium', 'playful', 'clean', 'natural']),
    select('aspectRatio', 'Aspect ratio', aspectOptions),
  ], { petType: 'dog', useCase: 'pet using product', mood: 'cute', aspectRatio: '1:1' }, ['productName'], {
    primaryLabel: 'Pet product image prompt',
    subjectFields: ['productName', 'petType'],
    detailFields: ['useCase', 'background', 'mood'],
    negativeType: 'product',
    aspectField: 'aspectRatio',
    secondaryOutputs: ['Ad creative prompt'],
  }, { icon: 'PET', tags: ['pet product', 'product photo', 'dropshipping', 'e-commerce'], seoTitle: 'Pet Product Image Prompt Generator - Create Pet Product Photo Prompts', seoDescription: 'Generate pet product image prompts for dropshipping and e-commerce with product-only, pet using product, lifestyle, ad creative, Amazon, and Shopify use cases.', keywords: ['pet product image prompt', 'pet product photo prompt', 'dropshipping product prompt'] }),
];

export const imageGenerationPromptOnlyNotice = promptOnlyNote;
export const imageGenerationApiNotice = generationApiNote;
export const imageEditingApiNotice = editingApiNote;
