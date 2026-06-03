import { toAssistantId } from './assistantExpressions';

export type AssistantPoseFamily =
  | 'idle'
  | 'greeting'
  | 'thinking'
  | 'pointing'
  | 'presenting'
  | 'success'
  | 'safety'
  | 'domain'
  | 'mobile'
  | 'action';

export type AssistantBodyLanguageCategory =
  | 'idle'
  | 'greeting'
  | 'thinking'
  | 'pointing'
  | 'presenting'
  | 'success'
  | 'safety'
  | 'domain'
  | 'mobile'
  | 'action';

export interface AssistantBodyLanguage {
  id: string;
  name: string;
  category: string;
  description: string;
  bodyClass: string;
  armClass?: string;
  handClass?: string;
  motionClass: string;
  intensity: 'subtle' | 'medium' | 'high';
  label: string;
  family: AssistantPoseFamily;
  index: number;
}

function getPoseCategory(name: string): AssistantBodyLanguageCategory {
  if (/mobile|touch/i.test(name)) return 'mobile';
  if (/wave|welcome|goodbye|invitation|greeting|hello/i.test(name)) return 'greeting';
  if (/thinking|typing|loading|waiting|reading|search|magnifying|form|input|listening/i.test(name)) return 'thinking';
  if (/point|cursor|cta|tool card|category|result|related|scroll/i.test(name)) return 'pointing';
  if (/present|showing|holding|explaining|teaching|bookmark|star|save|recommend/i.test(name)) return 'presenting';
  if (/thumbs|clap|victory|jump|confetti|success|download|copy|share|rocket|fast|ready/i.test(name)) return 'success';
  if (/warning|stop|privacy|security|error|sorry|no-result|fix-it|validation|caution/i.test(name)) return 'safety';
  if (/pdf|image|calculator|code|seo|bank|dashboard|admin|social|ai magic|analytics/i.test(name)) return 'domain';
  if (/idle|floating|bounce|relaxed|tilt|hover|click/i.test(name)) return 'idle';
  return 'action';
}

function getPoseFamily(category: AssistantBodyLanguageCategory): AssistantPoseFamily {
  switch (category) {
    case 'greeting':
      return 'greeting';
    case 'thinking':
      return 'thinking';
    case 'pointing':
      return 'pointing';
    case 'presenting':
      return 'presenting';
    case 'success':
      return 'success';
    case 'safety':
      return 'safety';
    case 'domain':
      return 'domain';
    case 'mobile':
      return 'mobile';
    case 'action':
      return 'action';
    case 'idle':
    default:
      return 'idle';
  }
}

function getIntensity(category: AssistantBodyLanguageCategory): 'subtle' | 'medium' | 'high' {
  switch (category) {
    case 'idle':
    case 'mobile':
      return 'subtle';
    case 'thinking':
    case 'pointing':
    case 'presenting':
    case 'action':
      return 'medium';
    case 'greeting':
    case 'success':
    case 'safety':
    case 'domain':
    default:
      return 'high';
  }
}

function buildDescription(name: string, category: AssistantBodyLanguageCategory) {
  const tone: Record<AssistantBodyLanguageCategory, string> = {
    idle: 'calm idle breathing and subtle motion',
    greeting: 'welcoming motion and wave-friendly posture',
    thinking: 'analysis, scanning, and thoughtful movement',
    pointing: 'directional guidance and navigation cues',
    presenting: 'open-handed presentation and explanation',
    success: 'celebratory and confident movement',
    safety: 'cautious, reassuring, and protective motion',
    domain: 'domain-specific explanation posture',
    mobile: 'compact, touch-friendly, low-friction motion',
    action: 'responsive action-ready posture',
  };

  return `${name} is a ${tone[category]} body language pose for the floating assistant.`;
}

function buildClassName(base: string, id: string, category: AssistantBodyLanguageCategory) {
  return `${base} ${base}--${category} ${base}--${id}`;
}

