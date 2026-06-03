import {
  aspectRatioData,
  imageGenerationToolSpecs,
  negativePromptTemplatesData,
  productPromptTemplatesData,
  promptLibraryData,
  socialMediaImageTemplatesData,
  type ImageGenerationToolSpec,
} from '../data/imageGenerationData';

export type ImageToolValues = Record<string, string>;

export interface GeneratedPromptResult {
  primaryLabel: string;
  prompt: string;
  shortPrompt: string;
  negativePrompt: string;
  badges: string[];
  notes: string[];
  sections: Array<{ label: string; text: string }>;
}

export interface AspectRatioResult {
  useCase: string;
  ratio: string;
  size: string;
  notes: string;
}

export interface SizeCalculationResult {
  width: number;
  height: number;
  aspectRatio: string;
  resizeMode: string;
  notes: string[];
}

export interface BulkPromptRow {
  item: string;
  prompt: string;
  negativePrompt: string;
}

export const imageApiConfig = {
  generation: ((import.meta as any).env?.VITE_IMAGE_GENERATION_API_URL as string | undefined) || '',
  edit: ((import.meta as any).env?.VITE_IMAGE_EDIT_API_URL as string | undefined) || '',
  backgroundRemove: ((import.meta as any).env?.VITE_BACKGROUND_REMOVE_API_URL as string | undefined) || '',
  upscale: ((import.meta as any).env?.VITE_IMAGE_UPSCALE_API_URL as string | undefined) || '',
  backend: ((import.meta as any).env?.VITE_BACKEND_API_URL as string | undefined) || '',
  promptLibrary: ((import.meta as any).env?.VITE_PROMPT_LIBRARY_API_URL as string | undefined) || '',
};

const labelOverrides: Record<string, string> = {
  mainSubject: 'main subject',
  productName: 'product',
  productCategory: 'category',
  materialColor: 'material/color',
  backgroundStyle: 'background style',
  cameraAngle: 'camera angle',
  aspectRatio: 'aspect ratio',
  qualityLevel: 'quality level',
  avoidText: 'avoid text',
  renderStyle: 'render style',
  detailLevel: 'detail level',
  videoTopic: 'video topic',
  thumbnailStyle: 'thumbnail style',
  colorTheme: 'color theme',
  textPlaceholder: 'text placeholder',
  clickbaitLevel: 'clickbait level',
  postType: 'post type',
  brandColors: 'brand colors',
  productService: 'product/service',
  targetAudience: 'target audience',
  mainOffer: 'main offer',
  productImageStyle: 'product image style',
  brandName: 'brand name',
  logoStyle: 'logo style',
  symbolIdea: 'symbol idea',
  fontStyle: 'font style',
  avoidTextErrors: 'avoid text errors',
  brandType: 'brand type',
  mascotType: 'mascot type',
  useCase: 'use case',
  avatarType: 'avatar type',
  genderAge: 'gender/age',
  characterType: 'character type',
  ageRange: 'age range',
  animeStyle: 'anime style',
  portraitType: 'portrait type',
  cameraLens: 'camera lens',
  weddingTheme: 'wedding theme',
  coupleNames: 'couple names',
  posterType: 'poster type',
  businessType: 'business type',
  offerProduct: 'offer/product',
  posterStyle: 'poster style',
  brandTopic: 'brand/topic',
  textSpaceRequired: 'text space required',
  appType: 'app type',
  screenType: 'screen type',
  uiStyle: 'UI style',
  websiteType: 'website type',
  heroStyle: 'hero style',
  layoutPreference: 'layout preference',
  originalImageDescription: 'original image description',
  targetStyle: 'target style',
  currentImageDescription: 'current image description',
  editType: 'edit type',
  objectArea: 'object/area',
  desiredResult: 'desired result',
  keepUnchanged: 'keep unchanged',
  imageSubject: 'image subject',
  currentBackground: 'current background',
  newBackgroundType: 'new background type',
  outputPurpose: 'output purpose',
  edgeQuality: 'edge quality',
  imageType: 'image type',
  desiredScale: 'desired scale',
  countryPurpose: 'country/purpose',
  backgroundColor: 'background color',
  sizeRequirement: 'size requirement',
  simplePrompt: 'simple prompt',
  addNegativePrompt: 'add negative prompt',
  problemsToAvoid: 'problems to avoid',
  targetAspectRatio: 'target aspect ratio',
  resizeMode: 'resize mode',
  targetWidth: 'target width',
  targetHeight: 'target height',
  bulkItems: 'bulk items',
  promptType: 'prompt type',
  foodItem: 'food item',
  plateStyle: 'plate style',
  clothingProduct: 'clothing/product',
  modelType: 'model type',
  propertyType: 'property type',
};

