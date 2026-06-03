import { assistantExpressionIds, toAssistantId } from './assistantExpressions';
import { assistantPoseIds } from './assistantBodyLanguage';

export type AssistantReactionPriority = 'low' | 'medium' | 'high';

export interface AssistantReactionCombo {
  id: string;
  name: string;
  context: string;
  expressionId: string;
  poseId: string;
  message: string;
  trigger: string;
  priority: AssistantReactionPriority;
  label: string;
  expression: string;
  pose: string;
  contexts: string[];
  index: number;
}

type ComboRow = [label: string, expression: string, pose: string, contexts: string[], priority?: AssistantReactionPriority];

function buildTrigger(label: string, contexts: string[]) {
  return contexts[0] || toAssistantId(label);
}

function buildMessage(label: string, contexts: string[]) {
  const context = contexts[0] || 'this state';

  if (/first visit greeting/i.test(label)) return 'Welcome. I’m ready to guide you to the right starting point.';
  if (/homepage welcome/i.test(label)) return 'You’re on the homepage. I can help you explore the best tools.';
  if (/idle assistant/i.test(label)) return 'I’m here whenever you need a hand.';
  if (/search hover/i.test(label)) return 'Search is ready. I can help narrow down the right tool.';
  if (/search focus/i.test(label)) return 'Focus on search and I’ll help you find the closest match.';
  if (/search typing/i.test(label)) return 'Typing search terms now. I’ll keep the results focused.';
  if (/search result found/i.test(label)) return 'Nice. I found matching tools for your search.';
  if (/search no result/i.test(label)) return 'No exact match yet. I can suggest another route.';
  if (/tool opened/i.test(label)) return 'This tool is open. I can suggest related steps next.';
  if (/tool processing/i.test(label)) return 'I’m thinking through the current tool action.';
  if (/tool success/i.test(label)) return 'Great. The tool succeeded and the result is ready.';
  if (/tool error/i.test(label)) return 'Something went wrong. I’ll help you recover safely.';
  if (/related tools/i.test(label)) return 'Here are related tools that fit this workflow.';
  if (/mobile open|mobile drawer/i.test(label)) return 'Compact mobile mode is active and ready for touch input.';
  if (/ai unavailable/i.test(label)) return 'AI is unavailable, so I’m using a local fallback.';
  if (/local fallback used/i.test(label)) return 'Local fallback is active and using website context.';

  return `${label} is active for ${context}.`;
}

