import {
  bitrateRecommendationData,
  brollIdeasData,
  cameraMovementsData,
  transitionTemplatesData,
  videoAspectRatioData,
  videoGenerationToolSpecs,
  videoNegativePromptTemplatesData,
  videoProductionChecklistData,
  videoSeoChecklistData,
  type VideoToolSpec,
} from '../data/videoGenerationData';

export type VideoToolValues = Record<string, string>;

export interface VideoTableResult {
  headers: string[];
  rows: string[][];
}

export interface GeneratedVideoResult {
  title: string;
  primaryLabel: string;
  primaryText: string;
  negativePrompt: string;
  badges: string[];
  notes: string[];
  sections: Array<{ label: string; text: string }>;
  table?: VideoTableResult;
  list?: string[];
  srt?: string;
}

export const videoApiConfig = {
  generation: ((import.meta as any).env?.VITE_VIDEO_GENERATION_API_URL as string | undefined) || '',
  imageToVideo: ((import.meta as any).env?.VITE_IMAGE_TO_VIDEO_API_URL as string | undefined) || '',
  edit: ((import.meta as any).env?.VITE_VIDEO_EDIT_API_URL as string | undefined) || '',
  caption: ((import.meta as any).env?.VITE_VIDEO_CAPTION_API_URL as string | undefined) || '',
  render: ((import.meta as any).env?.VITE_VIDEO_RENDER_API_URL as string | undefined) || '',
  backgroundRemove: ((import.meta as any).env?.VITE_VIDEO_BACKGROUND_REMOVE_API_URL as string | undefined) || '',
  lipsync: ((import.meta as any).env?.VITE_LIPSYNC_API_URL as string | undefined) || '',
  voiceover: ((import.meta as any).env?.VITE_VOICEOVER_API_URL as string | undefined) || '',
  backend: ((import.meta as any).env?.VITE_BACKEND_API_URL as string | undefined) || '',
};

const fieldLabels: Record<string, string> = {
  mainSubject: 'main subject',
  productName: 'product name',
  productService: 'product or service',
  simpleIdea: 'video idea',
  videoIdea: 'video idea',
  imageDescription: 'image description',
  rawVideoDescription: 'raw video description',
  fromScene: 'from scene',
  topic: 'video topic',
  duration: 'duration',
  bitrateMbps: 'bitrate',
};

export function clean(value?: string, fallback = '') {
  return (value || '').trim() || fallback;
}

export function splitLines(value?: string) {
  return (value || '')
    .split(/\r?\n|,/)
    .map(item => item.trim())
    .filter(Boolean);
}

export function slugifyVideoText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'video-tool';
}

export function getVideoGenerationSpec(id: string | null | undefined) {
  return videoGenerationToolSpecs.find(spec => spec.id === id);
}

export function getVideoApiStatus(spec: VideoToolSpec) {
  if (!spec.requiresApi) return 'This tool generates prompts, scripts, plans, or calculations locally.';
  const envName = spec.apiEnv || 'VITE_BACKEND_API_URL';
  const value = ((import.meta as any).env?.[envName] as string | undefined) || '';
  if (value.trim()) return `API endpoint configured: ${envName}. Secret provider keys must still stay on the backend.`;
  return `API endpoint missing: ${envName}. Real video generation or processing requires backend/API integration.`;
}

function labelFor(key: string) {
  return fieldLabels[key] || key.replace(/([A-Z])/g, ' $1').replace(/[-_]+/g, ' ').toLowerCase();
}

function valueOf(values: VideoToolValues, key: string, fallback = '') {
  return clean(values[key], fallback);
}

function numberOf(values: VideoToolValues, key: string, fallback = 0) {
  const value = Number(values[key]);
  return Number.isFinite(value) ? value : fallback;
}