const aspectRecommendations: Record<string, AspectRatioResult> = {
  'Instagram post': { useCase: 'Instagram post', ratio: '1:1 or 4:5', size: '1080x1080 or 1080x1350', notes: 'Use 4:5 for more feed presence and 1:1 for square grids.' },
  'Instagram story': { useCase: 'Instagram story', ratio: '9:16', size: '1080x1920', notes: 'Keep important text away from the top and bottom app UI zones.' },
  'Instagram reel': { useCase: 'Instagram reel', ratio: '9:16', size: '1080x1920', notes: 'Use a centered focal subject and safe text space.' },
  'YouTube thumbnail': { useCase: 'YouTube thumbnail', ratio: '16:9', size: '1280x720', notes: 'Use strong contrast and readable subject detail at small sizes.' },
  'YouTube banner': { useCase: 'YouTube banner', ratio: '16:9 with center-safe area', size: '2560x1440', notes: 'Keep logos and text in the center safe area for mobile and TV.' },
  'Facebook cover': { useCase: 'Facebook cover', ratio: '16:9', size: '1640x924', notes: 'Keep the main subject centered because device crops vary.' },
  'LinkedIn banner': { useCase: 'LinkedIn banner', ratio: '4:1', size: '1584x396', notes: 'Leave space near the left for profile photo overlap.' },
  'Pinterest pin': { useCase: 'Pinterest pin', ratio: '2:3', size: '1000x1500', notes: 'Vertical content performs better for pins.' },
  'product image': { useCase: 'product image', ratio: '1:1', size: '2000x2000', notes: 'Square images work well for marketplaces and product grids.' },
  'website hero': { useCase: 'website hero', ratio: '16:9 or 21:9', size: '1920x1080 or 2560x1080', notes: 'Use wide composition with clear copy-safe space.' },
  portrait: { useCase: 'portrait', ratio: '3:4', size: '1200x1600', notes: 'Portrait ratio gives enough room for head, shoulders, and background.' },
  'wedding card': { useCase: 'wedding card', ratio: '3:4 or 4:5', size: '1500x2000', notes: 'Use vertical composition with a center text-safe area.' },
  'mobile wallpaper': { useCase: 'mobile wallpaper', ratio: '9:16', size: '1080x1920', notes: 'Keep the subject away from lock-screen clock areas.' },
  'desktop wallpaper': { useCase: 'desktop wallpaper', ratio: '16:9', size: '1920x1080 or 3840x2160', notes: 'Use wide details and avoid important content near edges.' },
};

export function getImageGenerationSpec(id: string | null | undefined) {
  return imageGenerationToolSpecs.find(spec => spec.id === id);
}

export function getImageApiStatus(spec: ImageGenerationToolSpec) {
  if (!spec.requiresApi) return 'This tool generates prompts only.';
  const envName = spec.apiEnv || 'VITE_BACKEND_API_URL';
  const value = ((import.meta as any).env?.[envName] as string | undefined) || '';
  if (value.trim()) return `API endpoint configured: ${envName}. The frontend still does not expose secret API keys.`;
  return `API endpoint missing: ${envName}. Real image generation or processing requires backend/API integration.`;
}

export function clean(value?: string, fallback = '') {
  return (value || '').trim() || fallback;
}

export function splitLines(value?: string) {
  return (value || '')
    .split(/\r?\n|,/)
    .map(item => item.trim())
    .filter(Boolean);
}

export function slugifyImageText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'image-prompt';
}

function labelFor(fieldName: string) {
  return labelOverrides[fieldName] || fieldName.replace(/([A-Z])/g, ' $1').replace(/[-_]+/g, ' ').toLowerCase();
}

