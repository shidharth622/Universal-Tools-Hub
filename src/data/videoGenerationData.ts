export type VideoToolMode =
  | 'prompt'
  | 'script'
  | 'hooks'
  | 'storyboard'
  | 'shotlist'
  | 'ideas'
  | 'srt'
  | 'titles'
  | 'description'
  | 'hashtags'
  | 'checklist'
  | 'calendar'
  | 'aspect'
  | 'size'
  | 'bitrate'
  | 'compression';

export type VideoFieldType = 'text' | 'textarea' | 'select' | 'number';

export interface VideoField {
  name: string;
  label: string;
  type?: VideoFieldType;
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

export interface VideoToolSpec {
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
  mode: VideoToolMode;
  fields: VideoField[];
  initialValues: Record<string, string>;
  requiredFields: string[];
  estimatedTime: string;
  difficulty: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  negativeType?: string;
}

export const videoStylesData = [
  'cinematic',
  'realistic',
  '3D',
  'anime',
  'product commercial',
  'documentary',
  'luxury',
  'futuristic',
  'social media',
  'dramatic',
];

export const cameraMovementsData = [
  'slow zoom in',
  'dolly shot',
  'orbit shot',
  'handheld',
  'drone shot',
  'pan left',
  'pan right',
  'tracking shot',
  'close-up push-in',
  'pull-out',
];

export const videoLightingData = [
  'cinematic lighting',
  'soft studio light',
  'golden hour',
  'neon light',
  'dramatic shadows',
  'luxury rim light',
  'soft light',
  'studio lighting',
];

export const videoAspectRatioData = [
  { useCase: 'YouTube video', ratio: '16:9', resolution1080: '1920x1080', resolution4k: '3840x2160', notes: 'Best for standard long-form YouTube, webinars, and landscape video.' },
  { useCase: 'YouTube Shorts', ratio: '9:16', resolution1080: '1080x1920', resolution4k: '2160x3840', notes: 'Keep text and faces centered for Shorts UI safe areas.' },
  { useCase: 'Instagram Reels', ratio: '9:16', resolution1080: '1080x1920', resolution4k: '2160x3840', notes: 'Vertical full-screen format with center-safe captions.' },
  { useCase: 'Instagram Story', ratio: '9:16', resolution1080: '1080x1920', resolution4k: '2160x3840', notes: 'Avoid important text near the top and bottom app controls.' },
  { useCase: 'Instagram Feed', ratio: '4:5', resolution1080: '1080x1350', resolution4k: '2160x2700', notes: 'Tall feed posts often get more screen space than square.' },
  { useCase: 'TikTok', ratio: '9:16', resolution1080: '1080x1920', resolution4k: '2160x3840', notes: 'Use bold hooks and high center subject clarity.' },
  { useCase: 'Facebook video', ratio: '16:9 or 4:5', resolution1080: '1920x1080 or 1080x1350', resolution4k: '3840x2160', notes: 'Choose vertical or portrait for feeds, landscape for embeds.' },
  { useCase: 'LinkedIn video', ratio: '16:9 or 1:1', resolution1080: '1920x1080 or 1080x1080', resolution4k: '3840x2160', notes: 'Use clean professional framing and subtitle-safe space.' },
  { useCase: 'website hero video', ratio: '16:9 or 21:9', resolution1080: '1920x1080 or 2560x1080', resolution4k: '3840x2160', notes: 'Use wide motion with dark/light overlay-safe areas.' },
  { useCase: 'ad video', ratio: '9:16, 1:1, or 16:9', resolution1080: '1080x1920, 1080x1080, or 1920x1080', resolution4k: '2160x3840', notes: 'Match the ad placement and keep CTA text manually editable.' },
  { useCase: 'cinema', ratio: '21:9', resolution1080: '2560x1080', resolution4k: '4096x1716', notes: 'Use cinematic wide composition and strong shot continuity.' },
];

export const videoPromptTemplatesData = {
  aiVideo: 'Subject, scene, action, camera movement, lighting, duration, aspect ratio, mood, negative prompt.',
  productVideo: 'Product reveal, material detail, camera orbit, lifestyle use, benefit shot, platform-safe ending.',
  cinematic: 'Establishing shot, subject motion, lens feel, color grade, sound mood, final frame.',
  wedding: 'Opening names, venue mood, event sequence, family emotion, RSVP closing.',
  realEstate: 'Exterior reveal, entrance, room-by-room tour, amenities, neighborhood, CTA.',
  travel: 'Destination opener, movement shots, food/place highlights, personal reflection, outro.',
  adVideo: 'Hook, pain point, product benefit, proof or demo, offer, CTA.',
};

export const scriptTemplatesData = {
  Shorts: ['Hook in first 2 seconds', 'Fast visual change every 2-4 seconds', 'One clear takeaway', 'Short CTA'],
  Reels: ['Pattern interrupt hook', 'Visual transformation or example', 'Caption-friendly narration', 'Engagement CTA'],
  TikTok: ['Native-feeling hook', 'Problem or curiosity gap', 'Quick proof/demo', 'Comment/share CTA'],
  YouTube: ['Intro hook', 'Value promise', 'Sections', 'B-roll', 'CTA and description draft'],
  'UGC ad': ['Relatable opening', 'Problem', 'Product discovery', 'Benefit demo', 'Offer and CTA'],
  'product demo': ['Problem', 'Feature walkthrough', 'Benefit proof', 'Use case', 'CTA'],
  testimonial: ['Before state', 'Experience', 'After result', 'Recommendation', 'CTA'],
  'business promo': ['Who you help', 'Problem', 'Service/product', 'Proof', 'CTA'],
};

export const storyboardTemplatesData = ['Ad', 'explainer', 'product demo', 'social video', 'course', 'real estate', 'wedding'];

export const videoSeoChecklistData = [
  'Keyword in title',
  'Strong hook in first 3 seconds',
  'Clear thumbnail idea',
  'Description optimized',
  'Tags or hashtags added',
  'Captions or subtitles added',
  'CTA included',
  'Chapters or timestamps if useful',
  'Pinned comment idea',
  'End screen/cards if YouTube',
  'Retention improvement notes',
];

export const videoProductionChecklistData = {
  'pre-production': ['Idea finalized', 'Audience defined', 'Script ready', 'Storyboard ready', 'Shot list ready', 'Location ready', 'Props/products ready'],
  shoot: ['Camera/phone charged', 'Storage available', 'Lighting checked', 'Audio checked', 'B-roll planned', 'Backup take captured'],
  editing: ['Rough cut complete', 'Boring parts removed', 'Captions added', 'Music/SFX licensed or original', 'Color grade checked', 'Export settings checked'],
  publishing: ['Thumbnail ready', 'Title/description ready', 'SEO checked', 'Hashtags/tags ready', 'CTA included', 'Publish checklist reviewed'],
};

export const bitrateRecommendationData: Record<string, Record<string, [number, number]>> = {
  '720p': { '24': [2.5, 4], '30': [3, 5], '60': [4.5, 7.5] },
  '1080p': { '24': [6, 8], '30': [8, 12], '60': [12, 18] },
  '1440p': { '24': [16, 24], '30': [20, 30], '60': [30, 45] },
  '4K': { '24': [35, 45], '30': [45, 60], '60': [60, 85] },
};

export const brollIdeasData: Record<string, string[]> = {
  product: ['macro product detail', 'hands using product', 'packaging reveal', 'benefit close-up', 'lifestyle context'],
  travel: ['arrival sign', 'walking street shot', 'food close-up', 'landscape reveal', 'transport transition'],
  education: ['notebook detail', 'screen recording', 'teacher gesture', 'diagram close-up', 'student result'],
  business: ['team meeting', 'dashboard close-up', 'client handshake', 'workflow screen', 'office exterior'],
  'real estate': ['front elevation', 'door opening', 'wide living room', 'amenity detail', 'window view'],
  wedding: ['venue entrance', 'rings close-up', 'floral detail', 'family moment', 'mandap wide shot'],
  fitness: ['warm-up detail', 'form close-up', 'sweat towel', 'timer shot', 'result pose'],
  food: ['ingredient prep', 'steam close-up', 'plating motion', 'sauce pour', 'first bite'],
};

export const transitionTemplatesData = {
  'smooth zoom': 'Use a controlled scale-in between matching focal points.',
  'whip pan': 'Use fast horizontal motion blur to hide the cut.',
  'match cut': 'Match shape, motion, color, or framing between two scenes.',
  glitch: 'Use a short digital distortion between tech or energetic scenes.',
  'cinematic fade': 'Fade through black or light with sound tail for emotional pacing.',
  'product reveal': 'Use object wipe, shadow reveal, or light sweep to introduce the product.',
  'motion blur': 'Blend direction-matched movement across the cut.',
  'speed ramp': 'Accelerate into the cut and return to normal speed after impact.',
};

export const videoNegativePromptTemplatesData: Record<string, string[]> = {
  general: ['flicker', 'warped motion', 'jitter', 'low resolution', 'watermark', 'unreadable text', 'distorted anatomy', 'bad hands', 'extra limbs'],
  product: ['warped product shape', 'wrong logo', 'floating artifacts', 'bad reflections', 'fake labels', 'watermark', 'unstable rotation'],
  people: ['identity misuse', 'distorted face', 'bad lip sync', 'extra fingers', 'unconsented likeness', 'deceptive impersonation'],
  cinematic: ['shaky unwanted motion', 'flicker', 'overexposed highlights', 'muddy color grade', 'continuity errors', 'watermark'],
  text: ['misspelled text', 'unreadable captions', 'random letters', 'watermark', 'text artifacts'],
};

export const videoGenerationCategoryFaqs = [
  ['What are Video Generation & Editing Tools?', 'Video Generation & Editing Tools help users create AI video prompts, video scripts, storyboards, shot lists, hooks, captions, subtitles, SEO checklists, and video production plans.'],
  ['Do these tools generate real videos?', 'Prompt and script tools generate text-based prompts, scripts, and plans. Real video generation requires backend/API integration with a video generation service.'],
  ['Are these tools free?', 'Yes, the basic video prompt generators, script generators, storyboard tools, caption tools, checklists, and calculators are free to use.'],
  ['Can I create YouTube Shorts and Instagram Reels scripts?', 'Yes, the category includes YouTube Shorts Script Generator, Instagram Reels Script Generator, TikTok Script Generator, and video hook tools.'],
  ['Can I create product video prompts?', 'Yes, Product Video Prompt Generator, 3D Product Animation Prompt Generator, and Exploded View Video Prompt Generator help create product video prompts.'],
  ['Can I create subtitles?', 'Yes, the Subtitle SRT Generator can create SRT files from manually entered subtitle lines and timestamps. Auto transcription requires speech-to-text API.'],
  ['Can I download scripts and storyboards?', 'Yes, tools support copy, TXT/HTML download, CSV export, SRT download, and print where useful.'],
] as const;

export const videoGenerationRelatedCategoryIds = [
  'image-generation-tools',
  'ai',
  'social',
  'marketing-tools',
  'ecommerce-seller-tools',
  'wedding-invitation-tools',
  'business-startup-tools',
  'developer',
];

export const videoGenerationFeaturedToolIds = [
  'ai-video-prompt-generator',
  'product-video-prompt-generator',
  '3d-product-animation-prompt-generator',
  'youtube-shorts-script-generator',
  'instagram-reels-script-generator',
  'ugc-ad-video-script-generator',
  'storyboard-generator',
  'video-hook-generator',
  'subtitle-srt-generator',
  'video-seo-checklist',
];

const durations = ['5 seconds', '10 seconds', '15 seconds', '30 seconds', '45 seconds', '60 seconds', 'custom'];
const shortDurations = ['15 seconds', '30 seconds', '45 seconds', '60 seconds'];
const aspectOptions = ['9:16', '16:9', '1:1', '4:5', '21:9'];
const yesNo = ['yes', 'no'];
const platforms = ['YouTube', 'Shorts', 'Reels', 'TikTok', 'Facebook', 'Instagram', 'LinkedIn'];

const text = (name: string, label: string, placeholder?: string, required = false): VideoField => ({ name, label, placeholder, required });
const textarea = (name: string, label: string, placeholder?: string, required = false): VideoField => ({ name, label, type: 'textarea', placeholder, required });
const select = (name: string, label: string, options: string[], required = false): VideoField => ({ name, label, type: 'select', options, required });
const number = (name: string, label: string, placeholder?: string, required = false): VideoField => ({ name, label, type: 'number', placeholder, required });

const commonPromptFields = [
  select('style', 'Style', videoStylesData),
  select('cameraMovement', 'Camera movement', cameraMovementsData),
  select('lighting', 'Lighting', videoLightingData),
  select('duration', 'Duration', durations),
  select('aspectRatio', 'Aspect ratio', aspectOptions),
  select('mood', 'Mood', ['premium', 'emotional', 'energetic', 'calm', 'futuristic', 'luxury']),
];

function spec(
  id: string,
  name: string,
  description: string,
  mode: VideoToolMode,
  fields: VideoField[],
  initialValues: Record<string, string>,
  requiredFields: string[],
  options: Partial<VideoToolSpec> = {},
): VideoToolSpec {
  return {
    id,
    name,
    description,
    shortDescription: options.shortDescription || description,
    icon: options.icon || 'VID',
    tags: options.tags || ['video generation', 'AI video', 'video prompt'],
    featured: options.featured,
    requiresApi: options.requiresApi,
    apiNote: options.apiNote,
    apiEnv: options.apiEnv,
    mode,
    fields,
    initialValues,
    requiredFields,
    estimatedTime: options.estimatedTime || 'Instant',
    difficulty: options.difficulty || 'Easy',
    seoTitle: options.seoTitle || `${name} - Free Online Video Tool`,
    seoDescription: options.seoDescription || description,
    keywords: options.keywords || [name.toLowerCase(), id.replace(/-/g, ' '), 'video generation tools'],
    negativeType: options.negativeType || 'general',
  };
}

const promptApiNote = 'This tool creates professional prompts, scripts, storyboards, or editing instructions. It does not generate videos directly unless video generation API is connected.';
const realVideoApiNote = 'Real video generation requires backend/API integration. Do not expose API keys in frontend.';
const editingApiNote = 'Video editing, auto-captioning, background removal, lip-sync, motion tracking, and rendering require backend/API integration or a dedicated video processing service.';

export const videoGenerationToolSpecs: VideoToolSpec[] = [
  spec('ai-video-prompt-generator', 'AI Video Prompt Generator', 'Create detailed AI video prompts with scene, action, camera movement, lighting, style, duration, aspect ratio, and negative prompts.', 'prompt', [
    text('mainSubject', 'Main subject', 'Example: luxury smartwatch floating above glass', true),
    text('scene', 'Scene/background', 'Example: futuristic studio with reflections'),
    text('actionMotion', 'Action/motion', 'Example: product rotates slowly while light sweeps across it'),
    ...commonPromptFields,
    select('avoidText', 'Avoid text', yesNo),
  ], { style: 'cinematic', cameraMovement: 'slow zoom in', lighting: 'cinematic lighting', duration: '10 seconds', aspectRatio: '16:9', mood: 'premium', avoidText: 'yes' }, ['mainSubject'], { featured: true, tags: ['AI video', 'video prompt', 'Runway', 'Pika', 'Kling'], seoTitle: 'AI Video Prompt Generator - Create Professional AI Video Prompts', seoDescription: 'Generate detailed AI video prompts for cinematic scenes, product videos, reels, shorts, ads, and social media videos.', keywords: ['AI video prompt generator', 'video prompt generator', 'text to video prompt', 'AI video tools'] }),

  spec('text-to-video-prompt-generator', 'Text to Video Prompt Generator', 'Convert a simple idea into a professional text-to-video prompt.', 'prompt', [
    textarea('simpleIdea', 'Simple video idea', 'Example: a coffee cup becomes a city skyline at sunrise', true),
    select('videoType', 'Video type', ['cinematic scene', 'product ad', 'social media reel', 'explainer video', 'animation', 'travel video', 'wedding video', 'real estate video']),
    text('motion', 'Motion', 'Example: smooth reveal with gentle camera push'),
    text('cameraAngle', 'Camera angle', 'Example: low angle close-up'),
    ...commonPromptFields.filter(field => !['style', 'cameraMovement'].includes(field.name)),
  ], { videoType: 'cinematic scene', lighting: 'cinematic lighting', duration: '10 seconds', aspectRatio: '16:9', mood: 'emotional' }, ['simpleIdea'], { tags: ['text to video', 'AI video prompt', 'video idea'], seoTitle: 'Text to Video Prompt Generator - Convert Ideas into AI Video Prompts', seoDescription: 'Convert simple video ideas into detailed text-to-video prompts with motion, style, scene direction, and negative prompts.', keywords: ['text to video prompt generator', 'AI video idea prompt', 'text to video AI prompt'] }),

  spec('image-to-video-prompt-generator', 'Image to Video Prompt Generator', 'Generate motion prompts for turning a still image into a video.', 'prompt', [
    textarea('imageDescription', 'Image description', 'Example: portrait photo in a neon city street', true),
    text('subjectMotion', 'Main subject motion', 'Example: hair moves slightly, subject turns toward camera'),
    text('backgroundMotion', 'Background motion', 'Example: soft rain and distant lights moving'),
    select('cameraMovement', 'Camera movement', cameraMovementsData),
    select('motionIntensity', 'Motion intensity', ['subtle', 'medium', 'dramatic']),
    textarea('preserveDetails', 'Preserve details', 'face\nproduct\nlogo\nbackground\ncomposition'),
    select('duration', 'Duration', durations),
    select('aspectRatio', 'Aspect ratio', aspectOptions),
  ], { cameraMovement: 'slow zoom in', motionIntensity: 'subtle', preserveDetails: 'composition\nbackground', duration: '5 seconds', aspectRatio: '9:16' }, ['imageDescription'], { requiresApi: true, apiEnv: 'VITE_IMAGE_TO_VIDEO_API_URL', apiNote: realVideoApiNote, estimatedTime: 'Prompt now, API later', tags: ['image to video', 'motion prompt', 'API required'], seoTitle: 'Image to Video Prompt Generator - Animate Still Images with AI Prompts', seoDescription: 'Create image-to-video motion prompts for animating still images. Real image-to-video generation requires backend/API integration.', keywords: ['image to video prompt generator', 'animate still image prompt', 'AI motion prompt'] }),

  spec('product-video-prompt-generator', 'Product Video Prompt Generator', 'Generate product video prompts for e-commerce, ads, websites, and social media.', 'prompt', [
    text('productName', 'Product name', 'Example: matte black headphones', true),
    text('productCategory', 'Product category', 'Example: electronics'),
    text('materialColor', 'Product material/color', 'Example: matte black metal and leather'),
    select('videoType', 'Video type', ['product reveal', 'rotating product', 'lifestyle product video', 'luxury ad', 'unboxing', 'product demo', 'before/after', 'Amazon/Shopify video']),
    select('backgroundStyle', 'Background style', ['white studio', 'luxury black', 'marble', 'gradient', 'lifestyle', 'futuristic']),
    select('cameraMovement', 'Camera movement', cameraMovementsData),
    select('lighting', 'Lighting', videoLightingData),
    select('platform', 'Platform', ['Shopify', 'Amazon', 'Instagram', 'TikTok', 'YouTube Shorts', 'website hero']),
    select('duration', 'Duration', durations),
  ], { videoType: 'product reveal', backgroundStyle: 'white studio', cameraMovement: 'orbit shot', lighting: 'soft studio light', platform: 'Shopify', duration: '15 seconds' }, ['productName'], { featured: true, negativeType: 'product', tags: ['product video', 'e-commerce', 'Shopify', 'Amazon'], seoTitle: 'Product Video Prompt Generator - Create E-commerce Product Video Prompts', seoDescription: 'Create product video prompts for e-commerce, ads, websites, Amazon, Shopify, TikTok, Instagram, and product demo videos.', keywords: ['product video prompt generator', 'ecommerce product video prompt', 'Shopify product video prompt'] }),

  spec('3d-product-animation-prompt-generator', '3D Product Animation Prompt Generator', 'Generate 3D product animation prompts for premium tech/product showcase.', 'prompt', [
    text('productName', 'Product name', 'Example: wireless earbuds case', true),
    select('productType', 'Product type', ['headphones', 'perfume', 'watch', 'shoes', 'makeup box', 'bottle', 'smartphone', 'gadget', 'pet product', 'custom']),
    select('animationType', 'Animation type', ['product rotation', 'exploded view', 'floating reveal', 'assembly animation', 'disassembly animation', 'transparent internal view', 'cinematic product ad']),
    select('renderStyle', 'Render style', ['Apple-style', 'luxury', 'futuristic', 'technical diagram', 'premium studio']),
    select('lighting', 'Lighting', videoLightingData),
    select('cameraMovement', 'Camera movement', cameraMovementsData),
    select('duration', 'Duration', durations),
    select('aspectRatio', 'Aspect ratio', aspectOptions),
  ], { productType: 'gadget', animationType: 'floating reveal', renderStyle: 'Apple-style', lighting: 'luxury rim light', cameraMovement: 'orbit shot', duration: '10 seconds', aspectRatio: '16:9' }, ['productName'], { featured: true, negativeType: 'product', tags: ['3D product animation', 'product video', 'exploded view'], seoTitle: '3D Product Animation Prompt Generator - Create Premium Product Video Prompts', seoDescription: 'Generate premium 3D product animation prompts with product rotation, exploded view, assembly, disassembly, and cinematic showcase directions.', keywords: ['3D product animation prompt', 'product animation prompt generator', 'AI product video prompt'] }),

  spec('exploded-view-video-prompt-generator', 'Exploded View Video Prompt Generator', 'Generate professional exploded-view product animation prompts.', 'prompt', [
    text('productName', 'Product name', 'Example: smartwatch', true),
    textarea('components', 'Product parts/components', 'screen\nbattery\nsensor\nstrap'),
    textarea('internalDetails', 'Internal details to show', 'Example: circuit board, magnetic connector'),
    select('animationDirection', 'Animation direction', ['parts separate outward', 'parts assemble inward', 'slow motion disassembly', 'technical floating alignment']),
    text('background', 'Background', 'Example: dark technical studio'),
    select('lighting', 'Lighting', videoLightingData),
    select('style', 'Style', ['Apple-style', 'engineering', 'luxury tech', 'dark studio', 'white studio']),
  ], { animationDirection: 'parts separate outward', lighting: 'luxury rim light', style: 'Apple-style' }, ['productName'], { negativeType: 'product', tags: ['exploded view', 'technical animation', 'product animation'], seoTitle: 'Exploded View Video Prompt Generator - Create Technical Product Animation Prompts', seoDescription: 'Create exploded-view product animation prompts with components, internal details, scene sequence, and technical animation direction.', keywords: ['exploded view video prompt', 'technical product animation prompt', 'exploded product video'] }),

  spec('youtube-shorts-script-generator', 'YouTube Shorts Script Generator', 'Generate YouTube Shorts scripts with hook, voiceover, visuals, on-screen text, CTA, and hashtags.', 'script', [
    text('topic', 'Topic', 'Example: 3 AI tools creators should know', true),
    select('niche', 'Niche', ['tech', 'finance', 'education', 'motivation', 'business', 'comedy', 'facts', 'health', 'travel', 'product review']),
    select('length', 'Video length', shortDurations),
    select('tone', 'Tone', ['viral', 'educational', 'funny', 'serious', 'emotional', 'storytelling']),
    select('cta', 'CTA', ['subscribe', 'comment', 'visit website', 'buy now', 'no CTA']),
  ], { niche: 'tech', length: '30 seconds', tone: 'viral', cta: 'subscribe' }, ['topic'], { featured: true, tags: ['YouTube Shorts', 'script generator', 'short video'], seoTitle: 'YouTube Shorts Script Generator - Create Viral Shorts Scripts', seoDescription: 'Generate YouTube Shorts scripts with hook, voiceover, scene plan, on-screen text, CTA, hashtags, and timing estimate.', keywords: ['YouTube Shorts script generator', 'viral Shorts script', 'short video script'] }),

  spec('instagram-reels-script-generator', 'Instagram Reels Script Generator', 'Generate Instagram Reels scripts.', 'script', [
    text('topic', 'Reel topic', 'Example: skincare routine mistakes', true),
    text('audience', 'Audience', 'Example: busy college students'),
    select('reelStyle', 'Reel style', ['trending', 'educational', 'product promo', 'storytelling', 'transformation', 'before/after', 'funny', 'luxury']),
    select('length', 'Length', shortDurations),
    select('hookStyle', 'Hook style', ['curiosity', 'problem', 'result', 'story', 'question']),
    select('cta', 'CTA', ['follow', 'comment', 'save', 'share', 'buy now', 'no CTA']),
    select('captionTone', 'Caption tone', ['viral', 'professional', 'funny', 'emotional', 'educational', 'sales']),
  ], { reelStyle: 'educational', length: '30 seconds', hookStyle: 'problem', cta: 'save', captionTone: 'educational' }, ['topic'], { featured: true, tags: ['Instagram Reels', 'reels script', 'social video'], seoTitle: 'Instagram Reels Script Generator - Create Reels Video Scripts', seoDescription: 'Generate Instagram Reels hooks, scene scripts, on-screen text, captions, hashtags, and CTAs.', keywords: ['Instagram Reels script generator', 'Reels video script', 'reel hook generator'] }),

  spec('tiktok-video-script-generator', 'TikTok Video Script Generator', 'Generate TikTok video scripts.', 'script', [
    text('topic', 'Topic/product', 'Example: portable blender review', true),
    text('audience', 'Audience', 'Example: gym beginners'),
    select('tiktokStyle', 'TikTok style', ['UGC', 'trend', 'funny', 'storytime', 'problem-solution', 'product demo', 'reaction']),
    select('length', 'Length', shortDurations),
    select('tone', 'Tone', ['viral', 'casual', 'funny', 'serious', 'energetic']),
    select('cta', 'CTA', ['follow', 'comment', 'visit website', 'buy now', 'no CTA']),
  ], { tiktokStyle: 'UGC', length: '30 seconds', tone: 'casual', cta: 'comment' }, ['topic'], { tags: ['TikTok', 'TikTok script', 'short video'], seoTitle: 'TikTok Video Script Generator - Create TikTok Video Scripts', seoDescription: 'Generate TikTok scripts with opening hook, scenes, voiceover, on-screen captions, CTA, and hashtags.', keywords: ['TikTok video script generator', 'TikTok script ideas', 'TikTok hook script'] }),

  spec('youtube-video-script-generator', 'YouTube Video Script Generator', 'Generate long-form YouTube video scripts.', 'script', [
    text('topic', 'Video title/topic', 'Example: Best budget laptops for students', true),
    text('niche', 'Niche', 'Example: tech reviews'),
    text('audience', 'Target audience', 'Example: college students'),
    select('length', 'Video length', ['3 minutes', '5 minutes', '8 minutes', '10 minutes', '15 minutes']),
    select('structure', 'Structure', ['tutorial', 'review', 'comparison', 'storytelling', 'documentary', 'listicle', 'explainer']),
    select('tone', 'Tone', ['professional', 'casual', 'educational', 'storytelling', 'energetic']),
    select('cta', 'CTA', ['subscribe', 'comment', 'visit website', 'buy now', 'no CTA']),
  ], { length: '8 minutes', structure: 'tutorial', tone: 'educational', cta: 'subscribe' }, ['topic'], { tags: ['YouTube script', 'long-form video', 'video outline'], seoTitle: 'YouTube Video Script Generator - Create Full YouTube Scripts', seoDescription: 'Create full YouTube video scripts with intro hook, outline, sections, B-roll ideas, on-screen text, CTA, and description draft.', keywords: ['YouTube video script generator', 'full YouTube script', 'YouTube outline generator'] }),

  spec('faceless-video-script-generator', 'Faceless Video Script Generator', 'Generate scripts for faceless videos.', 'script', [
    text('topic', 'Topic', 'Example: strange history facts', true),
    select('niche', 'Niche', ['facts', 'motivational', 'finance', 'history', 'mystery', 'tech', 'tutorial', 'slideshow']),
    select('voiceoverTone', 'Voiceover tone', ['calm', 'dramatic', 'energetic', 'documentary', 'mysterious']),
    select('length', 'Video length', ['30 seconds', '60 seconds', '3 minutes', '5 minutes']),
    text('visualStyle', 'Visual style', 'Example: archival photos and animated text'),
  ], { niche: 'facts', voiceoverTone: 'documentary', length: '60 seconds' }, ['topic'], { tags: ['faceless video', 'voiceover script', 'YouTube automation'], seoTitle: 'Faceless Video Script Generator - Create Faceless YouTube Scripts', seoDescription: 'Generate faceless video scripts with voiceover, B-roll ideas, on-screen text, scene list, and CTA.', keywords: ['faceless video script generator', 'faceless YouTube script', 'voiceover script generator'] }),

  spec('ugc-ad-video-script-generator', 'UGC Ad Video Script Generator', 'Generate UGC-style video ads.', 'script', [
    text('productService', 'Product/service', 'Example: meal prep app', true),
    text('audience', 'Target audience', 'Example: busy professionals'),
    text('problem', 'Problem', 'Example: no time to plan meals'),
    text('benefit', 'Product benefit', 'Example: weekly plan in 2 minutes'),
    text('offer', 'Offer', 'Example: free 7-day trial'),
    select('platform', 'Platform', ['TikTok', 'Instagram', 'Facebook', 'YouTube Shorts']),
    select('style', 'Style', ['testimonial', 'problem-solution', 'unboxing', 'demo', 'before/after', 'review']),
    text('cta', 'CTA', 'Example: Try it free today'),
  ], { platform: 'TikTok', style: 'problem-solution' }, ['productService'], { featured: true, tags: ['UGC ad', 'video ad script', 'TikTok ad'], seoTitle: 'UGC Ad Video Script Generator - Create User Generated Style Video Ads', seoDescription: 'Generate UGC-style video ad scripts with hook, talking script, scene-by-scene plan, captions, CTA, and caption text.', keywords: ['UGC ad video script generator', 'user generated ad script', 'TikTok UGC script'] }),

  spec('product-demo-video-script-generator', 'Product Demo Video Script Generator', 'Generate product demo video scripts.', 'script', [
    text('productName', 'Product name', 'Example: ergonomic office chair', true),
    text('productCategory', 'Product category', 'Example: furniture'),
    text('problemSolved', 'Problem solved', 'Example: back pain during work'),
    textarea('keyFeatures', 'Key features', 'adjustable lumbar\nbreathable mesh\nquiet wheels'),
    textarea('benefits', 'Benefits', 'comfort\nbetter posture\nwork longer'),
    text('targetCustomer', 'Target customer', 'Example: remote workers'),
    select('demoStyle', 'Demo style', ['step-by-step', 'before/after', 'unboxing', 'tutorial', 'product walkthrough']),
    text('cta', 'CTA', 'Example: Shop now'),
  ], { demoStyle: 'product walkthrough' }, ['productName'], { tags: ['product demo', 'demo script', 'e-commerce'], seoTitle: 'Product Demo Video Script Generator - Create Product Demo Scripts', seoDescription: 'Generate product demo scripts with scene list, feature-benefit breakdown, voiceover, and CTA.', keywords: ['product demo video script generator', 'product walkthrough script', 'demo video script'] }),

  spec('video-ad-script-generator', 'Video Ad Script Generator', 'Generate ad scripts for video campaigns.', 'script', [
    text('productService', 'Product/service', 'Example: CRM for agencies', true),
    text('audience', 'Audience', 'Example: small agency owners'),
    text('painPoint', 'Pain point', 'Example: losing leads in spreadsheets'),
    text('offer', 'Offer', 'Example: 20% off annual plan'),
    select('platform', 'Platform', ['Facebook', 'Instagram', 'TikTok', 'YouTube', 'Google video ads', 'LinkedIn']),
    select('adLength', 'Ad length', ['6 seconds', '15 seconds', '30 seconds', '60 seconds']),
    select('framework', 'Framework', ['AIDA', 'PAS', 'problem-solution', 'before-after', 'testimonial']),
    text('cta', 'CTA', 'Example: Book a demo'),
  ], { platform: 'Instagram', adLength: '30 seconds', framework: 'PAS' }, ['productService'], { tags: ['video ad', 'ad script', 'marketing'], seoTitle: 'Video Ad Script Generator - Create High Converting Video Ads', seoDescription: 'Generate video ad scripts with hook, framework-based copy, visual direction, voiceover, on-screen text, and CTA.', keywords: ['video ad script generator', 'high converting video ad script', 'AIDA video ad'] }),

  spec('video-hook-generator', 'Video Hook Generator', 'Generate strong video hooks.', 'hooks', [
    text('topic', 'Topic/product', 'Example: editing videos faster', true),
    text('audience', 'Audience', 'Example: beginner creators'),
    select('platform', 'Platform', ['YouTube', 'Shorts', 'Reels', 'TikTok', 'Ads']),
    select('hookType', 'Hook type', ['curiosity', 'shock', 'problem', 'mistake', 'result', 'story', 'question']),
    select('tone', 'Tone', ['viral', 'professional', 'funny', 'emotional', 'educational', 'sales']),
    number('count', 'Number of hooks', '20'),
  ], { platform: 'Shorts', hookType: 'curiosity', tone: 'viral', count: '20' }, ['topic'], { featured: true, tags: ['video hooks', 'viral hooks', 'short video'], seoTitle: 'Video Hook Generator - Create Viral Video Opening Hooks', seoDescription: 'Generate viral video hooks, short hooks, long hooks, and on-screen text hooks for YouTube, Shorts, Reels, TikTok, and ads.', keywords: ['video hook generator', 'viral video hooks', 'shorts hook ideas'] }),

  spec('storyboard-generator', 'Storyboard Generator', 'Create storyboard for a video idea.', 'storyboard', [
    textarea('videoIdea', 'Video idea', 'Example: product ad showing a backpack surviving a rainy commute', true),
    select('videoType', 'Video type', ['ad', 'YouTube video', 'reel', 'product demo', 'explainer', 'wedding video', 'real estate tour', 'course video']),
    number('sceneCount', 'Number of scenes', '6'),
    text('style', 'Style', 'Example: cinematic social ad'),
    select('duration', 'Duration', durations),
    text('cta', 'CTA', 'Example: Shop the collection'),
  ], { videoType: 'ad', sceneCount: '6', duration: '30 seconds' }, ['videoIdea'], { featured: true, tags: ['storyboard', 'video planning', 'CSV export'], seoTitle: 'Storyboard Generator - Create Video Storyboards Online', seoDescription: 'Create video storyboard tables with scene number, visual description, camera angle, voiceover, on-screen text, duration, and notes.', keywords: ['storyboard generator', 'video storyboard online', 'storyboard table generator'] }),

  spec('shot-list-generator', 'Shot List Generator', 'Generate video production shot lists.', 'shotlist', [
    select('videoType', 'Video type', ['ad', 'YouTube video', 'reel', 'product demo', 'explainer', 'wedding video', 'real estate tour', 'course video']),
    text('location', 'Location', 'Example: modern kitchen studio'),
    text('subject', 'Subject/product', 'Example: coffee machine', true),
    select('style', 'Style', ['cinematic', 'documentary', 'product', 'social media', 'wedding', 'real estate']),
    textarea('requiredShots', 'Required shots', 'intro\nclose-up\nwide shot\ndetail shot\naction shot\nB-roll\noutro'),
  ], { videoType: 'product demo', style: 'product', requiredShots: 'intro\nclose-up\nwide shot\ndetail shot\naction shot\nB-roll\noutro' }, ['subject'], { tags: ['shot list', 'production planning', 'CSV export'], seoTitle: 'Shot List Generator - Create Video Production Shot Lists', seoDescription: 'Generate video shot lists with camera angle, movement, lens suggestion, and notes for production planning.', keywords: ['shot list generator', 'video production shot list', 'film shot list'] }),

  spec('b-roll-idea-generator', 'B-roll Idea Generator', 'Generate B-roll ideas for videos.', 'ideas', [
    text('topic', 'Video topic', 'Example: launching an online course', true),
    select('niche', 'Niche', ['product', 'travel', 'education', 'business', 'real estate', 'wedding', 'fitness', 'food']),
    text('location', 'Location', 'Example: home office'),
    select('style', 'Style', ['cinematic', 'documentary', 'corporate', 'lifestyle', 'product', 'travel']),
    number('count', 'Number of ideas', '12'),
  ], { niche: 'business', style: 'cinematic', count: '12' }, ['topic'], { tags: ['B-roll', 'shot ideas', 'video planning'], seoTitle: 'B-roll Idea Generator - Create B-roll Shot Ideas', seoDescription: 'Generate B-roll shot ideas with shot type, camera movement, and usage notes for videos.', keywords: ['B-roll idea generator', 'B-roll shot ideas', 'video B-roll planner'] }),

  spec('video-scene-generator', 'Video Scene Generator', 'Generate individual video scene ideas.', 'ideas', [
    text('topic', 'Video topic', 'Example: how a smart bottle works', true),
    number('sceneCount', 'Scene count', '5'),
    select('mood', 'Mood', ['premium', 'emotional', 'energetic', 'calm', 'futuristic', 'luxury']),
    text('location', 'Location', 'Example: clean studio'),
    text('mainSubject', 'Main subject', 'Example: smart bottle'),
    select('platform', 'Platform', platforms),
    select('duration', 'Duration', durations),
  ], { sceneCount: '5', mood: 'premium', platform: 'Reels', duration: '30 seconds' }, ['topic'], { tags: ['video scenes', 'scene generator', 'visual direction'], seoTitle: 'Video Scene Generator - Create Video Scene Ideas', seoDescription: 'Generate video scene ideas with visual direction, camera movement, on-screen text, and voiceover notes.', keywords: ['video scene generator', 'video scene ideas', 'scene planning tool'] }),

  spec('video-transition-prompt-generator', 'Video Transition Prompt Generator', 'Generate transition ideas and prompts for video editing.', 'prompt', [
    select('videoStyle', 'Video style', videoStylesData),
    select('transitionType', 'Transition type', ['smooth zoom', 'whip pan', 'match cut', 'glitch', 'cinematic fade', 'product reveal', 'motion blur', 'speed ramp']),
    text('fromScene', 'From scene', 'Example: creator points at laptop', true),
    text('toScene', 'To scene', 'Example: dashboard screen recording appears'),
    select('platform', 'Platform', platforms),
  ], { videoStyle: 'social media', transitionType: 'smooth zoom', platform: 'Reels' }, ['fromScene'], { tags: ['video transition', 'editing prompt', 'motion edit'], seoTitle: 'Video Transition Prompt Generator - Create Video Transition Ideas', seoDescription: 'Generate video transition instructions, editing prompts, timing suggestions, and sound effect suggestions.', keywords: ['video transition prompt generator', 'transition ideas for video editing', 'editing transition prompt'] }),

  spec('video-editing-prompt-generator', 'Video Editing Prompt Generator', 'Generate editing instructions for video editors or AI editing tools.', 'prompt', [
    textarea('rawVideoDescription', 'Raw video description', 'Example: 12-minute talking head video with product demo clips', true),
    select('editingGoal', 'Editing goal', ['make cinematic', 'make viral reel', 'remove boring parts', 'add subtitles', 'add music', 'color grade', 'add transitions', 'product ad edit', 'YouTube edit']),
    text('style', 'Style', 'Example: fast-paced premium creator edit'),
    select('pace', 'Pace', ['slow', 'medium', 'fast', 'energetic']),
    select('platform', 'Platform', platforms),
    select('durationTarget', 'Duration target', ['15 seconds', '30 seconds', '60 seconds', '3 minutes', '5 minutes', '10 minutes']),
  ], { editingGoal: 'make viral reel', pace: 'fast', platform: 'Reels', durationTarget: '30 seconds' }, ['rawVideoDescription'], { requiresApi: true, apiEnv: 'VITE_VIDEO_EDIT_API_URL', apiNote: editingApiNote, estimatedTime: 'Instructions now, API later', tags: ['video editing', 'editing prompt', 'API required'], seoTitle: 'Video Editing Prompt Generator - Create AI Video Editing Instructions', seoDescription: 'Create video editing prompts with timeline notes, music/SFX suggestions, subtitle style, and export format notes. Real editing requires API/editor integration.', keywords: ['video editing prompt generator', 'AI video editing instructions', 'video edit prompt'] }),

  spec('cinematic-video-prompt-generator', 'Cinematic Video Prompt Generator', 'Generate cinematic video prompts.', 'prompt', [
    text('subject', 'Subject', 'Example: athlete running through rain', true),
    text('location', 'Location', 'Example: empty city street at night'),
    select('cinematicStyle', 'Cinematic style', ['Hollywood', 'documentary', 'luxury commercial', 'dark dramatic', 'nature cinematic', 'sci-fi', 'emotional']),
    select('cameraMovement', 'Camera movement', cameraMovementsData),
    select('lighting', 'Lighting', videoLightingData),
    text('lensStyle', 'Lens style', 'Example: anamorphic lens, shallow depth of field'),
    select('colorGrading', 'Color grading', ['teal-orange', 'warm', 'cold', 'moody', 'natural']),
    select('duration', 'Duration', durations),
  ], { cinematicStyle: 'Hollywood', cameraMovement: 'tracking shot', lighting: 'dramatic shadows', colorGrading: 'teal-orange', duration: '10 seconds' }, ['subject'], { negativeType: 'cinematic', tags: ['cinematic video', 'AI video prompt', 'film prompt'], seoTitle: 'Cinematic Video Prompt Generator - Create Cinematic AI Video Prompts', seoDescription: 'Create cinematic AI video prompts with shot direction, camera movement, lighting, lens style, color grading, and negative prompts.', keywords: ['cinematic video prompt generator', 'cinematic AI video prompt', 'film prompt generator'] }),

  spec('wedding-video-invitation-script-generator', 'Wedding Video Invitation Script Generator', 'Generate wedding invitation video scripts.', 'script', [
    text('brideName', 'Bride name', 'Example: Aarya', true),
    text('groomName', 'Groom name', 'Example: Neel', true),
    text('weddingDate', 'Wedding date', 'Example: 12 December 2026'),
    text('venue', 'Venue', 'Example: Royal Palace Banquet'),
    textarea('events', 'Events', 'engagement\nmehndi\nhaldi\nsangeet\nmandap\nwedding\nreception'),
    select('style', 'Style', ['royal', 'Gujarati', 'Indian traditional', 'modern', 'floral', 'luxury', 'emotional']),
    select('languageStyle', 'Language style', ['English', 'Hindi-English', 'Gujarati-English']),
    select('duration', 'Duration', durations),
  ], { events: 'mehndi\nhaldi\nsangeet\nwedding\nreception', style: 'royal', languageStyle: 'English', duration: '30 seconds' }, ['brideName', 'groomName'], { tags: ['wedding video', 'video invitation', 'marriage invite'], seoTitle: 'Wedding Video Invitation Script Generator - Create Marriage Video Invite Script', seoDescription: 'Generate wedding video invitation scripts with scene plan, text overlay, music mood, and RSVP closing line.', keywords: ['wedding video invitation script', 'marriage video invite script', 'wedding invitation video generator'] }),

  spec('travel-vlog-planner', 'Travel Vlog Planner', 'Plan travel vlog videos.', 'script', [
    text('destination', 'Destination', 'Example: Manali', true),
    text('tripType', 'Trip type', 'Example: 3-day budget trip'),
    select('duration', 'Duration', ['30 seconds', '60 seconds', '3 minutes', '5 minutes', '10 minutes']),
    select('vlogStyle', 'Vlog style', ['cinematic', 'budget travel', 'couple vlog', 'family vlog', 'solo travel', 'food vlog', 'adventure']),
    textarea('keyPlaces', 'Key places', 'mall road\nriver point\nlocal cafe'),
    select('cta', 'CTA', ['subscribe', 'comment', 'visit website', 'save', 'no CTA']),
  ], { duration: '5 minutes', vlogStyle: 'cinematic', cta: 'subscribe' }, ['destination'], { tags: ['travel vlog', 'vlog planner', 'travel video'], seoTitle: 'Travel Vlog Planner - Plan Travel Videos and Vlogs', seoDescription: 'Plan travel vlog videos with structure, shot list, B-roll ideas, intro/outro, voiceover prompts, and title ideas.', keywords: ['travel vlog planner', 'travel video planner', 'vlog shot list'] }),

  spec('real-estate-video-tour-script-generator', 'Real Estate Video Tour Script Generator', 'Generate property video tour scripts.', 'script', [
    select('propertyType', 'Property type', ['apartment', 'villa', 'office', 'shop', 'farmhouse', 'land', 'luxury home']),
    text('location', 'Location', 'Example: Ahmedabad West', true),
    text('propertySize', 'Property size', 'Example: 1800 sq ft'),
    text('rooms', 'Rooms/BHK', 'Example: 3 BHK'),
    textarea('features', 'Features', 'modular kitchen\nbalcony\nparking'),
    textarea('amenities', 'Amenities', 'gym\nclubhouse\ngarden'),
    text('priceRent', 'Price/rent optional', 'Example: Rs 75 lakh'),
    select('videoStyle', 'Video style', ['luxury', 'professional', 'short reel', 'YouTube tour', 'ad video']),
  ], { propertyType: 'apartment', videoStyle: 'professional' }, ['location'], { tags: ['real estate video', 'property tour', 'tour script'], seoTitle: 'Real Estate Video Tour Script Generator - Create Property Tour Video Scripts', seoDescription: 'Create property video tour scripts with scene order, camera movement, voiceover, on-screen text, and CTA.', keywords: ['real estate video tour script', 'property tour script generator', 'real estate reel script'] }),

  spec('business-promo-video-script-generator', 'Business Promo Video Script Generator', 'Generate business promotional video scripts.', 'script', [
    text('businessName', 'Business name', 'Example: BrightTech Studio', true),
    text('businessType', 'Business type', 'Example: web design agency'),
    text('productService', 'Product/service', 'Example: conversion-focused websites'),
    text('audience', 'Target audience', 'Example: local businesses'),
    text('benefit', 'Main benefit', 'Example: more qualified leads'),
    text('offer', 'Offer', 'Example: free audit'),
    select('tone', 'Tone', ['professional', 'premium', 'friendly', 'local business', 'startup']),
    select('length', 'Video length', ['15 seconds', '30 seconds', '60 seconds']),
  ], { tone: 'professional', length: '30 seconds' }, ['businessName'], { tags: ['business promo', 'promo video script', 'local business'], seoTitle: 'Business Promo Video Script Generator - Create Business Video Scripts', seoDescription: 'Generate business promotional video scripts with scene plan, voiceover, on-screen text, and CTA.', keywords: ['business promo video script', 'business video script generator', 'promo video script'] }),

  spec('testimonial-video-script-generator', 'Testimonial Video Script Generator', 'Generate testimonial video question/script structure.', 'script', [
    text('productService', 'Product/service', 'Example: online coaching program', true),
    text('customerType', 'Customer type', 'Example: small business owner'),
    text('problemBefore', 'Problem before', 'Example: inconsistent leads'),
    text('resultAfter', 'Result after', 'Example: 3x more sales calls'),
    select('tone', 'Tone', ['authentic', 'professional', 'emotional', 'short', 'premium']),
    select('length', 'Length', ['15 seconds', '30 seconds', '60 seconds', '3 minutes']),
  ], { tone: 'authentic', length: '60 seconds' }, ['productService'], { tags: ['testimonial video', 'customer review', 'interview script'], seoTitle: 'Testimonial Video Script Generator - Create Customer Review Video Scripts', seoDescription: 'Generate testimonial video questions, structure, speaking prompts, short testimonial scripts, and CTA.', keywords: ['testimonial video script generator', 'customer review video script', 'testimonial questions'] }),

  spec('course-video-outline-generator', 'Course Video Outline Generator', 'Create course/lesson video outlines.', 'script', [
    text('courseTopic', 'Course topic', 'Example: beginner video editing', true),
    text('lessonTitle', 'Lesson title', 'Example: cutting your first reel'),
    select('studentLevel', 'Student level', ['beginner', 'intermediate', 'advanced']),
    select('lessonDuration', 'Lesson duration', ['5 minutes', '10 minutes', '15 minutes', '30 minutes']),
    text('teachingStyle', 'Teaching style', 'Example: practical step-by-step'),
    text('learningOutcome', 'Learning outcome', 'Example: edit a clean 30-second reel'),
  ], { studentLevel: 'beginner', lessonDuration: '10 minutes' }, ['courseTopic'], { tags: ['course video', 'lesson outline', 'education'], seoTitle: 'Course Video Outline Generator - Create Online Course Video Plans', seoDescription: 'Create course lesson outlines with intro script, sections, examples, recap, homework/task, and CTA.', keywords: ['course video outline generator', 'lesson video planner', 'online course script'] }),

  spec('podcast-to-short-video-planner', 'Podcast to Short Video Planner', 'Plan short clips from podcasts.', 'script', [
    text('podcastTopic', 'Podcast topic', 'Example: founder lessons', true),
    textarea('keyQuote', 'Key quote/idea', 'Example: Most startups fail because they sell too late.'),
    text('speaker', 'Guest/speaker optional', 'Example: Priya Shah'),
    select('clipLength', 'Clip length', shortDurations),
    select('platform', 'Platform', platforms),
    select('style', 'Style', ['subtitles-focused', 'quote clip', 'reaction clip', 'educational clip', 'controversial hook']),
  ], { clipLength: '30 seconds', platform: 'Shorts', style: 'subtitles-focused' }, ['podcastTopic'], { requiresApi: true, apiEnv: 'VITE_VIDEO_CAPTION_API_URL', apiNote: 'Do not auto-process audio unless speech-to-text API exists. This tool plans clips locally only.', tags: ['podcast clips', 'short video planner', 'captions'], seoTitle: 'Podcast to Short Video Planner - Turn Podcast Ideas into Short Clips', seoDescription: 'Plan podcast short clips with structure, hook, caption text, subtitle style, B-roll ideas, and title ideas. Auto audio processing requires API.', keywords: ['podcast to short video planner', 'podcast clip planner', 'podcast Shorts planner'] }),

  spec('video-caption-generator', 'Video Caption Generator', 'Generate social media captions for videos.', 'description', [
    text('topic', 'Video topic', 'Example: making coffee at home', true),
    select('platform', 'Platform', ['YouTube', 'Shorts', 'Reels', 'TikTok', 'Facebook', 'LinkedIn']),
    select('tone', 'Tone', ['viral', 'professional', 'funny', 'emotional', 'educational', 'sales']),
    select('cta', 'CTA', ['subscribe', 'comment', 'visit website', 'buy now', 'save', 'no CTA']),
    select('includeHashtags', 'Hashtags', yesNo),
  ], { platform: 'Reels', tone: 'viral', cta: 'comment', includeHashtags: 'yes' }, ['topic'], { tags: ['video captions', 'social caption', 'reels caption'], seoTitle: 'Video Caption Generator - Create Captions for Reels Shorts and YouTube', seoDescription: 'Generate short captions, long captions, CTA lines, and hashtags for videos across YouTube, Shorts, Reels, TikTok, Facebook, and LinkedIn.', keywords: ['video caption generator', 'Reels caption generator', 'Shorts caption generator'] }),

  spec('subtitle-srt-generator', 'Subtitle SRT Generator', 'Generate SRT subtitle files from manually entered subtitle lines and timestamps.', 'srt', [
    textarea('subtitleRows', 'Subtitle lines (start | end | text)', '00:00:00,000 | 00:00:02,500 | Welcome to this video\n00:00:02,500 | 00:00:05,000 | Today we will cover the basics'),
    textarea('plainScript', 'Or paste plain script', 'Welcome to this video.\nToday we will cover the basics.'),
    number('secondsPerLine', 'Approx seconds per line', '3'),
  ], { subtitleRows: '00:00:00,000 | 00:00:02,500 | Welcome to this video\n00:00:02,500 | 00:00:05,000 | Today we will cover the basics', secondsPerLine: '3' }, [], { featured: true, requiresApi: true, apiEnv: 'VITE_VIDEO_CAPTION_API_URL', apiNote: 'Auto transcription requires speech-to-text API. This tool creates SRT from manual timestamps or pasted text only.', tags: ['SRT generator', 'subtitles', 'captions'], seoTitle: 'Subtitle SRT Generator - Create SRT Subtitle Files Online', seoDescription: 'Create valid SRT subtitle files from manually entered subtitle lines and timestamps, with validation, copy, and .srt download.', keywords: ['Subtitle SRT generator', 'create SRT file online', 'SRT subtitle maker'] }),

  spec('video-title-generator', 'Video Title Generator', 'Generate video title ideas.', 'titles', [
    text('topic', 'Video topic', 'Example: AI tools for students', true),
    select('platform', 'Platform', platforms),
    select('style', 'Style', ['SEO', 'viral', 'curiosity', 'how-to', 'listicle', 'emotional', 'professional']),
    number('count', 'Number of titles', '12'),
    text('keyword', 'Main keyword', 'Example: AI tools'),
  ], { platform: 'YouTube', style: 'SEO', count: '12' }, ['topic'], { tags: ['video title', 'YouTube title', 'SEO title'], seoTitle: 'Video Title Generator - Create YouTube and Shorts Title Ideas', seoDescription: 'Generate video title ideas, short titles, SEO titles, and viral titles for YouTube, Shorts, Reels, TikTok, and ads.', keywords: ['video title generator', 'YouTube title generator', 'viral title ideas'] }),

  spec('video-description-generator', 'Video Description Generator', 'Generate video descriptions.', 'description', [
    text('topic', 'Video title/topic', 'Example: How to plan a 30-day content calendar', true),
    textarea('keyPoints', 'Key points', 'planning workflow\ncontent pillars\nposting schedule'),
    textarea('links', 'Links optional', 'Website: https://example.com'),
    select('cta', 'CTA', ['subscribe', 'comment', 'visit website', 'buy now', 'save', 'no CTA']),
    textarea('hashtags', 'Hashtags', '#video #creator #growth'),
    select('platform', 'Platform', platforms),
    select('tone', 'Tone', ['professional', 'educational', 'friendly', 'sales', 'casual']),
  ], { cta: 'subscribe', platform: 'YouTube', tone: 'educational' }, ['topic'], { tags: ['video description', 'YouTube SEO', 'description generator'], seoTitle: 'Video Description Generator - Create YouTube Video Descriptions', seoDescription: 'Generate YouTube and social video descriptions with key points, timestamps template, CTA block, links, and hashtag block.', keywords: ['video description generator', 'YouTube description generator', 'video SEO description'] }),

  spec('video-hashtag-generator', 'Video Hashtag Generator', 'Generate hashtags for videos.', 'hashtags', [
    text('topic', 'Video topic', 'Example: home workout routine', true),
    text('niche', 'Niche', 'Example: fitness'),
    select('platform', 'Platform', platforms),
    select('style', 'Style', ['broad', 'niche', 'viral', 'branded', 'local']),
    select('count', 'Number', ['10', '20', '50']),
  ], { platform: 'TikTok', style: 'niche', count: '20' }, ['topic'], { tags: ['video hashtags', 'TikTok hashtags', 'Reels hashtags'], seoTitle: 'Video Hashtag Generator - Create Hashtags for Reels Shorts and TikTok', seoDescription: 'Generate video hashtags, comma-separated tags, and YouTube tag-style keywords. Live volume requires API integration.', keywords: ['video hashtag generator', 'Reels hashtags', 'TikTok hashtag generator'] }),

  spec('video-seo-checklist', 'Video SEO Checklist', 'Create video SEO checklist.', 'checklist', [
    select('platform', 'Platform', ['YouTube', 'Instagram', 'TikTok', 'Facebook', 'LinkedIn']),
    text('videoType', 'Video type', 'Example: tutorial'),
    select('seoFocus', 'SEO focus', ['title', 'description', 'tags', 'thumbnail', 'retention', 'captions', 'engagement', 'all']),
  ], { platform: 'YouTube', seoFocus: 'all' }, ['platform'], { featured: true, tags: ['video SEO', 'checklist', 'YouTube optimization'], seoTitle: 'Video SEO Checklist - Optimize YouTube Reels Shorts and TikTok Videos', seoDescription: 'Create and save a video SEO checklist with progress for title, description, hashtags, captions, retention, thumbnail, CTA, and publishing tasks.', keywords: ['video SEO checklist', 'YouTube SEO checklist', 'Reels SEO checklist'] }),

  spec('video-content-calendar-generator', 'Video Content Calendar Generator', 'Generate video posting calendar.', 'calendar', [
    text('niche', 'Niche', 'Example: personal finance', true),
    select('platform', 'Platform', platforms),
    select('postingFrequency', 'Posting frequency', ['daily', '3x weekly', 'weekly', '2x daily']),
    select('days', 'Number of days', ['7', '14', '30', '60', '90']),
    select('contentGoal', 'Content goal', ['growth', 'sales', 'education', 'brand awareness', 'leads']),
    textarea('contentTypes', 'Content types', 'tutorial\ntrend\nreview\nbehind the scenes\nproduct demo\nstory\ntestimonial'),
  ], { platform: 'Reels', postingFrequency: '3x weekly', days: '30', contentGoal: 'growth', contentTypes: 'tutorial\ntrend\nreview\nbehind the scenes\nproduct demo\nstory\ntestimonial' }, ['niche'], { tags: ['video calendar', 'content calendar', 'CSV export'], seoTitle: 'Video Content Calendar Generator - Plan Reels Shorts and YouTube Videos', seoDescription: 'Generate video content calendars with ideas, hooks, formats, CTAs, and hashtag angles. Supports CSV/TXT export and browser-only draft saving.', keywords: ['video content calendar generator', 'Reels content calendar', 'YouTube content calendar'] }),

  spec('video-aspect-ratio-guide', 'Video Aspect Ratio Guide', 'Suggest best video aspect ratios and sizes.', 'aspect', [
    select('useCase', 'Platform/use case', videoAspectRatioData.map(item => item.useCase)),
    select('quality', 'Quality', ['720p', '1080p', '2K', '4K']),
  ], { useCase: 'YouTube Shorts', quality: '1080p' }, ['useCase'], { tags: ['video aspect ratio', 'video size', 'social media sizes'], seoTitle: 'Video Aspect Ratio Guide - Best Video Sizes for Social Media', seoDescription: 'Find recommended video aspect ratios, resolutions, safe area notes, and duration tips for YouTube, Shorts, Reels, TikTok, ads, and websites.', keywords: ['video aspect ratio guide', 'best video sizes', 'YouTube Shorts size'] }),

  spec('video-size-calculator', 'Video Size Calculator', 'Estimate video file size.', 'size', [
    number('duration', 'Duration', '60', true),
    select('durationUnit', 'Duration unit', ['seconds', 'minutes', 'hours']),
    number('bitrateMbps', 'Bitrate Mbps', '8', true),
    number('audioKbps', 'Audio bitrate Kbps', '128'),
    select('outputUnit', 'Output unit', ['MB', 'GB']),
  ], { duration: '60', durationUnit: 'seconds', bitrateMbps: '8', audioKbps: '128', outputUnit: 'MB' }, ['duration', 'bitrateMbps'], { tags: ['video size calculator', 'file size', 'bitrate'], seoTitle: 'Video Size Calculator - Estimate Video File Size by Bitrate', seoDescription: 'Estimate video file size from duration, video bitrate, audio bitrate, and output unit using transparent formulas.', keywords: ['video size calculator', 'video file size calculator', 'bitrate file size'] }),

  spec('video-bitrate-calculator', 'Video Bitrate Calculator', 'Calculate recommended video export bitrate.', 'bitrate', [
    select('resolution', 'Resolution', ['720p', '1080p', '1440p', '4K']),
    select('frameRate', 'Frame rate', ['24', '30', '60']),
    select('videoType', 'Video type', ['YouTube', 'Instagram', 'TikTok', 'website', 'archive']),
    number('duration', 'Duration seconds', '60'),
    number('targetSizeMB', 'Target file size optional MB', ''),
  ], { resolution: '1080p', frameRate: '30', videoType: 'YouTube', duration: '60' }, ['resolution', 'frameRate'], { tags: ['video bitrate', 'export settings', 'calculator'], seoTitle: 'Video Bitrate Calculator - Calculate Video Export Bitrate', seoDescription: 'Calculate recommended bitrate ranges and target-size bitrate for video export based on resolution, frame rate, duration, and platform.', keywords: ['video bitrate calculator', 'recommended video bitrate', 'export bitrate calculator'] }),

  spec('video-compression-guide', 'Video Compression Guide', 'Generate compression settings guide.', 'compression', [
    select('platform', 'Platform', platforms),
    number('originalSizeMB', 'Original file size MB', '500'),
    number('targetSizeMB', 'Target file size MB', '100'),
    select('resolution', 'Resolution', ['720p', '1080p', '1440p', '4K']),
    select('qualityPriority', 'Quality priority', ['maximum quality', 'balanced', 'smallest size']),
    select('format', 'Format', ['MP4', 'WebM', 'MOV', 'GIF']),
  ], { platform: 'YouTube', originalSizeMB: '500', targetSizeMB: '100', resolution: '1080p', qualityPriority: 'balanced', format: 'MP4' }, ['platform'], { requiresApi: true, apiEnv: 'VITE_VIDEO_RENDER_API_URL', apiNote: 'Actual compression requires video processing API/tool. This generates guide/settings only.', tags: ['video compression', 'export guide', 'file size'], seoTitle: 'Video Compression Guide - Reduce Video File Size Settings', seoDescription: 'Generate video compression settings, bitrate suggestions, format guidance, checklist, and export notes. Actual compression requires video processing.', keywords: ['video compression guide', 'reduce video file size settings', 'video export compression'] }),

  spec('video-production-checklist', 'Video Production Checklist', 'Create video production checklist.', 'checklist', [
    select('videoType', 'Video type', ['YouTube', 'reel', 'ad', 'course', 'product demo', 'wedding', 'real estate', 'business promo']),
    select('productionStage', 'Production stage', ['pre-production', 'shoot', 'editing', 'publishing', 'all']),
    select('teamSize', 'Team size', ['solo', 'small team', 'agency']),
  ], { videoType: 'YouTube', productionStage: 'all', teamSize: 'solo' }, ['videoType'], { tags: ['production checklist', 'shoot planning', 'editing workflow'], seoTitle: 'Video Production Checklist - Plan Shoot Edit and Publish Workflow', seoDescription: 'Create and save a video production checklist for pre-production, shoot, editing, publishing, and team workflows.', keywords: ['video production checklist', 'video shoot checklist', 'video workflow checklist'] }),
];

export const videoPromptOnlyNotice = promptApiNote;
export const videoGenerationApiNotice = realVideoApiNote;
export const videoEditingApiNotice = editingApiNote;
