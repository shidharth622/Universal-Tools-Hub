export type AssistantExpressionFamily =
  | 'calm'
  | 'happy'
  | 'thinking'
  | 'focused'
  | 'surprised'
  | 'concern'
  | 'directional'
  | 'domain'
  | 'action';

export type AssistantExpressionCategory =
  | 'idle'
  | 'welcome'
  | 'happy'
  | 'thinking'
  | 'focused'
  | 'surprised'
  | 'concern'
  | 'directional'
  | 'domain'
  | 'action'
  | 'mobile';

export interface AssistantExpression {
  id: string;
  name: string;
  category: string;
  description: string;
  faceClass: string;
  eyeClass: string;
  mouthClass: string;
  eyebrowClass?: string;
  emotion: string;
  label: string;
  family: AssistantExpressionFamily;
  index: number;
}

export function toAssistantId(value: string) {
  return value
    .toLowerCase()
    .replace(/["']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getExpressionCategory(name: string): AssistantExpressionCategory {
  if (/mobile|touch/i.test(name)) return 'mobile';
  if (/welcome|greeting|hello|goodbye|returning|first-visit/i.test(name)) return 'welcome';
  if (/neutral|calm|idle|floating|breathing|patient|listening|rest/i.test(name)) return 'idle';
  if (/smile|happy|excited|welcoming|proud|success|celebration|sparkle|friendly/i.test(name)) return 'happy';
  if (/thinking|reading|scanning|searching|analytical|detective|loading|waiting|curious|interested/i.test(name)) return 'thinking';
  if (/focused|focus|serious|admin|dashboard|privacy|security|validation|professional/i.test(name)) return 'focused';
  if (/surprised|wow|amazed|impressed|alert/i.test(name)) return 'surprised';
  if (/concern|error|warning|apology|sad|bug|unavailable|no-result|problem/i.test(name)) return 'concern';
  if (/look left|look right|look up|look down|cursor|search bar|cta|tool card|result|related|point/i.test(name)) return 'directional';
  if (/pdf|image|banking|calculator|developer|seo|ai magic|social|currency|domain/i.test(name)) return 'domain';
  return 'action';
}

function getExpressionFamily(category: AssistantExpressionCategory): AssistantExpressionFamily {
  switch (category) {
    case 'welcome':
    case 'happy':
      return 'happy';
    case 'thinking':
      return 'thinking';
    case 'focused':
      return 'focused';
    case 'surprised':
      return 'surprised';
    case 'concern':
      return 'concern';
    case 'directional':
      return 'directional';
    case 'domain':
      return 'domain';
    case 'mobile':
    case 'action':
      return 'action';
    case 'idle':
    default:
      return 'calm';
  }
}

function getExpressionEmotion(category: AssistantExpressionCategory): string {
  switch (category) {
    case 'welcome':
      return 'helping';
    case 'idle':
      return 'calm';
    case 'happy':
      return 'happy';
    case 'thinking':
      return 'thinking';
    case 'focused':
      return 'focused';
    case 'surprised':
      return 'surprised';
    case 'concern':
      return 'warning';
    case 'directional':
      return 'helping';
    case 'domain':
      return 'analytical';
    case 'mobile':
      return 'helping';
    case 'action':
    default:
      return 'success';
  }
}

function buildExpressionDescription(name: string, category: AssistantExpressionCategory) {
  const tone: Record<AssistantExpressionCategory, string> = {
    idle: 'calm and ready',
    welcome: 'welcoming and warm',
    happy: 'positive and upbeat',
    thinking: 'curious and analytical',
    focused: 'precise and attentive',
    surprised: 'bright and alert',
    concern: 'careful and supportive',
    directional: 'visually guided',
    domain: 'domain-aware and specific',
    action: 'action-oriented and responsive',
    mobile: 'compact and touch-friendly',
  };

  return `${name} is a ${tone[category]} facial state for the floating assistant.`;
}

function buildClassName(base: string, id: string, category: AssistantExpressionCategory) {
  return `${base} ${base}--${category} ${base}--${id}`;
}

export const assistantExpressionNames = [
  'Neutral calm',
  'Friendly smile',
  'Soft smile',
  'Big happy smile',
  'Excited smile',
  'Welcoming smile',
  'Helpful smile',
  'Confident smile',
  'Proud smile',
  'Success smile',
  'Thinking face',
  'Deep thinking',
  'Focused face',
  'Reading face',
  'Scanning eyes',
  'Searching face',
  'Curious look',
  'Interested look',
  'Listening face',
  'Understanding face',
  'Surprised face',
  'Wow face',
  'Amazed face',
  'Impressed face',
  'Confused face',
  'Slight confusion',
  'Soft concern',
  'Error concern',
  'Warning concern',
  'Apology face',
  'Sad-soft helpful face',
  'No-result face',
  'Patient waiting face',
  'Loading face',
  'Fast-response face',
  'Smart assistant face',
  'Analytical face',
  'Detective face',
  'Privacy serious face',
  'Security alert face',
  'Encouraging face',
  'Motivating face',
  'Celebration face',
  'Task completed face',
  'Try this face',
  'Important tip face',
  'Be careful face',
  'Explore more face',
  'Related tools found face',
  'I can help face',
  'Wink',
  'Friendly wink',
  'Blink',
  'Double blink',
  'Slow blink',
  'Sleepy blink',
  'Eye roll lightly',
  'Look left',
  'Look right',
  'Look up',
  'Look down',
  'Look at cursor',
  'Look at search bar',
  'Look at CTA',
  'Look at tool card',
  'Look at result',
  'Look at error',
  'Look at related tools',
  'Thinking eyes upward',
  'Reading downward eyes',
  'Happy eyes',
  'Sparkle eyes',
  'Robot glow eyes',
  'Narrow focus eyes',
  'Wide alert eyes',
  'Calm closed eyes',
  'Smiling closed eyes',
  'Serious professional face',
  'Admin focus face',
  'Dashboard insight face',
  'SEO growth face',
  'PDF reading face',
  'Image creative face',
  'Banking verification face',
  'Calculator thinking face',
  'Developer coding face',
  'AI magic face',
  'Social media excited face',
  'Download ready face',
  'Copy success face',
  'Share excited face',
  'Upgrade helpful face',
  'Pricing thoughtful face',
  'FAQ explaining face',
  'Empty-state helper face',
  'Bug/error helper face',
  'Mobile compact smile',
  'Returning user smile',
  'First-visit greeting face',
  'Goodbye soft smile',
] as const;

export const assistantExpressions: AssistantExpression[] = assistantExpressionNames.map((name, index) => {
  const id = toAssistantId(name);
  const category = getExpressionCategory(name);
  const family = getExpressionFamily(category);
  const eyebrowClass = category === 'idle' || category === 'mobile'
    ? undefined
    : buildClassName('assistant-eyebrows', id, category);

  return {
    id,
    name,
    category,
    description: buildExpressionDescription(name, category),
    faceClass: buildClassName('assistant-face', id, category),
    eyeClass: buildClassName('assistant-eyes', id, category),
    mouthClass: buildClassName('assistant-mouth', id, category),
    eyebrowClass,
    emotion: getExpressionEmotion(category),
    label: name,
    family,
    index: index + 1,
  };
});

export const assistantExpressionIds = new Set(assistantExpressions.map(expression => expression.id));

export function isAssistantExpressionId(value: unknown): value is string {
  return typeof value === 'string' && assistantExpressionIds.has(value);
}

export function getAssistantExpression(id?: string) {
  return assistantExpressions.find(expression => expression.id === id) || assistantExpressions[1];
}

if (import.meta.env.DEV) {
  console.log('Assistant expressions:', assistantExpressions.length);
  if (assistantExpressions.length !== 100) {
    console.warn(`Assistant expressions count expected 100 but found ${assistantExpressions.length}`);
  }
}