function valueOf(values: ImageToolValues, key: string, fallback = '') {
  return clean(values[key], fallback);
}

function detailLine(values: ImageToolValues, key: string) {
  const value = valueOf(values, key);
  if (!value) return '';
  const normalized = key === 'avoidText' && value === 'yes' ? 'avoid visible text and unreadable typography' : value;
  return `${labelFor(key)}: ${normalized}`;
}

function subjectFrom(values: ImageToolValues, fields: string[]) {
  const subject = fields.map(field => valueOf(values, field)).filter(Boolean).join(', ');
  return subject || 'the described subject';
}

function negativeFor(type: string, values: ImageToolValues) {
  const key = type in negativePromptTemplatesData ? type : type.toLowerCase();
  const base = negativePromptTemplatesData[key] || negativePromptTemplatesData.general;
  const extra = splitLines(values.problemsToAvoid);
  const avoidText = values.avoidText === 'yes' || values.avoidTextErrors === 'yes' || values.textPlaceholder === 'no';
  const combined = [...base, ...extra, ...(avoidText ? ['random text', 'misspelled text', 'unreadable letters'] : [])];
  return Array.from(new Set(combined)).join(', ');
}

function shortPrompt(subject: string, values: ImageToolValues, spec: ImageGenerationToolSpec) {
  const keys = ['style', 'renderStyle', 'artStyle', 'animeStyle', 'lighting', 'cameraAngle', 'mood', 'aspectRatio'];
  const extras = keys.map(key => valueOf(values, key)).filter(Boolean);
  return [subject, ...extras, spec.promptSettings?.primaryLabel || 'AI image prompt'].filter(Boolean).join(', ');
}

function platformNote(platform: string) {
  const product = productPromptTemplatesData.find(item => item.platform.toLowerCase() === platform.toLowerCase());
  if (product) return product.notes;
  const social = socialMediaImageTemplatesData.find(item => platform.toLowerCase().includes(item.platform.toLowerCase().split(' ')[0]));
  if (social) return `${social.platform}: recommended ratio ${social.ratio}, suggested size ${social.size}.`;
  return platform ? `${platform}: review platform-specific crop, text-safe areas, and policy rules before publishing.` : 'Use the prompt in your preferred image platform and adjust model-specific syntax as needed.';
}

function aspectNote(values: ImageToolValues, aspectField?: string) {
  const ratio = aspectField ? valueOf(values, aspectField) : valueOf(values, 'aspectRatio');
  const match = aspectRatioData.find(item => item.ratio === ratio);
  return match ? `${match.ratio} (${match.label}), suggested size ${match.size}` : ratio || '';
}