function clampInt(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function titleCase(value: string) {
  return value.replace(/\w\S*/g, word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
}

function subjectFrom(values: VideoToolValues, fields: string[]) {
  const subject = fields.map(field => valueOf(values, field)).filter(Boolean).join(', ');
  return subject || 'the described video idea';
}

function durationSeconds(value: string, unit = 'seconds') {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  if (unit === 'hours') return amount * 3600;
  if (unit === 'minutes') return amount * 60;
  return amount;
}

function negativeFor(type: string | undefined, values: VideoToolValues) {
  const base = videoNegativePromptTemplatesData[type || 'general'] || videoNegativePromptTemplatesData.general;
  const extra = values.avoidText === 'yes' || values.includeHashtags === 'no' ? videoNegativePromptTemplatesData.text : [];
  return Array.from(new Set([...base, ...extra])).join(', ');
}

function hashtagsFor(topic: string, platform = 'Reels', count = 10) {
  const words = topic
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2)
    .slice(0, 6);
  const base = [
    ...words.map(word => `#${word}`),
    '#video',
    platform.toLowerCase().includes('youtube') ? '#youtube' : `#${platform.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    '#creator',
    '#content',
    '#viral',
    '#shorts',
    '#reels',
    '#storytelling',
    '#tips',
    '#marketing',
    '#growth',
  ];
  return Array.from(new Set(base)).slice(0, count);
}

function ctaLine(cta: string, topic: string) {
  if (!cta || cta === 'no CTA') return 'No CTA requested; end with a clean value-focused closing line.';
  const map: Record<string, string> = {
    subscribe: 'Subscribe for more practical video ideas.',
    comment: `Comment your biggest question about ${topic}.`,
    follow: 'Follow for more quick creator tips.',
    save: 'Save this for your next video plan.',
    share: 'Share this with someone planning better videos.',
    'visit website': 'Visit the website to learn more.',
    'buy now': 'Buy now while the offer is live.',
  };
  return map[cta] || cta;
}

function platformNote(platform: string) {
  if (!platform) return 'Use platform-specific safe areas, duration limits, and caption rules before publishing.';
  if (/shorts|reels|tiktok/i.test(platform)) return `${platform}: keep the hook in the first 1-2 seconds, use 9:16 framing, and keep captions centered.`;
  if (/youtube/i.test(platform)) return `${platform}: use a strong title, thumbnail concept, chapters when useful, and retention-focused pacing.`;
  if (/linkedin/i.test(platform)) return `${platform}: keep visuals professional, subtitle-friendly, and clear without relying on sound.`;
  return `${platform}: review crop, safe area, caption, and ad policy requirements before publishing.`;
}

function promptSubject(values: VideoToolValues, spec: VideoToolSpec) {
  if (spec.id === 'video-transition-prompt-generator') return `${valueOf(values, 'fromScene', 'first scene')} transitioning to ${valueOf(values, 'toScene', 'second scene')}`;
  return subjectFrom(values, [
    'mainSubject',
    'simpleIdea',
    'imageDescription',
    'productName',
    'subject',
    'rawVideoDescription',
    'productService',
    'topic',
  ]);
}

function buildPromptResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const subject = promptSubject(values, spec);
  const style = valueOf(values, 'style') || valueOf(values, 'videoStyle') || valueOf(values, 'renderStyle') || valueOf(values, 'cinematicStyle') || valueOf(values, 'videoType') || 'professional';
  const camera = valueOf(values, 'cameraMovement') || valueOf(values, 'cameraAngle') || 'smooth controlled camera movement';
  const duration = valueOf(values, 'duration', '10 seconds');
  const aspectRatio = valueOf(values, 'aspectRatio') || '16:9';
  const lighting = valueOf(values, 'lighting', 'cinematic lighting');
  const mood = valueOf(values, 'mood', 'premium');
  const action = valueOf(values, 'actionMotion') || valueOf(values, 'motion') || valueOf(values, 'subjectMotion') || valueOf(values, 'animationType') || valueOf(values, 'animationDirection') || valueOf(values, 'transitionType') || 'clear subject motion';
  const background = valueOf(values, 'scene') || valueOf(values, 'background') || valueOf(values, 'backgroundStyle') || valueOf(values, 'location') || 'clean cinematic background';
  const negativePrompt = negativeFor(spec.negativeType, values);
  const avoidText = values.avoidText === 'yes' ? 'Avoid generated text, labels, watermarks, and unreadable typography; add final text manually in editing.' : 'Text can be planned, but final typography should be reviewed manually.';
  const details = [
    `Create a ${duration} ${style} video of ${subject}.`,
    `Scene/background: ${background}.`,
    `Action/motion: ${action}.`,
    `Camera movement: ${camera}.`,
    `Lighting: ${lighting}.`,
    `Mood: ${mood}.`,
    `Aspect ratio: ${aspectRatio}.`,
    avoidText,
    valueOf(values, 'components') ? `Product components: ${splitLines(values.components).join(', ')}.` : '',
    valueOf(values, 'internalDetails') ? `Internal details to show: ${valueOf(values, 'internalDetails')}.` : '',
    valueOf(values, 'preserveDetails') ? `Preserve: ${splitLines(values.preserveDetails).join(', ')}.` : '',
  ].filter(Boolean);

  const sections = [
    { label: 'Short video prompt', text: `${subject}, ${style}, ${action}, ${camera}, ${lighting}, ${duration}, ${aspectRatio}` },
    { label: 'Camera movement prompt', text: `Use ${camera} with stable motion, consistent subject scale, and smooth easing. Keep continuity between frames and avoid jitter.` },
    { label: 'Model/platform notes', text: `Works as a general prompt for Runway, Pika, Kling, Luma, Sora-style models, Haiper, Leonardo Motion, Stable Video, and similar AI video tools. ${platformNote(valueOf(values, 'platform'))}` },
    { label: 'Video quality tips', text: 'Specify subject, motion, camera movement, duration, and aspect ratio. Keep one main action per clip. Add captions, logos, legal disclaimers, and exact product claims manually after generation.' },
  ];

  if (spec.id === 'video-transition-prompt-generator') {
    const transition = valueOf(values, 'transitionType', 'smooth zoom');
    sections.unshift({
      label: 'Transition instruction',
      text: `${transitionTemplatesData[transition as keyof typeof transitionTemplatesData] || 'Use a clean motion-matched transition.'} Cut from "${valueOf(values, 'fromScene')}" to "${valueOf(values, 'toScene', 'next scene')}" with a 6-12 frame blend and matching motion direction.`,
    });
  }

  if (spec.id === 'video-editing-prompt-generator') {
    sections.unshift({
      label: 'Timeline notes',
      text: `Target: ${valueOf(values, 'durationTarget', '30 seconds')}. Pace: ${valueOf(values, 'pace', 'fast')}. Remove weak pauses, keep the first strong hook, add captions, use licensed/original music only, and export for ${valueOf(values, 'platform', 'the selected platform')}.`,
    });
  }

  return {
    title: spec.name,
    primaryLabel: 'Detailed video prompt',
    primaryText: details.join('\n'),
    negativePrompt,
    badges: [style, duration, aspectRatio, camera, valueOf(values, 'platform')].filter(Boolean),
    notes: ['Real video generation requires backend/API integration.', 'Do not use prompts to impersonate real people without consent.', 'Use licensed or original music and media assets.'],
    sections,
  };
}

function scriptTopic(values: VideoToolValues) {
  return subjectFrom(values, [
    'topic',
    'productService',
    'productName',
    'businessName',
    'destination',
    'location',
    'courseTopic',
    'podcastTopic',
    'brideName',
  ]);
}

function buildScriptResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const topic = scriptTopic(values);
  const platform = valueOf(values, 'platform') || (spec.name.includes('Reels') ? 'Reels' : spec.name.includes('TikTok') ? 'TikTok' : spec.name.includes('Shorts') ? 'YouTube Shorts' : 'YouTube');
  const length = valueOf(values, 'length') || valueOf(values, 'duration') || valueOf(values, 'clipLength') || valueOf(values, 'lessonDuration') || '30 seconds';
  const tone = valueOf(values, 'tone') || valueOf(values, 'voiceoverTone') || valueOf(values, 'captionTone') || 'clear';
  const cta = valueOf(values, 'cta', 'no CTA');
  const benefit = valueOf(values, 'benefit') || valueOf(values, 'product benefit') || valueOf(values, 'learningOutcome') || 'clear value for the viewer';
  const hook = `Stop scrolling if you care about ${topic}. Here is the fastest useful way to understand it.`;
  const visualItems = splitLines(values.keyFeatures || values.features || values.keyPlaces || values.events || values.keyPoints);
  const scenes = [
    `0-3s: Hook with a close-up, bold movement, or clear question about ${topic}.`,
    `3-10s: Show the problem, context, or promise in a ${tone} tone.`,
    `10-25s: Deliver the core points${visualItems.length ? `: ${visualItems.slice(0, 4).join(', ')}` : ''}.`,
    `Final seconds: Reinforce the benefit and close with: ${ctaLine(cta, topic)}`,
  ];

  if (spec.id === 'youtube-video-script-generator') {
    scenes.splice(2, 1,
      `Main section 1: Explain the context and why ${topic} matters to ${valueOf(values, 'audience', 'the audience')}.`,
      `Main section 2: Walk through examples, comparisons, or steps using ${valueOf(values, 'structure', 'explainer')} structure.`,
      'Main section 3: Add practical takeaways, B-roll, and a concise recap before the CTA.',
    );
  }

  if (spec.id === 'wedding-video-invitation-script-generator') {
    const names = `${valueOf(values, 'brideName', 'Bride')} & ${valueOf(values, 'groomName', 'Groom')}`;
    scenes.splice(0, scenes.length,
      `Opening: Elegant title reveal for ${names}.`,
      `Scene 2: Show ${valueOf(values, 'venue', 'the venue')} with ${valueOf(values, 'style', 'royal')} wedding visuals.`,
      `Scene 3: Event cards for ${splitLines(values.events).join(', ') || 'wedding events'}.`,
      `Closing: ${names} invite you to celebrate on ${valueOf(values, 'weddingDate', 'the wedding date')}. RSVP warmly.`,
    );
  }

  const primaryText = [
    `Hook:\n${hook}`,
    `Voiceover script:\n${scenes.join('\n')}`,
    `On-screen text:\n${scenes.map((scene, index) => `${index + 1}. ${scene.replace(/^\d+-?\d*s?:\s*/, '').slice(0, 86)}`).join('\n')}`,
    `CTA:\n${ctaLine(cta, topic)}`,
    `Hashtags:\n${hashtagsFor(topic, platform, 8).join(' ')}`,
  ].join('\n\n');

  return {
    title: spec.name,
    primaryLabel: 'Video script',
    primaryText,
    negativePrompt: '',
    badges: [platform, length, tone, valueOf(values, 'style')].filter(Boolean),
    notes: ['Script is generated locally from structured templates.', 'Adjust claims, legal copy, and platform policy details before publishing.'],
    sections: [
      { label: 'Scene-by-scene visual plan', text: scenes.join('\n') },
      { label: 'B-roll ideas', text: defaultBroll(topic).slice(0, 6).join('\n') },
      { label: 'Caption or description draft', text: `${titleCase(topic)}\n${benefit}. ${ctaLine(cta, topic)}\n\n${hashtagsFor(topic, platform, 8).join(' ')}` },
      { label: 'Production note', text: spec.requiresApi ? 'Audio processing, auto captions, or clip extraction requires backend/API integration.' : 'This script works locally and does not render a video.' },
    ],
  };
}

function defaultBroll(topic: string, niche = 'business') {
  const source = brollIdeasData[niche] || brollIdeasData.business;
  return source.map(item => `${item} for ${topic}`);
}

function buildHooksResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const topic = valueOf(values, 'topic', 'your video');
  const audience = valueOf(values, 'audience', 'your audience');
  const platform = valueOf(values, 'platform', 'Shorts');
  const hookType = valueOf(values, 'hookType', 'curiosity');
  const count = clampInt(numberOf(values, 'count', 20), 1, 50);
  const starters = [
    `Most ${audience} miss this about ${topic}`,
    `I wish I knew this before trying ${topic}`,
    `Here is the ${hookType} reason ${topic} works`,
    `Stop making this ${topic} mistake`,
    `This changed how I think about ${topic}`,
    `If you only have 30 seconds, watch this ${topic} tip`,
    `The fastest way to improve ${topic}`,
    `Nobody explains ${topic} like this`,
  ];
  const rows = Array.from({ length: count }, (_, index) => {
    const base = starters[index % starters.length];
    return [
      String(index + 1),
      base,
      `${base} because it gives ${audience} a clearer result without wasting time.`,
      `${base}!`,
    ];
  });
  const table = { headers: ['#', 'Short hook', 'Long hook', 'On-screen text hook'], rows };
  return {
    title: spec.name,
    primaryLabel: 'Hook ideas',
    primaryText: tableToText(table),
    negativePrompt: '',
    badges: [platform, hookType, `${count} hooks`],
    notes: ['Hooks are template-generated locally.', 'Test multiple hooks because retention depends on audience and creative execution.'],
    sections: [{ label: 'Usage tip', text: 'Pair the hook with a visible first-frame change, large readable captions, and a payoff within the first 5 seconds.' }],
    table,
  };
}

function splitDurationByScenes(duration: string, count: number) {
  const total = Number((duration.match(/\d+/) || ['30'])[0]);
  return `${Math.max(2, Math.round(total / Math.max(count, 1)))}s`;
}

function buildStoryboardResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const idea = valueOf(values, 'videoIdea', 'video idea');
  const count = clampInt(numberOf(values, 'sceneCount', 6), 1, 20);
  const perScene = splitDurationByScenes(valueOf(values, 'duration', '30 seconds'), count);
  const stages = ['Opening hook', 'Problem/context', 'Main visual proof', 'Detail or benefit', 'Result/payoff', 'CTA/closing'];
  const rows = Array.from({ length: count }, (_, index) => [
    String(index + 1),
    `${stages[index % stages.length]} for ${idea}`,
    ['wide shot', 'close-up', 'tracking shot', 'top angle', 'detail shot', 'push-in'][index % 6],
    index === 0 ? `Introduce ${idea} with a strong promise.` : `Explain the next useful beat of ${idea}.`,
    index === count - 1 ? valueOf(values, 'cta', 'Clear CTA') : `${stages[index % stages.length]}`,
    perScene,
    `${valueOf(values, 'style', 'Clean')} pacing, keep visuals simple and readable.`,
  ]);
  const table = { headers: ['Scene', 'Visual description', 'Camera angle', 'Voiceover/dialogue', 'On-screen text', 'Duration', 'Notes'], rows };
  return {
    title: spec.name,
    primaryLabel: 'Storyboard',
    primaryText: tableToText(table),
    negativePrompt: '',
    badges: [valueOf(values, 'videoType', 'video'), `${count} scenes`, valueOf(values, 'duration', '30 seconds')],
    notes: ['Storyboard rows are editable in the preview.', 'Download CSV for production planning.'],
    sections: [{ label: 'Storyboard tip', text: 'Keep one main idea per scene and avoid overcrowding the frame with text.' }],
    table,
  };
}

function buildShotListResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const subject = valueOf(values, 'subject', 'subject');
  const shots = splitLines(values.requiredShots).length ? splitLines(values.requiredShots) : ['intro', 'close-up', 'wide shot', 'detail shot', 'action shot', 'B-roll', 'outro'];
  const lenses = ['24mm wide', '35mm natural', '50mm detail', '85mm portrait/detail', 'macro lens', 'phone wide lens'];
  const rows = shots.map((shot, index) => [
    titleCase(shot),
    shot.includes('wide') ? 'wide establishing angle' : shot.includes('close') ? 'close-up' : shot.includes('detail') ? 'macro/detail angle' : 'medium angle',
    cameraMovementsData[index % cameraMovementsData.length],
    lenses[index % lenses.length],
    `${valueOf(values, 'style', 'cinematic')} shot of ${subject} at ${valueOf(values, 'location', 'the location')}.`,
  ]);
  const table = { headers: ['Shot', 'Camera angle', 'Movement', 'Lens suggestion', 'Notes'], rows };
  return {
    title: spec.name,
    primaryLabel: 'Shot list',
    primaryText: tableToText(table),
    negativePrompt: '',
    badges: [valueOf(values, 'videoType', 'video'), valueOf(values, 'style', 'style'), `${rows.length} shots`],
    notes: ['Shot list is generated locally.', 'CSV export is ready for production sheets.'],
    sections: [{ label: 'Production tip', text: 'Capture 2-3 seconds before and after each planned action so editing has handles.' }],
    table,
  };
}

function buildIdeasResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const topic = valueOf(values, 'topic', 'your video');
  const count = clampInt(numberOf(values, 'count') || numberOf(values, 'sceneCount', 8), 1, 40);
  const niche = valueOf(values, 'niche', 'business');
  const base = brollIdeasData[niche] || defaultBroll(topic, niche);
  const rows = Array.from({ length: count }, (_, index) => {
    const idea = base[index % base.length];
    return [
      String(index + 1),
      spec.id === 'b-roll-idea-generator' ? `${titleCase(idea)} related to ${topic}` : `Scene ${index + 1}: ${topic} in ${valueOf(values, 'location', 'a relevant setting')}`,
      ['close-up', 'wide shot', 'detail shot', 'action shot'][index % 4],
      cameraMovementsData[index % cameraMovementsData.length],
      spec.id === 'b-roll-idea-generator' ? 'Use as cutaway, transition cover, or visual proof.' : `Add on-screen text and a short voiceover beat for ${valueOf(values, 'platform', 'the platform')}.`,
    ];
  });
  const table = { headers: ['#', 'Idea', 'Shot type', 'Camera movement', 'Usage note'], rows };
  return {
    title: spec.name,
    primaryLabel: spec.id === 'b-roll-idea-generator' ? 'B-roll ideas' : 'Scene ideas',
    primaryText: tableToText(table),
    negativePrompt: '',
    badges: [valueOf(values, 'platform') || niche, `${count} ideas`].filter(Boolean),
    notes: ['Ideas are generated locally from video planning templates.'],
    sections: [{ label: 'Usage tip', text: 'Record extra cutaways in the same lighting so the edit feels cohesive.' }],
    table,
  };
}

const srtTimePattern = /^\d{2}:\d{2}:\d{2}[,.]\d{3}$/;

function formatSrtTime(seconds: number) {
  const ms = Math.round((seconds % 1) * 1000);
  const total = Math.floor(seconds);
  const hh = Math.floor(total / 3600);
  const mm = Math.floor((total % 3600) / 60);
  const ss = total % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function buildSrt(values: VideoToolValues) {
  const rows = (values.subtitleRows || '').split(/\r?\n/).map(row => row.trim()).filter(Boolean);
  if (rows.length) {
    return rows.map((row, index) => {
      const parts = row.split('|').map(part => part.trim());
      if (parts.length < 3 || !srtTimePattern.test(parts[0]) || !srtTimePattern.test(parts[1])) {
        throw new Error('Please enter valid SRT timestamps.');
      }
      return `${index + 1}\n${parts[0].replace('.', ',')} --> ${parts[1].replace('.', ',')}\n${parts.slice(2).join(' | ')}\n`;
    }).join('\n');
  }
  const lines = (values.plainScript || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const seconds = Math.max(1, numberOf(values, 'secondsPerLine', 3));
  return lines.map((line, index) => `${index + 1}\n${formatSrtTime(index * seconds)} --> ${formatSrtTime((index + 1) * seconds)}\n${line}\n`).join('\n');
}

function buildSrtResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  let srt = '';
  try {
    srt = buildSrt(values);
  } catch (error) {
    srt = error instanceof Error ? error.message : 'Please enter valid SRT timestamps.';
  }
  return {
    title: spec.name,
    primaryLabel: 'SRT preview',
    primaryText: srt,
    srt,
    negativePrompt: '',
    badges: ['Manual SRT', 'No auto transcription'],
    notes: ['Auto transcription requires speech-to-text API integration.', 'This tool formats manual timestamps or pasted script lines only.'],
    sections: [{ label: 'SRT note', text: 'Use HH:MM:SS,mmm timestamps. Downloaded .srt files can be imported into common video editors and platforms.' }],
  };
}

function buildTitlesResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const topic = valueOf(values, 'topic', 'your video');
  const keyword = valueOf(values, 'keyword') || topic;
  const style = valueOf(values, 'style', 'SEO');
  const count = clampInt(numberOf(values, 'count', 12), 1, 50);
  const templates = [
    `How to ${topic} Without Wasting Time`,
    `${titleCase(topic)}: ${style} Guide for Beginners`,
    `I Tried ${topic} So You Do Not Have To`,
    `${count > 10 ? '10' : '5'} ${titleCase(keyword)} Tips That Actually Work`,
    `The Simple ${titleCase(topic)} Workflow I Use`,
    `Before You Start ${topic}, Watch This`,
  ];
  const rows = Array.from({ length: count }, (_, index) => [String(index + 1), templates[index % templates.length], `${keyword} | ${templates[index % templates.length]}`, templates[(index + 2) % templates.length]]);
  const table = { headers: ['#', 'Title idea', 'SEO title', 'Viral variation'], rows };
  return {
    title: spec.name,
    primaryLabel: 'Video title ideas',
    primaryText: tableToText(table),
    negativePrompt: '',
    badges: [valueOf(values, 'platform', 'YouTube'), style, `${count} titles`],
    notes: ['Title ideas are generated locally.', 'Live search volume or trend data requires an external API.'],
    sections: [{ label: 'Title tip', text: 'Use one clear keyword, one curiosity element, and avoid misleading claims.' }],
    table,
  };
}

function buildDescriptionResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const topic = valueOf(values, 'topic', 'your video');
  const platform = valueOf(values, 'platform', 'YouTube');
  const cta = valueOf(values, 'cta', 'no CTA');
  const tags = values.includeHashtags === 'no' ? [] : hashtagsFor(topic, platform, 12);
  const keyPoints = splitLines(values.keyPoints);
  const shortCaption = `${titleCase(topic)} made simple. ${ctaLine(cta, topic)}`;
  const longCaption = [
    `In this video, we break down ${topic} with clear visuals, practical takeaways, and an easy next step.`,
    keyPoints.length ? `Key points: ${keyPoints.join(', ')}.` : '',
    ctaLine(cta, topic),
  ].filter(Boolean).join('\n');
  const description = spec.id === 'video-description-generator'
    ? `${longCaption}\n\nTimestamps:\n00:00 Intro\n00:30 Main idea\n01:30 Examples\n02:30 Recap\n\nLinks:\n${valueOf(values, 'links', 'Add links here')}\n\n${valueOf(values, 'hashtags') || tags.join(' ')}`
    : `${shortCaption}\n\n${longCaption}\n\n${tags.join(' ')}`;
  return {
    title: spec.name,
    primaryLabel: spec.id === 'video-caption-generator' ? 'Video captions' : 'Video description',
    primaryText: description,
    negativePrompt: '',
    badges: [platform, valueOf(values, 'tone', 'friendly')].filter(Boolean),
    notes: ['Caption and description copy is generated locally.', 'Review platform rules and claims before publishing.'],
    sections: [
      { label: 'Short caption', text: shortCaption },
      { label: 'Long caption', text: longCaption },
      { label: 'CTA line', text: ctaLine(cta, topic) },
      { label: 'Hashtags', text: tags.join(' ') || valueOf(values, 'hashtags', 'No hashtags requested.') },
    ],
  };
}

function buildHashtagResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const topic = valueOf(values, 'topic', 'video');
  const platform = valueOf(values, 'platform', 'TikTok');
  const count = clampInt(numberOf(values, 'count', 20), 1, 50);
  const tags = hashtagsFor(`${topic} ${valueOf(values, 'niche')}`, platform, count);
  return {
    title: spec.name,
    primaryLabel: 'Video hashtags',
    primaryText: `${tags.join(' ')}\n\nComma-separated:\n${tags.join(', ')}\n\nYouTube tag-style keywords:\n${tags.map(tag => tag.slice(1)).join(', ')}`,
    negativePrompt: '',
    badges: [platform, valueOf(values, 'style', 'niche'), `${tags.length} tags`],
    notes: ['Hashtags are generated locally from topic and niche words.', 'Live hashtag volume requires API integration.'],
    sections: [{ label: 'Usage note', text: 'Mix broad, niche, and branded hashtags. Do not claim live popularity without verified platform data.' }],
    list: tags,
  };
}

export function buildChecklistItems(spec: VideoToolSpec, values: VideoToolValues) {
  if (spec.id === 'video-production-checklist') {
    const stage = valueOf(values, 'productionStage', 'all');
    const stages = stage === 'all' ? Object.values(videoProductionChecklistData).flat() : videoProductionChecklistData[stage as keyof typeof videoProductionChecklistData] || [];
    return [...stages, `${valueOf(values, 'teamSize', 'solo')} workflow responsibilities checked`];
  }
  const focus = valueOf(values, 'seoFocus', 'all');
  if (focus === 'all') return videoSeoChecklistData;
  return videoSeoChecklistData.filter(item => item.toLowerCase().includes(focus) || ['Strong hook in first 3 seconds', 'Retention improvement notes', 'CTA included'].includes(item));
}

function buildChecklistResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const list = buildChecklistItems(spec, values);
  const primaryText = list.map(item => `[ ] ${item}`).join('\n');
  return {
    title: spec.name,
    primaryLabel: 'Checklist',
    primaryText,
    negativePrompt: '',
    badges: [valueOf(values, 'platform') || valueOf(values, 'videoType'), `${list.length} items`, 'Saved in browser only'].filter(Boolean),
    notes: ['Checklist progress can be saved in this browser only.', 'No private videos, API keys, or secrets are stored.'],
    sections: [{ label: 'Storage note', text: 'Saved in this browser only. Clear browser storage to remove saved checklist progress.' }],
    list,
  };
}

function buildCalendarResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const niche = valueOf(values, 'niche', 'your niche');
  const platform = valueOf(values, 'platform', 'Reels');
  const days = clampInt(numberOf(values, 'days', 30), 1, 90);
  const frequency = valueOf(values, 'postingFrequency', '3x weekly');
  const contentTypes = splitLines(values.contentTypes).length ? splitLines(values.contentTypes) : ['tutorial', 'trend', 'review', 'product demo', 'story'];
  const posts = frequency === '2x daily' ? days * 2 : frequency === 'daily' ? days : frequency === 'weekly' ? Math.ceil(days / 7) : Math.ceil((days / 7) * 3);
  const rows = Array.from({ length: Math.min(posts, 180) }, (_, index) => {
    const day = Math.floor(index / (frequency === '2x daily' ? 2 : 1)) + 1;
    const type = contentTypes[index % contentTypes.length];
    return [
      `Day ${day}`,
      `${titleCase(type)} video for ${niche}`,
      `Most people miss this ${niche} ${type} tip`,
      platform,
      ctaLine(valueOf(values, 'contentGoal', 'growth') === 'sales' ? 'buy now' : 'save', niche),
      hashtagsFor(`${niche} ${type}`, platform, 4).join(' '),
    ];
  });
  const table = { headers: ['Day', 'Video idea', 'Hook', 'Format', 'CTA', 'Hashtag angle'], rows };
  return {
    title: spec.name,
    primaryLabel: 'Video content calendar',
    primaryText: tableToText(table),
    negativePrompt: '',
    badges: [platform, frequency, `${rows.length} posts`, 'Saved in browser only'],
    notes: ['Calendar drafts can be saved in this browser only.', 'Posting dates should be adjusted around real events and analytics.'],
    sections: [{ label: 'Planning note', text: 'Rotate education, proof, trend, story, and conversion content so the calendar has variety.' }],
    table,
  };
}

function scaleResolutionText(text: string, targetHeight: number) {
  return text.replace(/\d+x\d+/g, match => {
    const [w, h] = match.split('x').map(Number);
    if (!w || !h) return match;
    const width = Math.round((w / h) * targetHeight);
    return `${width}x${targetHeight}`;
  });
}

function buildAspectResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const useCase = valueOf(values, 'useCase', 'YouTube Shorts');
  const quality = valueOf(values, 'quality', '1080p');
  const match = videoAspectRatioData.find(item => item.useCase === useCase) || videoAspectRatioData[1];
  const resolution = quality === '4K' ? match.resolution4k : quality === '2K' ? scaleResolutionText(match.resolution1080, 1440) : quality === '720p' ? scaleResolutionText(match.resolution1080, 720) : match.resolution1080;
  const primaryText = `${useCase}\nRecommended aspect ratio: ${match.ratio}\nRecommended resolution: ${resolution}\nSafe area notes: ${match.notes}\nDuration tips: Keep the video as short as the platform and story allow.\nCopy size: ${resolution}`;
  return {
    title: spec.name,
    primaryLabel: 'Aspect ratio recommendation',
    primaryText,
    negativePrompt: '',
    badges: [match.ratio, resolution, quality],
    notes: ['Use platform safe areas for subtitles and CTAs.'],
    sections: [{ label: 'Use case notes', text: match.notes }],
  };
}

function buildSizeResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const seconds = durationSeconds(values.duration, values.durationUnit || 'seconds');
  const videoMbps = numberOf(values, 'bitrateMbps', 0);
  const audioKbps = Math.max(0, numberOf(values, 'audioKbps', 0));
  const videoSizeMb = videoMbps * seconds / 8;
  const audioSizeMb = (audioKbps / 1000) * seconds / 8;
  const totalMb = videoSizeMb + audioSizeMb;
  const outputUnit = valueOf(values, 'outputUnit', 'MB');
  const total = outputUnit === 'GB' ? totalMb / 1024 : totalMb;
  const primaryText = [
    `Estimated file size: ${total.toFixed(2)} ${outputUnit}`,
    `Video size: ${videoSizeMb.toFixed(2)} MB`,
    `Audio size: ${audioSizeMb.toFixed(2)} MB`,
    `Formula: video MB = bitrate Mbps x duration seconds / 8; audio MB = audio Kbps / 1000 x duration seconds / 8.`,
  ].join('\n');
  return {
    title: spec.name,
    primaryLabel: 'Video size estimate',
    primaryText,
    negativePrompt: '',
    badges: [`${seconds}s`, `${videoMbps} Mbps`, outputUnit],
    notes: ['This is an estimate. Codec, variable bitrate, audio tracks, and metadata can change final size.'],
    sections: [{ label: 'Compression tips', text: 'Lower bitrate gradually, prefer modern codecs, reduce resolution only when needed, and test a short export before compressing the full video.' }],
  };
}

function buildBitrateResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const resolution = valueOf(values, 'resolution', '1080p');
  const frameRate = valueOf(values, 'frameRate', '30');
  const range = bitrateRecommendationData[resolution]?.[frameRate] || [8, 12];
  const seconds = Math.max(1, numberOf(values, 'duration', 60));
  const target = numberOf(values, 'targetSizeMB', 0);
  const targetBitrate = target > 0 ? (target * 8 / seconds) : 0;
  const estimateMin = range[0] * seconds / 8;
  const estimateMax = range[1] * seconds / 8;
  const primaryText = [
    `Recommended bitrate: ${range[0]}-${range[1]} Mbps for ${resolution} at ${frameRate} fps.`,
    `Estimated file size range for ${seconds}s: ${estimateMin.toFixed(2)}-${estimateMax.toFixed(2)} MB before audio.`,
    targetBitrate > 0 ? `Target-size bitrate: ${targetBitrate.toFixed(2)} Mbps for ${target} MB over ${seconds}s.` : 'Enter a target size to calculate exact target bitrate.',
    `Export notes: ${platformNote(valueOf(values, 'videoType', 'YouTube'))}`,
  ].join('\n');
  return {
    title: spec.name,
    primaryLabel: 'Bitrate recommendation',
    primaryText,
    negativePrompt: '',
    badges: [resolution, `${frameRate} fps`, `${range[0]}-${range[1]} Mbps`],
    notes: ['Recommended ranges are local general-purpose guidance.', 'Platform-specific upload recommendations may change.'],
    sections: [{ label: 'Export note', text: 'Use VBR for most social/web exports. Use higher bitrates for archive masters or heavy motion.' }],
  };
}

function buildCompressionResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  const original = numberOf(values, 'originalSizeMB', 0);
  const target = numberOf(values, 'targetSizeMB', 0);
  const ratio = original > 0 && target > 0 ? target / original : 0;
  const priority = valueOf(values, 'qualityPriority', 'balanced');
  const format = valueOf(values, 'format', 'MP4');
  const bitrate = target > 0 ? Math.max(0.5, target * 8 / 60) : 8;
  const primaryText = [
    `Recommended format: ${format === 'GIF' ? 'Use MP4/WebM when possible; GIF is usually large.' : format}.`,
    `Recommended resolution: ${valueOf(values, 'resolution', '1080p')}.`,
    `Bitrate suggestion: around ${bitrate.toFixed(2)} Mbps for a 60-second target; adjust by real duration.`,
    `Quality priority: ${priority}.`,
    ratio ? `Target is ${(ratio * 100).toFixed(1)}% of original size.` : 'Enter original and target size to estimate compression ratio.',
    'Actual compression requires a video processing tool or backend/API integration.',
  ].join('\n');
  return {
    title: spec.name,
    primaryLabel: 'Compression settings guide',
    primaryText,
    negativePrompt: '',
    badges: [valueOf(values, 'platform', 'YouTube'), valueOf(values, 'resolution', '1080p'), format],
    notes: ['This generates settings only. It does not compress files in the browser.', 'Actual compression requires a dedicated video processing service.'],
    sections: [{ label: 'Compression checklist', text: 'Test a 10-second sample, compare text sharpness, check audio sync, verify platform upload, and keep an original master file.' }],
  };
}

export function buildVideoResult(spec: VideoToolSpec, values: VideoToolValues): GeneratedVideoResult {
  switch (spec.mode) {
    case 'prompt': return buildPromptResult(spec, values);
    case 'script': return buildScriptResult(spec, values);
    case 'hooks': return buildHooksResult(spec, values);
    case 'storyboard': return buildStoryboardResult(spec, values);
    case 'shotlist': return buildShotListResult(spec, values);
    case 'ideas': return buildIdeasResult(spec, values);
    case 'srt': return buildSrtResult(spec, values);
    case 'titles': return buildTitlesResult(spec, values);
    case 'description': return buildDescriptionResult(spec, values);
    case 'hashtags': return buildHashtagResult(spec, values);
    case 'checklist': return buildChecklistResult(spec, values);
    case 'calendar': return buildCalendarResult(spec, values);
    case 'aspect': return buildAspectResult(spec, values);
    case 'size': return buildSizeResult(spec, values);
    case 'bitrate': return buildBitrateResult(spec, values);
    case 'compression': return buildCompressionResult(spec, values);
    default: return buildPromptResult(spec, values);
  }
}

export function validateVideoTool(spec: VideoToolSpec, values: VideoToolValues) {
  const errors: string[] = [];
  spec.requiredFields.forEach(field => {
    if (!valueOf(values, field)) {
      if (field === 'productName') errors.push('Please enter a product name.');
      else if (field === 'platform') errors.push('Please select a platform.');
      else if (field === 'topic' || field === 'videoIdea' || field === 'simpleIdea') errors.push('Please enter a video topic.');
      else errors.push(`Please enter ${labelFor(field)}.`);
    }
  });
  if (spec.mode === 'size') {
    if (durationSeconds(values.duration, values.durationUnit || 'seconds') <= 0) errors.push('Duration must be greater than 0.');
    if (numberOf(values, 'bitrateMbps', 0) <= 0) errors.push('Bitrate must be greater than 0.');
    if (numberOf(values, 'audioKbps', 0) < 0) errors.push('Audio bitrate cannot be negative.');
  }
  if (spec.mode === 'bitrate') {
    if (numberOf(values, 'duration', 60) <= 0) errors.push('Duration must be greater than 0.');
    if (numberOf(values, 'targetSizeMB', 0) < 0) errors.push('Target file size cannot be negative.');
  }
  if (spec.mode === 'compression') {
    if (numberOf(values, 'originalSizeMB', 0) < 0 || numberOf(values, 'targetSizeMB', 0) < 0) errors.push('File sizes must be greater than 0.');
  }
  if (spec.mode === 'srt') {
    const hasRows = Boolean(valueOf(values, 'subtitleRows'));
    const hasScript = Boolean(valueOf(values, 'plainScript'));
    if (!hasRows && !hasScript) errors.push('Please enter subtitle lines or paste a plain script.');
    if (hasRows) {
      const invalid = (values.subtitleRows || '').split(/\r?\n/).map(row => row.trim()).filter(Boolean).some(row => {
        const parts = row.split('|').map(part => part.trim());
        return parts.length < 3 || !srtTimePattern.test(parts[0]) || !srtTimePattern.test(parts[1]);
      });
      if (invalid) errors.push('Please enter valid SRT timestamps.');
    }
  }
  ['count', 'sceneCount'].forEach(field => {
    if (values[field] && numberOf(values, field, 0) <= 0) errors.push(`${labelFor(field)} must be greater than 0.`);
  });
  return Array.from(new Set(errors));
}

export function tableToCsv(table: VideoTableResult) {
  const escape = (value: string) => `"${String(value).replace(/"/g, '""')}"`;
  return [table.headers, ...table.rows].map(row => row.map(escape).join(',')).join('\n');
}

