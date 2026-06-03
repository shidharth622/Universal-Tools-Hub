import type { RobotReaction } from '../components/ui/RobotFallback';

export type RobotSuggestionStrategy =
  | 'homepage'
  | 'tool'
  | 'category'
  | 'search'
  | 'pdf'
  | 'image'
  | 'seo'
  | 'calculator'
  | 'currency'
  | 'dashboard'
  | 'pricing'
  | 'blog'
  | 'auth'
  | 'premium'
  | 'popular'
  | 'new'
  | 'trending'
  | 'fallback';

export interface RobotAssistantState {
  id: string;
  expression: string;
  pose: string;
  mood: string;
  message: string;
  animationClass: string;
  suggestionStrategy: RobotSuggestionStrategy;
  reaction: RobotReaction;
}

type RobotAssistantStateSeed = Omit<RobotAssistantState, 'id'> & {
  id: string;
};

const stateSeeds: RobotAssistantStateSeed[] = [
  { id: 'idle-scan', expression: 'idle', pose: 'standby float', mood: 'calm', message: 'Tap me. I can help you find the right tool.', animationClass: 'robotFloat', suggestionStrategy: 'homepage', reaction: 'idle' },
  { id: 'happy-wave', expression: 'happy', pose: 'friendly wave', mood: 'helpful', message: 'Want faster results? Try our popular tools.', animationClass: 'robotWave', suggestionStrategy: 'popular', reaction: 'wave' },
  { id: 'excited-bounce', expression: 'excited', pose: 'bounce ready', mood: 'energetic', message: 'New tools are available. Want to explore?', animationClass: 'robotExcitedBounce', suggestionStrategy: 'new', reaction: 'happy' },
  { id: 'thinking-tilt', expression: 'thinking', pose: 'head tilt', mood: 'focused', message: 'Need PDF, image, SEO, or AI tools?', animationClass: 'robotThinkingTilt', suggestionStrategy: 'search', reaction: 'thinking' },
  { id: 'pointing-recommend', expression: 'pointing', pose: 'recommend right', mood: 'directive', message: 'I found some useful tools for this page.', animationClass: 'robotPoint', suggestionStrategy: 'tool', reaction: 'pointing' },
  { id: 'waving-welcome', expression: 'waving', pose: 'welcome hand', mood: 'warm', message: 'Search any tool from one place.', animationClass: 'robotWave', suggestionStrategy: 'homepage', reaction: 'wave' },
  { id: 'surprised-pop', expression: 'surprised', pose: 'pop up', mood: 'playful', message: 'Trending tools today are ready.', animationClass: 'robotTapPop', suggestionStrategy: 'trending', reaction: 'tap' },
  { id: 'searching-scan', expression: 'searching', pose: 'scan beam', mood: 'curious', message: 'Tell me what you want to do and I will point you there.', animationClass: 'robotScan', suggestionStrategy: 'search', reaction: 'thinking' },
  { id: 'recommending-tools', expression: 'recommending', pose: 'present cards', mood: 'confident', message: 'This tool has related shortcuts.', animationClass: 'robotGlowPulse', suggestionStrategy: 'tool', reaction: 'card' },
  { id: 'celebrating-success', expression: 'celebrating', pose: 'confetti glow', mood: 'proud', message: 'Nice. Let us finish the workflow with one more smart tool.', animationClass: 'robotCelebration', suggestionStrategy: 'tool', reaction: 'happy' },
  { id: 'sleeping-standby', expression: 'sleeping', pose: 'soft standby', mood: 'quiet', message: 'I am here when you need me.', animationClass: 'robotFloat', suggestionStrategy: 'fallback', reaction: 'idle' },
  { id: 'error-help', expression: 'help', pose: 'repair helper', mood: 'steady', message: 'If something feels stuck, I can suggest a safer path.', animationClass: 'robotShakeSoft', suggestionStrategy: 'fallback', reaction: 'thinking' },
  { id: 'premium-promotion', expression: 'premium', pose: 'sparkle present', mood: 'polished', message: 'Premium can remove friction when you use tools often.', animationClass: 'robotPremiumSparkle', suggestionStrategy: 'premium', reaction: 'pointing' },
  { id: 'tool-discovery', expression: 'discovery', pose: 'radar scan', mood: 'curious', message: 'Need help choosing a tool?', animationClass: 'robotScan', suggestionStrategy: 'category', reaction: 'category' },
  { id: 'success-spark', expression: 'success', pose: 'thumbs up', mood: 'bright', message: 'Save time with smart recommendations.', animationClass: 'robotExcitedBounce', suggestionStrategy: 'popular', reaction: 'happy' },
  { id: 'pdf-guide', expression: 'focused', pose: 'holding document', mood: 'precise', message: 'PDF workflows are faster with merge, compress, and convert tools.', animationClass: 'robotThinkingTilt', suggestionStrategy: 'pdf', reaction: 'pointing' },
  { id: 'image-guide', expression: 'creative', pose: 'image frame', mood: 'creative', message: 'Image tools can compress, resize, and convert in one flow.', animationClass: 'robotGlowPulse', suggestionStrategy: 'image', reaction: 'card' },
  { id: 'seo-guide', expression: 'analytical', pose: 'growth chart', mood: 'strategic', message: 'SEO tools pair nicely: keywords, meta tags, sitemap, then robots.', animationClass: 'robotScan', suggestionStrategy: 'seo', reaction: 'thinking' },
  { id: 'calculator-guide', expression: 'thinking', pose: 'calculator hold', mood: 'practical', message: 'Calculators work best when you compare related results.', animationClass: 'robotThinkingTilt', suggestionStrategy: 'calculator', reaction: 'thinking' },
  { id: 'currency-guide', expression: 'focused', pose: 'rate board', mood: 'practical', message: 'Currency and finance tools are ready with fallback-safe flows.', animationClass: 'robotGlowPulse', suggestionStrategy: 'currency', reaction: 'pointing' },
  { id: 'dashboard-guide', expression: 'organized', pose: 'dashboard point', mood: 'productive', message: 'Your saved and recent tools can speed up repeat work.', animationClass: 'robotPoint', suggestionStrategy: 'dashboard', reaction: 'pointing' },
  { id: 'pricing-guide', expression: 'thoughtful', pose: 'compare plans', mood: 'clear', message: 'I can explain free versus pro without the hard sell.', animationClass: 'robotThinkingTilt', suggestionStrategy: 'pricing', reaction: 'thinking' },
  { id: 'blog-guide', expression: 'reading', pose: 'learn mode', mood: 'curious', message: 'Learning content can help you pick the right workflow.', animationClass: 'robotFloat', suggestionStrategy: 'blog', reaction: 'idle' },
  { id: 'auth-welcome', expression: 'welcoming', pose: 'small wave', mood: 'friendly', message: 'Create an account when saved history matters.', animationClass: 'robotWave', suggestionStrategy: 'auth', reaction: 'wave' },
  { id: 'category-guide', expression: 'helpful', pose: 'category present', mood: 'guided', message: 'Pick a category and I will show the strongest tools first.', animationClass: 'robotPoint', suggestionStrategy: 'category', reaction: 'category' },
  { id: 'search-helper', expression: 'detective', pose: 'magnifier scan', mood: 'curious', message: 'Try one or two keywords for the cleanest search results.', animationClass: 'robotScan', suggestionStrategy: 'search', reaction: 'thinking' },
  { id: 'no-results-helper', expression: 'concerned', pose: 'helpful shrug', mood: 'supportive', message: 'No exact match? I can route you through a category.', animationClass: 'robotThinkingTilt', suggestionStrategy: 'search', reaction: 'thinking' },
  { id: 'related-workflow', expression: 'confident', pose: 'workflow list', mood: 'productive', message: 'Related tools can finish the job in fewer clicks.', animationClass: 'robotGlowPulse', suggestionStrategy: 'tool', reaction: 'card' },
  { id: 'new-tools', expression: 'sparkle', pose: 'new reveal', mood: 'fresh', message: 'New tools are worth a quick look.', animationClass: 'robotPremiumSparkle', suggestionStrategy: 'new', reaction: 'happy' },
  { id: 'trending-tools', expression: 'excited', pose: 'trend point', mood: 'energetic', message: 'Trending tools today can save you time.', animationClass: 'robotExcitedBounce', suggestionStrategy: 'trending', reaction: 'happy' },
  { id: 'popular-tools', expression: 'happy', pose: 'top picks', mood: 'helpful', message: 'Popular tools are a strong place to start.', animationClass: 'robotWave', suggestionStrategy: 'popular', reaction: 'wave' },
  { id: 'saved-tools', expression: 'organized', pose: 'bookmark pose', mood: 'productive', message: 'Saved tools make repeat workflows faster.', animationClass: 'robotGlowPulse', suggestionStrategy: 'dashboard', reaction: 'pointing' },
  { id: 'account-nudge', expression: 'soft smile', pose: 'account card', mood: 'gentle', message: 'An account can keep favorites and history close.', animationClass: 'robotFloat', suggestionStrategy: 'auth', reaction: 'idle' },
  { id: 'privacy-safe', expression: 'serious', pose: 'shield pose', mood: 'protective', message: 'Never enter OTP, PIN, CVV, passwords, or private keys.', animationClass: 'robotScan', suggestionStrategy: 'fallback', reaction: 'thinking' },
  { id: 'upload-ready', expression: 'ready', pose: 'upload gesture', mood: 'focused', message: 'For file tools, check size and format before uploading.', animationClass: 'robotPoint', suggestionStrategy: 'tool', reaction: 'pointing' },
  { id: 'download-ready', expression: 'success', pose: 'download gesture', mood: 'clear', message: 'Review the result before copying or downloading.', animationClass: 'robotGlowPulse', suggestionStrategy: 'tool', reaction: 'happy' },
  { id: 'copy-success', expression: 'proud', pose: 'copy share', mood: 'bright', message: 'Copied output? A related tool may be the next step.', animationClass: 'robotTapPop', suggestionStrategy: 'tool', reaction: 'tap' },
  { id: 'form-focus', expression: 'focused', pose: 'form assist', mood: 'steady', message: 'Focus the fields, run the tool, then compare next actions.', animationClass: 'robotThinkingTilt', suggestionStrategy: 'tool', reaction: 'thinking' },
  { id: 'keyboard-ready', expression: 'helpful', pose: 'keyboard accessible', mood: 'inclusive', message: 'You can open me with Enter or Space and close with Escape.', animationClass: 'robotFloat', suggestionStrategy: 'fallback', reaction: 'idle' },
  { id: 'mobile-tap', expression: 'compact smile', pose: 'bottom sheet ready', mood: 'nimble', message: 'On mobile, I keep suggestions compact.', animationClass: 'robotTapPop', suggestionStrategy: 'popular', reaction: 'tap' },
  { id: 'tablet-browse', expression: 'curious', pose: 'balanced browse', mood: 'guided', message: 'Browse categories first, then jump into the best tool.', animationClass: 'robotWave', suggestionStrategy: 'category', reaction: 'category' },
  { id: 'desktop-command', expression: 'command ready', pose: 'center console', mood: 'premium', message: 'Search, tools, categories, and AI are all one command away.', animationClass: 'robotGlowPulse', suggestionStrategy: 'homepage', reaction: 'pointing' },
  { id: 'scroll-react', expression: 'tracking', pose: 'scroll follow', mood: 'aware', message: 'I will stay here while the page scrolls.', animationClass: 'robotFloat', suggestionStrategy: 'fallback', reaction: 'idle' },
  { id: 'section-featured', expression: 'spotlight', pose: 'featured present', mood: 'curated', message: 'Featured tools are curated for quick wins.', animationClass: 'robotGlowPulse', suggestionStrategy: 'popular', reaction: 'card' },
  { id: 'section-pricing', expression: 'thoughtful', pose: 'pricing compare', mood: 'clear', message: 'The free plan is capable; premium is for frequent use.', animationClass: 'robotThinkingTilt', suggestionStrategy: 'pricing', reaction: 'thinking' },
  { id: 'section-blog', expression: 'reader', pose: 'article guide', mood: 'curious', message: 'Helpful guides can teach the fastest path.', animationClass: 'robotFloat', suggestionStrategy: 'blog', reaction: 'idle' },
  { id: 'section-tools', expression: 'catalog ready', pose: 'grid present', mood: 'productive', message: 'The full tool catalog is open for discovery.', animationClass: 'robotPoint', suggestionStrategy: 'category', reaction: 'category' },
  { id: 'admin-insight', expression: 'admin focus', pose: 'analytics pose', mood: 'professional', message: 'Admin pages can tune settings, categories, and assistant behavior.', animationClass: 'robotScan', suggestionStrategy: 'dashboard', reaction: 'thinking' },
  { id: 'maintenance-help', expression: 'standby', pose: 'repair wait', mood: 'steady', message: 'Maintenance mode is temporary. I can still guide users back.', animationClass: 'robotShakeSoft', suggestionStrategy: 'fallback', reaction: 'thinking' },
  { id: 'notfound-rescue', expression: 'surprised', pose: 'route rescue', mood: 'supportive', message: 'Lost page? I can take you to working tools.', animationClass: 'robotTapPop', suggestionStrategy: 'popular', reaction: 'tap' },
  { id: 'ai-magic', expression: 'smart assistant', pose: 'spark pose', mood: 'inventive', message: 'AI tools can help draft, rewrite, summarize, and ideate.', animationClass: 'robotPremiumSparkle', suggestionStrategy: 'search', reaction: 'happy' },
  { id: 'local-fallback', expression: 'reliable', pose: 'local guide', mood: 'steady', message: 'No API key? Local recommendations still work.', animationClass: 'robotGlowPulse', suggestionStrategy: 'fallback', reaction: 'idle' },
  { id: 'api-missing', expression: 'soft concern', pose: 'api notice', mood: 'honest', message: 'Live API tools show setup notices instead of fake results.', animationClass: 'robotThinkingTilt', suggestionStrategy: 'fallback', reaction: 'thinking' },
  { id: 'premium-soft', expression: 'premium smile', pose: 'subtle sparkle', mood: 'premium', message: 'Premium suggestions stay useful, not pushy.', animationClass: 'robotPremiumSparkle', suggestionStrategy: 'premium', reaction: 'pointing' },
  { id: 'creative-spark', expression: 'creative', pose: 'idea spark', mood: 'inventive', message: 'Creative tools help with prompts, captions, images, and video.', animationClass: 'robotExcitedBounce', suggestionStrategy: 'image', reaction: 'happy' },
  { id: 'developer-focus', expression: 'coding focus', pose: 'code panel', mood: 'technical', message: 'Developer tools are best paired: format, validate, encode, test.', animationClass: 'robotScan', suggestionStrategy: 'category', reaction: 'thinking' },
  { id: 'social-growth', expression: 'growth smile', pose: 'social boost', mood: 'energetic', message: 'Social tools work well with captions, hashtags, and image sizing.', animationClass: 'robotWave', suggestionStrategy: 'category', reaction: 'wave' },
  { id: 'banking-safe', expression: 'verification', pose: 'bank shield', mood: 'protective', message: 'Banking tools should verify formats without asking for secrets.', animationClass: 'robotScan', suggestionStrategy: 'category', reaction: 'thinking' },
  { id: 'text-polish', expression: 'reader', pose: 'text polish', mood: 'focused', message: 'Text tools can clean, count, convert, and rewrite quickly.', animationClass: 'robotThinkingTilt', suggestionStrategy: 'category', reaction: 'card' },
  { id: 'travel-plan', expression: 'planner', pose: 'route map', mood: 'organized', message: 'Travel tools help plan budget, packing, documents, and routes.', animationClass: 'robotPoint', suggestionStrategy: 'category', reaction: 'pointing' },
  { id: 'legal-doc', expression: 'careful', pose: 'document shield', mood: 'professional', message: 'Legal templates are helpful drafts, but important cases need review.', animationClass: 'robotThinkingTilt', suggestionStrategy: 'category', reaction: 'thinking' },
  { id: 'ecommerce-seller', expression: 'seller boost', pose: 'product card', mood: 'commercial', message: 'Seller tools can improve listings, pricing, SEO, and policies.', animationClass: 'robotGlowPulse', suggestionStrategy: 'category', reaction: 'card' },
];

export const robotAssistantStates: RobotAssistantState[] = stateSeeds;

export const robotAssistantStateById = new Map(robotAssistantStates.map(state => [state.id, state]));

export function getRobotAssistantState(index: number) {
  return robotAssistantStates[Math.abs(index) % robotAssistantStates.length] || robotAssistantStates[0];
}

export function getRobotAssistantStateByStrategy(strategy: RobotSuggestionStrategy, offset = 0) {
  const matches = robotAssistantStates.filter(state => state.suggestionStrategy === strategy);
  return matches[Math.abs(offset) % Math.max(matches.length, 1)] || getRobotAssistantState(offset);
}