const comboRows: ComboRow[] = [
  ['First visit greeting', 'first-visit-greeting-face', 'big-welcome-wave', ['home', 'first-visit'], 'high'],
  ['Homepage welcome', 'friendly-smile', 'open-arms-welcome', ['home'], 'medium'],
  ['Idle assistant', 'neutral-calm', 'idle-breathing', ['idle'], 'low'],
  ['Returning user', 'returning-user-smile', 'small-hand-wave', ['returning-user'], 'medium'],
  ['Search hover', 'curious-look', 'point-to-search-bar', ['search-hover'], 'medium'],
  ['Search focus', 'thinking-face', 'search-binocular-pose', ['search-focus'], 'high'],
  ['Search typing', 'focused-face', 'typing-pose', ['search-typing'], 'medium'],
  ['Search result found', 'success-smile', 'thumbs-up', ['search-results'], 'medium'],
  ['Search no result', 'no-result-face', 'helpful-shrug', ['search-empty'], 'high'],
  ['Category hover', 'helpful-smile', 'presenting-one-hand', ['category-hover'], 'medium'],
  ['Category selected', 'excited-smile', 'presenting-both-hands', ['category'], 'medium'],
  ['Tool card hover', 'interested-look', 'lean-forward-interested', ['tool-card-hover'], 'medium'],
  ['Tool opened', 'friendly-smile', 'head-nod-yes', ['tool'], 'medium'],
  ['Tool input focus', 'focused-face', 'form-focus-pose', ['tool-input'], 'medium'],
  ['Tool processing', 'thinking-face', 'loading-hand-motion', ['tool-loading'], 'high'],
  ['Tool success', 'celebration-face', 'clap-celebration', ['tool-success'], 'high'],
  ['Tool error', 'error-concern', 'error-helper-pose', ['tool-error'], 'high'],
  ['Tool warning', 'warning-concern', 'stop-caution-palm', ['tool-warning'], 'high'],
  ['Copy success', 'copy-success-face', 'copy-share-gesture', ['copy'], 'medium'],
  ['Download ready', 'download-ready-face', 'download-gesture', ['download'], 'medium'],
  ['Share action', 'share-excited-face', 'copy-share-gesture', ['share'], 'medium'],
  ['Upload action', 'focused-face', 'upload-gesture', ['upload'], 'medium'],
  ['Result ready', 'task-completed-face', 'result-ready-pose', ['result'], 'high'],
  ['Empty state', 'empty-state-helper-face', 'empty-state-helper-pose', ['empty-state'], 'high'],
  ['Related tools', 'related-tools-found-face', 'related-tool-card-pose', ['related-tools'], 'high'],
  ['Popular tools promotion', 'explore-more-face', 'presenting-both-hands', ['promotion'], 'medium'],
  ['Website promotion', 'confident-smile', 'open-arms-welcome', ['promotion'], 'medium'],
  ['Save tool', 'helpful-smile', 'bookmark-pose', ['save'], 'medium'],
  ['Favorite tool', 'happy-eyes', 'star-highlight-pose', ['favorite'], 'medium'],
  ['Upgrade suggestion', 'upgrade-helpful-face', 'premium-upgrade-pose', ['premium'], 'medium'],
  ['Pricing page', 'pricing-thoughtful-face', 'pricing-comparison-pose', ['premium', 'pricing'], 'medium'],
  ['FAQ page', 'faq-explaining-face', 'faq-reading-pose', ['faq', 'help'], 'medium'],
  ['Privacy section', 'privacy-serious-face', 'privacy-shield-pose', ['privacy'], 'medium'],
  ['Security section', 'security-alert-face', 'security-lock-pose', ['security'], 'medium'],
  ['Dashboard page', 'dashboard-insight-face', 'dashboard-stats-pointing', ['dashboard'], 'medium'],
  ['Admin page', 'admin-focus-face', 'admin-analytics-pose', ['admin'], 'medium'],
  ['PDF tool', 'pdf-reading-face', 'holding-pdf', ['category:pdf'], 'medium'],
  ['PDF compressor', 'focused-face', 'holding-pdf', ['tool:pdf-compressor', 'tool:pdf-merge'], 'medium'],
  ['PDF merger', 'reading-face', 'holding-document', ['tool:pdf-merge'], 'medium'],
  ['PDF to Word', 'analytical-face', 'reading-document-pose', ['tool:pdf-to-word'], 'medium'],
  ['Image tool', 'image-creative-face', 'image-editing-pose', ['category:image'], 'medium'],
  ['Background remover', 'image-creative-face', 'holding-image-frame', ['tool:image-background-remover'], 'medium'],
  ['Image compressor', 'focused-face', 'image-editing-pose', ['tool:image-compressor'], 'medium'],
  ['Image resizer', 'helpful-smile', 'presenting-one-hand', ['tool:image-resizer'], 'medium'],
  ['SEO tool', 'seo-growth-face', 'seo-chart-pointing', ['category:seo'], 'medium'],
  ['Meta generator', 'smart-assistant-face', 'growth-arrow-pose', ['tool:meta-tag-generator'], 'medium'],
  ['Keyword tool', 'detective-face', 'magnifying-glass-pose', ['tool:keyword-density'], 'medium'],
  ['Banking tool', 'banking-verification-face', 'banking-verification-pose', ['category:banking-payment-tools'], 'medium'],
  ['IFSC finder', 'serious-professional-face', 'holding-bank-shield', ['tool:ifsc-code-finder'], 'medium'],
  ['EMI calculator', 'calculator-thinking-face', 'holding-calculator', ['tool:emi-calculator'], 'medium'],
  ['GST calculator', 'thinking-face', 'holding-calculator', ['tool:gst-calculator'], 'medium'],
  ['Currency converter', 'analytical-face', 'showing-list-gesture', ['tool:currency-converter'], 'medium'],
  ['Developer tool', 'developer-coding-face', 'developer-code-pose', ['category:developer'], 'medium'],
  ['JSON formatter', 'focused-face', 'holding-code-panel', ['tool:json-formatter'], 'medium'],
  ['Base64 tool', 'developer-coding-face', 'developer-code-pose', ['tool:base64-encoder'], 'medium'],
  ['Color picker', 'curious-look', 'presenting-one-hand', ['tool:color-picker', 'tool:color-picker-dev'], 'medium'],
  ['AI tool', 'ai-magic-face', 'ai-magic-spark-pose', ['category:ai'], 'medium'],
  ['Prompt tool', 'thinking-face', 'deep-thinking-pose', ['tool:ai-prompt-generator'], 'medium'],
  ['Summarizer', 'reading-face', 'reading-document-pose', ['tool:ai-summarizer'], 'medium'],
  ['Rewriter', 'analytical-face', 'explaining-one-hand', ['tool:ai-paraphraser'], 'medium'],
  ['Social media tool', 'social-media-excited-face', 'social-media-pose', ['category:social', 'category:instagram', 'category:youtube', 'category:tiktok'], 'medium'],
  ['Hashtag generator', 'excited-smile', 'growth-arrow-pose', ['tool:hashtag-generator', 'tool:instagram-hashtag-generator'], 'medium'],
  ['Caption generator', 'friendly-smile', 'typing-pose', ['tool:instagram-caption-generator', 'tool:ai-caption'], 'medium'],
  ['Bio generator', 'helpful-smile', 'holding-virtual-card', ['tool:instagram-bio'], 'medium'],
  ['Calculator tool', 'calculator-thinking-face', 'holding-calculator', ['category:calculator'], 'medium'],
  ['Percentage calculator', 'thinking-face', 'holding-calculator', ['tool:percentage-calculator'], 'medium'],
  ['Age calculator', 'soft-smile', 'showing-list-gesture', ['tool:age-calculator'], 'medium'],
  ['Text tool', 'reading-face', 'reading-document-pose', ['category:text'], 'medium'],
  ['Case converter', 'focused-face', 'typing-pose', ['tool:case-converter'], 'medium'],
  ['Word counter', 'analytical-face', 'showing-list-gesture', ['tool:word-counter'], 'medium'],
  ['User inactive', 'patient-waiting-face', 'attention-tap-gesture', ['idle'], 'low'],
  ['User confused', 'i-can-help-face', 'come-here-invitation-gesture', ['help'], 'medium'],
  ['User clicks assistant', 'excited-smile', 'click-bounce-pose', ['assistant-click'], 'high'],
  ['User minimizes assistant', 'soft-smile', 'head-nod-yes', ['assistant-minimize'], 'medium'],
  ['User closes assistant', 'goodbye-soft-smile', 'goodbye-wave', ['assistant-close'], 'medium'],
  ['Mobile open', 'mobile-compact-smile', 'mobile-compact-wave', ['mobile'], 'medium'],
  ['Mobile drawer open', 'helpful-smile', 'mobile-drawer-presenting', ['mobile-open'], 'medium'],
  ['Touch interaction', 'happy-eyes', 'touch-response-bounce', ['touch'], 'medium'],
  ['Cursor movement', 'look-at-cursor', 'cursor-follow-pose', ['pointer'], 'low'],
  ['CTA hover', 'excited-smile', 'point-to-cta-button', ['cta-hover'], 'medium'],
  ['Scroll down', 'curious-look', 'scroll-pointing-down', ['scroll'], 'low'],
  ['Long page reading', 'reading-face', 'reading-document-pose', ['reading'], 'low'],
  ['Loading slow', 'patient-waiting-face', 'waiting-patiently-pose', ['loading'], 'medium'],
  ['AI thinking', 'deep-thinking', 'deep-thinking-pose', ['ai-loading'], 'high'],
  ['AI suggestion ready', 'smart-assistant-face', 'tool-recommendation-pose', ['ai-ready'], 'medium'],
  ['AI unavailable', 'soft-concern', 'helpful-shrug', ['ai-unavailable'], 'medium'],
  ['Local fallback used', 'helpful-smile', 'presenting-one-hand', ['local-fallback'], 'medium'],
  ['Error recovery', 'bug-error-helper-face', 'error-recovery-pose', ['error-recovery'], 'high'],
  ['Validation error', 'warning-concern', 'input-validation-pose', ['validation'], 'high'],
  ['Success toast', 'proud-smile', 'success-badge-pose', ['success'], 'medium'],
  ['Warning toast', 'be-careful-face', 'warning-palm', ['warning'], 'medium'],
  ['Important tip', 'important-tip-face', 'attention-tap-gesture', ['tip'], 'medium'],
  ['Privacy note', 'privacy-serious-face', 'privacy-shield-pose', ['privacy-note'], 'medium'],
  ['Tool promotion', 'try-this-face', 'holding-virtual-card', ['tool-promotion'], 'medium'],
  ['Related workflow', 'confident-smile', 'showing-list-gesture', ['workflow'], 'medium'],
  ['Explore category', 'explore-more-face', 'point-to-category-chips', ['category'], 'medium'],
  ['Explore all tools', 'excited-smile', 'open-arms-welcome', ['tools'], 'medium'],
  ['Fast response', 'fast-response-face', 'rocket-speed-pose', ['fast'], 'medium'],
  ['Bug fixed/ready', 'success-smile', 'fix-it-tool-pose', ['ready'], 'medium'],
  ['Session goodbye', 'goodbye-soft-smile', 'small-hand-wave', ['goodbye'], 'medium'],
];