export const assistantPoseNames = [
  'Idle breathing',
  'Gentle floating',
  'Small bounce',
  'Friendly wave',
  'Big welcome wave',
  'Small hand wave',
  'Goodbye wave',
  'Open arms welcome',
  'Hands together polite',
  'Lean forward interested',
  'Lean back relaxed',
  'Head tilt left',
  'Head tilt right',
  'Head nod yes',
  'Head shake no',
  'Thinking hand-on-chin',
  'Deep thinking pose',
  'Typing pose',
  'Loading hand motion',
  'Waiting patiently pose',
  'Point to search bar',
  'Point to CTA button',
  'Point to tool card',
  'Point to category chips',
  'Point to related tools',
  'Point upward',
  'Point downward',
  'Point left',
  'Point right',
  'Presenting one hand',
  'Presenting both hands',
  'Showing list gesture',
  'Holding virtual card',
  'Holding document',
  'Holding PDF',
  'Holding image frame',
  'Holding calculator',
  'Holding code panel',
  'Holding SEO graph',
  'Holding bank shield',
  'Thumbs up',
  'Double thumbs up',
  'Clap celebration',
  'Small victory bounce',
  'Happy jump',
  'Confetti celebration pose',
  'Success badge pose',
  'Copy/share gesture',
  'Download gesture',
  'Upload gesture',
  'Search/binocular pose',
  'Magnifying glass pose',
  'Reading document pose',
  'Explaining one hand',
  'Explaining both hands',
  'Teaching pose',
  'Try this presenting pose',
  'Come here invitation gesture',
  'Attention tap gesture',
  'Warning palm',
  'Stop/caution palm',
  'Privacy shield pose',
  'Security lock pose',
  'Error helper pose',
  'Sorry/apology pose',
  'No-result shrug',
  'Helpful shrug',
  'Fix-it tool pose',
  'Rocket speed pose',
  'Fast response pose',
  'Growth arrow pose',
  'SEO chart pointing',
  'Dashboard stats pointing',
  'Admin analytics pose',
  'Tool recommendation pose',
  'Related tool card pose',
  'Save/favorite pose',
  'Bookmark pose',
  'Star highlight pose',
  'Premium upgrade pose',
  'Pricing comparison pose',
  'Mobile compact wave',
  'Mobile drawer presenting',
  'Touch response bounce',
  'Cursor follow pose',
  'Hover glow pose',
  'Click bounce pose',
  'Scroll pointing down',
  'FAQ reading pose',
  'Form focus pose',
  'Input validation pose',
  'Result ready pose',
  'Error recovery pose',
  'Empty state helper pose',
  'Social media pose',
  'AI magic spark pose',
  'Developer code pose',
  'Banking verification pose',
  'Image editing pose',
  'PDF workflow pose',
] as const;

export const assistantBodyLanguage: AssistantBodyLanguage[] = assistantPoseNames.map((name, index) => {
  const id = toAssistantId(name);
  const category = getPoseCategory(name);
  const family = getPoseFamily(category);

  return {
    id,
    name,
    category,
    description: buildDescription(name, category),
    bodyClass: buildClassName('assistant-body', id, category),
    armClass: buildClassName('assistant-arm', id, category),
    handClass: buildClassName('assistant-hand', id, category),
    motionClass: buildClassName('assistant-motion', id, category),
    intensity: getIntensity(category),
    label: name,
    family,
    index: index + 1,
  };
});

export const assistantBodyPoses = assistantBodyLanguage;
export const assistantPoseIds = new Set(assistantBodyLanguage.map(pose => pose.id));

export function isAssistantPoseId(value: unknown): value is string {
  return typeof value === 'string' && assistantPoseIds.has(value);
}

export function getAssistantPose(id?: string) {
  return assistantBodyLanguage.find(pose => pose.id === id) || assistantBodyLanguage[0];
}

if (import.meta.env.DEV) {
  console.log('Assistant poses:', assistantBodyLanguage.length);
  if (assistantBodyLanguage.length !== 100) {
    console.warn(`Assistant poses count expected 100 but found ${assistantBodyLanguage.length}`);
  }
}