function secondaryText(label: string, subject: string, values: ImageToolValues, spec: ImageGenerationToolSpec, negativePrompt: string) {
  const aspect = aspectNote(values, spec.promptSettings?.aspectField);
  const platform = valueOf(values, spec.promptSettings?.platformField || 'platform');
  const style = valueOf(values, 'style') || valueOf(values, 'renderStyle') || valueOf(values, 'heroStyle') || valueOf(values, 'artStyle') || valueOf(values, 'targetStyle') || 'professional';
  const background = valueOf(values, 'background') || valueOf(values, 'backgroundStyle') || valueOf(values, 'newBackgroundType') || 'clean background';
  switch (label) {
    case 'Short prompt':
      return shortPrompt(subject, values, spec);
    case 'Suggested model/platform notes':
      return `${spec.promptSettings?.modelNote || 'Use this as a general image prompt.'}\n${platformNote(platform)}\n${aspect ? `Aspect ratio: ${aspect}.` : ''}`;
    case 'Prompt quality tips':
      return ['Name the subject clearly.', 'Add style, lighting, camera angle, mood, and aspect ratio.', 'Keep text requests simple because many image models still distort typography.'].join('\n');
    case 'Background prompt':
    case 'Invitation background prompt':
    case 'Replacement background prompt':
      return `Create a ${background} for ${subject}, ${style} style, clean composition, clear focal depth, text-safe negative space where needed, ${aspect || 'balanced aspect ratio'}.`;
    case 'Platform-specific image notes':
      return platformNote(platform);
    case 'Product photography tips':
      return ['Keep product proportions accurate.', 'Use clean lighting and visible edges.', 'Avoid fake brand claims, badges, reviews, or certification marks.'].join('\n');
    case 'Exploded view prompt':
      return `Exploded-view 3D render of ${subject}, separated components arranged cleanly, precise spacing, technical premium look, labels avoided unless added manually later, ${valueOf(values, 'lighting', 'studio lighting')}.`;
    case 'Animation prompt optional':
      return `Short product animation concept for ${subject}: slow camera orbit, floating product reveal, soft light sweep, optional exploded-view assembly, seamless premium studio motion.`;
    case 'Text placement suggestion':
      return `Reserve a high-contrast empty area for short headline text. Keep important faces, products, and logos away from that area. Add final text manually for accuracy.`;
    case 'Color/contrast tips':
      return `Use a bright foreground against a darker or simpler background. Increase separation with rim light, outline glow, or warm/cool contrast.`;
    case 'Suggested aspect ratio':
      return aspect || getAspectRatioRecommendation(valueOf(values, 'postType') || valueOf(values, 'platform') || 'Instagram post').ratio;
    case 'Design tips':
      return ['Use one clear focal element.', 'Leave room for final typography.', 'Avoid clutter and tiny unreadable details.'].join('\n');
    case 'Banner layout suggestion':
      return `Place ${subject} as the main focal element, keep CTA-safe empty space, align offer and brand visuals in a clean grid, and avoid tiny text in the generated image.`;
    case 'CTA placement suggestion':
      return `Place the CTA in an empty corner or lower third after generation. Add final text manually to avoid AI text errors.`;
    case 'Icon-only prompt':
      return `Icon-only logo mark for ${subject}, ${style} style, no text, simple scalable silhouette, high contrast, centered on a plain background.`;
    case 'Brand mark prompt':
      return `Brand mark for ${subject}, ${valueOf(values, 'symbolIdea', 'symbolic geometric icon')}, ${valueOf(values, 'colorPalette', 'limited color palette')}, clean vector identity, no mockup, no watermark.`;
    case 'Character sheet prompt':
      return `Character sheet for ${subject}, front view, side view, back view, expression variations, consistent outfit and color palette, clean neutral background.`;
    case 'Profile picture prompt':
      return `Profile picture avatar for ${subject}, centered head-and-shoulders composition, readable at small sizes, clean background, ${style} style.`;
    case 'Style tips':
    case 'Style notes':
    case 'Styling notes':
    case 'Styling tips':
      return `Use consistent ${style} visual language, coherent lighting, clean edges, and controlled color palette. Negative prompt: ${negativePrompt}.`;
    case 'Camera settings prompt':
      return `${subject}, ${valueOf(values, 'cameraLens', '85mm')} portrait lens look, soft depth of field, natural skin texture, balanced exposure, professional color grading.`;
    case 'Layout suggestion':
      return `Use a clear hierarchy: main visual first, headline-safe area second, CTA-safe lower area third. Add final copy manually after image creation.`;
    case 'Composition tips':
      return ['Use a strong main subject.', 'Keep the crop safe for the selected platform.', 'Leave empty areas for web or social text overlays.'].join('\n');
    case 'Hero mockup prompt':
      return `Website/app hero mockup featuring ${subject}, polished UI screens, realistic device framing, clean layout, ${style} style, wide composition.`;
    case 'Editing instruction prompt':
      return `Use the provided image as the source. Transform it into ${style} style while preserving ${valueOf(values, 'preserve', 'identity-safe structural details')}. Do not invent misleading identity details.`;
    case 'Masking instruction':
      return `Mask only ${valueOf(values, 'objectArea', 'the requested edit area')}. Preserve ${valueOf(values, 'keepUnchanged', 'all other important image details')} unchanged.`;
    case 'API integration note':
      return `${spec.apiNote || 'This operation requires backend/API integration.'}\nUse ${spec.apiEnv || 'VITE_BACKEND_API_URL'} on the frontend only as a backend URL. Keep secret provider keys on the server.`;
    case 'Enhancement checklist':
      return ['Check edges after upscaling.', 'Compare before/after at 100% zoom.', 'Avoid oversharpening skin, text, and logos.', 'Use a dedicated upscale API for real pixel enhancement.'].join('\n');
    case 'Checklist':
      return ['Plain background', 'Even face lighting', 'No heavy shadows', 'Neutral or allowed expression', 'Official crop and size verified', 'No forbidden edits for official documents'].join('\n');
    case 'Crop/size note':
      return `Requested size: ${valueOf(values, 'sizeRequirement', 'enter official size manually')}. Always verify official passport/visa photo requirements before use.`;
    case 'Ad creative prompt':
      return `Ad creative for ${subject}, pet-friendly lifestyle composition, product visible, benefit-first framing, clean brand-safe background, ${valueOf(values, 'mood', 'premium')} mood.`;
    default:
      return `${label} for ${subject}: use ${style} style, ${background}, clear composition, and avoid ${negativePrompt}.`;
  }
}