export const assistantReactionCombos: AssistantReactionCombo[] = comboRows.map(([label, expression, pose, contexts, priority = 'medium'], index) => ({
  id: toAssistantId(label),
  name: label,
  context: contexts.join(' | '),
  expressionId: expression,
  poseId: pose,
  message: buildMessage(label, contexts),
  trigger: buildTrigger(label, contexts),
  priority,
  label,
  expression,
  pose,
  contexts,
  index: index + 1,
}));

export const assistantReactionComboIds = new Set(assistantReactionCombos.map(combo => combo.id));

export function isAssistantReactionComboId(value: unknown): value is string {
  return typeof value === 'string' && assistantReactionComboIds.has(value);
}

export function getAssistantReactionCombo(id?: string) {
  return assistantReactionCombos.find(combo => combo.id === id) || assistantReactionCombos.find(combo => combo.id === 'idle-assistant') || assistantReactionCombos[0];
}

export function validateAssistantCombo(combo: AssistantReactionCombo) {
  return assistantExpressionIds.has(combo.expressionId || combo.expression) && assistantPoseIds.has(combo.poseId || combo.pose);
}

if (import.meta.env.DEV) {
  console.log('Assistant combos:', assistantReactionCombos.length);
  if (assistantReactionCombos.length !== 100) {
    console.warn(`Assistant combos count expected 100 but found ${assistantReactionCombos.length}`);
  }
}