export function tableToText(table: VideoTableResult) {
  return [table.headers.join(' | '), ...table.rows.map(row => row.join(' | '))].join('\n');
}

export function resultToText(result: GeneratedVideoResult, table?: VideoTableResult, checked?: string[]) {
  const checklist = checked ? (result.list || checked).map(item => `${checked.includes(item) ? '[x]' : '[ ]'} ${item}`).join('\n') : '';
  const body = table ? tableToText(table) : checked ? checklist : result.srt || result.primaryText;
  const sections = result.sections.map(section => `${section.label}\n${section.text}`).join('\n\n');
  return [result.primaryLabel, body, result.negativePrompt ? `Negative prompt\n${result.negativePrompt}` : '', sections].filter(Boolean).join('\n\n');
}

export function resultToHtml(result: GeneratedVideoResult, table?: VideoTableResult, checked?: string[]) {
  const escape = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char] || char));
  const tableHtml = table ? `<table><thead><tr>${table.headers.map(header => `<th>${escape(header)}</th>`).join('')}</tr></thead><tbody>${table.rows.map(row => `<tr>${row.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
  const listHtml = checked ? `<ul>${(result.list || checked).map(item => `<li>${checked.includes(item) ? '[x]' : '[ ]'} ${escape(item)}</li>`).join('')}</ul>` : '';
  const textHtml = !table && !checked ? `<pre>${escape(result.srt || result.primaryText)}</pre>` : '';
  const sections = result.sections.map(section => `<h2>${escape(section.label)}</h2><pre>${escape(section.text)}</pre>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escape(result.title)}</title><style>body{font-family:Arial,sans-serif;max-width:960px;margin:32px auto;line-height:1.55;color:#111}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:8px;vertical-align:top}pre{white-space:pre-wrap;background:#f6f8fa;padding:12px;border-radius:8px}</style></head><body><h1>${escape(result.title)}</h1><h2>${escape(result.primaryLabel)}</h2>${tableHtml}${listHtml}${textHtml}${sections}</body></html>`;
}