export function buildPromptResult(spec: ImageGenerationToolSpec, values: ImageToolValues): GeneratedPromptResult {
  const settings = spec.promptSettings;
  if (!settings) {
    return {
      primaryLabel: 'Prompt',
      prompt: '',
      shortPrompt: '',
      negativePrompt: negativeFor('general', values),
      badges: [],
      notes: [],
      sections: [],
    };
  }
  const subject = subjectFrom(values, settings.subjectFields);
  const details = settings.detailFields.map(field => detailLine(values, field)).filter(Boolean);
  const aspect = aspectNote(values, settings.aspectField);
  const platform = valueOf(values, settings.platformField || 'platform');
  const apiInstruction = spec.requiresApi ? 'This is an instruction prompt only. Real image generation or editing requires a connected backend/API.' : 'This is a prompt-only result for use in an AI image generator.';
  const prompt = [
    `${settings.primaryLabel}: Create a professional AI image of ${subject}.`,
    details.length ? `Details: ${details.join('; ')}.` : '',
    aspect ? `Composition: use ${aspect}.` : '',
    platform ? `Platform/context: ${platform}.` : '',
    `Quality: sharp focus, clean composition, accurate subject details, production-ready visual direction.`,
    apiInstruction,
  ].filter(Boolean).join('\n');
  const negativePrompt = negativeFor(settings.negativeType, values);
  const sections = (settings.secondaryOutputs || []).map(label => ({
    label,
    text: secondaryText(label, subject, values, spec, negativePrompt),
  }));
  const badges = [
    aspect ? aspect.split(',')[0] : '',
    platform,
    valueOf(values, 'style') || valueOf(values, 'renderStyle') || valueOf(values, 'targetStyle'),
    spec.requiresApi ? 'API required for real processing' : 'Prompt-only',
  ].filter(Boolean);
  return {
    primaryLabel: settings.primaryLabel,
    prompt,
    shortPrompt: shortPrompt(subject, values, spec),
    negativePrompt,
    badges,
    notes: [
      spec.requiresApi ? (spec.apiNote || 'Real image generation or editing requires backend/API integration.') : 'This tool creates professional prompts for AI image generators. It does not generate images directly unless image generation API is connected.',
      ...(settings.tips || []),
    ],
    sections,
  };
}

export function buildEnhancedPrompt(values: ImageToolValues): GeneratedPromptResult {
  const subject = valueOf(values, 'simplePrompt', 'your image idea');
  const style = valueOf(values, 'targetStyle', 'professional');
  const platform = valueOf(values, 'platform', 'general');
  const detailLevel = valueOf(values, 'detailLevel', 'high');
  const aspect = valueOf(values, 'aspectRatio', '1:1');
  const negativePrompt = values.addNegativePrompt === 'yes' ? negativeFor('general', values) : '';
  const prompt = [
    `Enhanced prompt: ${subject}.`,
    `Style direction: ${style}, ${detailLevel} detail, professional composition, intentional lighting, clean focal hierarchy, polished color grading.`,
    `Camera/composition: sharp main subject, balanced depth, no clutter, clear background context, ${aspect} aspect ratio.`,
    `Platform adaptation: ${platformNote(platform)}.`,
    'This is a locally enhanced prompt. Real image generation requires backend/API integration.',
  ].join('\n');
  return {
    primaryLabel: 'Enhanced prompt',
    prompt,
    shortPrompt: `${subject}, ${style}, ${detailLevel} detail, ${aspect}`,
    negativePrompt,
    badges: [platform, aspect, detailLevel, 'Prompt-only'].filter(Boolean),
    notes: ['Use this enhanced prompt in your selected image platform.', 'Tune the style words if the model over-stylizes the output.'],
    sections: [
      { label: 'Platform tips', text: platformNote(platform) },
      { label: 'Short prompt', text: `${subject}, ${style}, ${aspect}` },
    ],
  };
}

export function buildNegativePrompt(values: ImageToolValues): GeneratedPromptResult {
  const type = valueOf(values, 'imageType', 'general');
  const negativePrompt = negativeFor(type, values);
  const short = negativePrompt.split(',').slice(0, 8).join(', ');
  return {
    primaryLabel: 'Negative prompt',
    prompt: negativePrompt,
    shortPrompt: short,
    negativePrompt,
    badges: [type, 'Prompt-only'],
    notes: ['Negative prompts reduce common visual problems but output still depends on the image model.', 'Stable Diffusion-style models often respond strongly to concise negative prompts.'],
    sections: [
      { label: 'Short negative prompt', text: short },
      { label: 'Model-specific tips', text: 'Stable Diffusion: paste this into the negative prompt field. Midjourney: convert key terms into --no parameters where suitable. DALL-E/Ideogram: describe what to avoid in plain language.' },
    ],
  };
}

export function getAspectRatioRecommendation(useCase: string): AspectRatioResult {
  return aspectRecommendations[useCase] || { useCase, ratio: '1:1', size: '1080x1080', notes: 'Square is a safe default for general social, product, and prompt-library use.' };
}

export function buildAspectGuide(values: ImageToolValues): GeneratedPromptResult {
  const result = getAspectRatioRecommendation(valueOf(values, 'useCase', 'Instagram post'));
  const text = `Recommended aspect ratio: ${result.ratio}\nSuggested pixel size: ${result.size}\nUse case notes: ${result.notes}`;
  return {
    primaryLabel: 'Aspect ratio recommendation',
    prompt: text,
    shortPrompt: `${result.useCase}: ${result.ratio}, ${result.size}`,
    negativePrompt: '',
    badges: [result.ratio, result.size],
    notes: ['Use the size as a practical export target. Some platforms crop previews differently across devices.'],
    sections: [{ label: 'Copy size', text: result.size }],
  };
}

function parseRatio(ratio: string) {
  const [w, h] = ratio.split(':').map(Number);
  if (!w || !h) return { w: 1, h: 1 };
  return { w, h };
}

function positiveNumber(value?: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function calculateImageSize(values: ImageToolValues): SizeCalculationResult {
  const ratio = valueOf(values, 'targetAspectRatio', '1:1');
  const { w, h } = parseRatio(ratio);
  const mode = valueOf(values, 'resizeMode', 'fit');
  const currentWidth = positiveNumber(values.currentWidth);
  const currentHeight = positiveNumber(values.currentHeight);
  const targetWidth = positiveNumber(values.targetWidth);
  const targetHeight = positiveNumber(values.targetHeight);

  let width = targetWidth;
  let height = targetHeight;

  if (width && !height) height = Math.round(width * h / w);
  if (height && !width) width = Math.round(height * w / h);
  if (!width && !height && currentWidth && currentHeight) {
    if (mode === 'fit') {
      width = currentWidth;
      height = Math.round(width * h / w);
      if (height > currentHeight) {
        height = currentHeight;
        width = Math.round(height * w / h);
      }
    } else {
      width = currentWidth;
      height = Math.round(width * h / w);
    }
  }
  if (!width) width = 1080;
  if (!height) height = Math.round(width * h / w);

  const cropNote = mode === 'crop'
    ? 'Crop mode fills the target ratio and may remove edges. Keep important subject details near the center.'
    : mode === 'fill'
      ? 'Fill mode may stretch if used literally. Prefer generating a new prompt at this ratio or using fit/crop.'
      : 'Fit mode keeps the whole image visible and may add empty space if source and target ratios differ.';

  return {
    width,
    height,
    aspectRatio: ratio,
    resizeMode: mode,
    notes: [
      cropNote,
      currentWidth && currentHeight ? `Current size: ${currentWidth}x${currentHeight}.` : 'Enter current width and height for source-specific guidance.',
      `Calculated output: ${width}x${height}.`,
    ],
  };
}

export function buildSizeResult(values: ImageToolValues): GeneratedPromptResult {
  const result = calculateImageSize(values);
  const prompt = `New width: ${result.width}\nNew height: ${result.height}\nAspect ratio: ${result.aspectRatio}\nResize mode: ${result.resizeMode}\nResize notes:\n${result.notes.map(note => `- ${note}`).join('\n')}`;
  return {
    primaryLabel: 'Image size result',
    prompt,
    shortPrompt: `${result.width}x${result.height} (${result.aspectRatio})`,
    negativePrompt: '',
    badges: [result.aspectRatio, `${result.width}x${result.height}`, result.resizeMode],
    notes: result.notes,
    sections: [{ label: 'Copy result', text: `${result.width}x${result.height}` }],
  };
}

export function buildBulkRows(values: ImageToolValues): BulkPromptRow[] {
  const items = splitLines(values.bulkItems);
  const type = valueOf(values, 'promptType', 'product photo');
  const style = valueOf(values, 'style', 'professional');
  const background = valueOf(values, 'background', 'clean background');
  const aspect = valueOf(values, 'aspectRatio', '1:1');
  return items.map(item => {
    const negativeType = type.includes('product') ? 'product' : type.includes('logo') ? 'logo' : 'general';
    return {
      item,
      prompt: `Create a ${style} ${type} image prompt for ${item}, ${background}, clear focal subject, polished lighting, production-ready composition, ${aspect} aspect ratio. This generates a prompt only; real image generation requires backend/API integration.`,
      negativePrompt: negativeFor(negativeType, values),
    };
  });
}

export function bulkRowsToCsv(rows: BulkPromptRow[]) {
  const table = [['Item', 'Prompt', 'Negative Prompt'], ...rows.map(row => [row.item, row.prompt, row.negativePrompt])];
  return table.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');
}

export function bulkRowsToText(rows: BulkPromptRow[]) {
  return rows.map((row, index) => `${index + 1}. ${row.item}\nPrompt: ${row.prompt}\nNegative prompt: ${row.negativePrompt}`).join('\n\n');
}

export function searchPromptLibrary(query: string, category: string) {
  const q = query.trim().toLowerCase();
  return promptLibraryData.filter(item => {
    const categoryOk = !category || category === 'all' || item.category === category;
    const queryOk = !q || [item.title, item.category, item.prompt, item.negative].some(value => value.toLowerCase().includes(q));
    return categoryOk && queryOk;
  });
}

export function validateImageTool(spec: ImageGenerationToolSpec, values: ImageToolValues) {
  const errors: string[] = [];
  spec.requiredFields.forEach(field => {
    if (!clean(values[field])) {
      const label = labelFor(field);
      if (field.toLowerCase().includes('product')) errors.push('Please enter a product name.');
      else if (field.toLowerCase().includes('subject')) errors.push('Please enter a subject.');
      else if (field.toLowerCase().includes('style')) errors.push('Please select an image style.');
      else errors.push(`Please enter ${label}.`);
    }
  });
  if (spec.mode === 'size') {
    ['currentWidth', 'currentHeight', 'targetWidth', 'targetHeight'].forEach(field => {
      if (values[field] && positiveNumber(values[field]) <= 0) errors.push('Width and height must be greater than 0.');
    });
  }
  if (spec.mode === 'bulk' && splitLines(values.bulkItems).length === 0) errors.push('Please enter at least one bulk item.');
  return Array.from(new Set(errors));
}

export function buildResultForSpec(spec: ImageGenerationToolSpec, values: ImageToolValues): GeneratedPromptResult {
  if (spec.mode === 'enhancer') return buildEnhancedPrompt(values);
  if (spec.mode === 'negative') return buildNegativePrompt(values);
  if (spec.mode === 'aspect') return buildAspectGuide(values);
  if (spec.mode === 'size') return buildSizeResult(values);
  return buildPromptResult(spec, values);
}
