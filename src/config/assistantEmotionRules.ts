/**
 * Assistant Emotion Rules
 * Maps emotions to appropriate facial expressions and body language poses
 */

export type EmotionType =
  | 'happy'
  | 'neutral'
  | 'thinking'
  | 'concerned'
  | 'surprised'
  | 'focused'
  | 'encouraging'
  | 'warning'
  | 'error'
  | 'success'
  | 'confused'
  | 'calm'
  | 'excited'
  | 'helping'
  | 'waiting'
  | 'analytical';

export interface EmotionRule {
  emotion: EmotionType;
  description: string;
  suggestedExpressions: string[];
  suggestedPoses: string[];
  contexts: string[];
  intensity: 'subtle' | 'medium' | 'high';
}

/**
 * Emotion to Expression/Pose mapping rules
 * These help the assistant choose contextually appropriate reactions
 */
export const emotionRules: Record<EmotionType, EmotionRule> = {
  happy: {
    emotion: 'happy',
    description: 'Positive, welcoming, pleased',
    suggestedExpressions: [
      'friendly-smile',
      'big-happy-smile',
      'excited-smile',
      'welcoming-smile',
      'success-smile',
      'proud-smile',
    ],
    suggestedPoses: [
      'friendly-wave',
      'open-arms-welcome',
      'thumbs-up',
      'small-bounce',
      'clap-celebration',
    ],
    contexts: ['greeting', 'success', 'welcome', 'homepage', 'promotion'],
    intensity: 'medium',
  },

  neutral: {
    emotion: 'neutral',
    description: 'Calm, composed, waiting',
    suggestedExpressions: [
      'neutral-calm',
      'soft-smile',
      'helpful-smile',
      'understanding-face',
    ],
    suggestedPoses: [
      'idle-breathing',
      'gentle-floating',
      'lean-back-relaxed',
      'hands-together-polite',
    ],
    contexts: ['idle', 'standby', 'listening'],
    intensity: 'subtle',
  },

  thinking: {
    emotion: 'thinking',
    description: 'Processing, analyzing, considering',
    suggestedExpressions: [
      'thinking-face',
      'deep-thinking',
      'focused-face',
      'analytical-face',
      'detective-face',
    ],
    suggestedPoses: [
      'thinking-hand-on-chin',
      'deep-thinking-pose',
      'typing-pose',
      'reading-document-pose',
      'loading-hand-motion',
    ],
    contexts: ['loading', 'processing', 'searching', 'analyzing'],
    intensity: 'medium',
  },

  concerned: {
    emotion: 'concerned',
    description: 'Worried, uncertain, apologetic',
    suggestedExpressions: [
      'soft-concern',
      'error-concern',
      'warning-concern',
      'apology-face',
      'confused-face',
    ],
    suggestedPoses: [
      'sorry-apology-pose',
      'error-helper-pose',
      'warning-palm',
      'helpful-shrug',
    ],
    contexts: ['error', 'warning', 'no-result', 'validation-error'],
    intensity: 'high',
  },

  surprised: {
    emotion: 'surprised',
    description: 'Amazed, impressed, unexpected',
    suggestedExpressions: [
      'surprised-face',
      'wow-face',
      'amazed-face',
      'impressed-face',
    ],
    suggestedPoses: [
      'wide-alert-eyes',
      'open-arms-welcome',
      'hands-together-polite',
    ],
    contexts: ['new-feature', 'achievement', 'special-event'],
    intensity: 'high',
  },

  focused: {
    emotion: 'focused',
    description: 'Concentrated, attentive, purposeful',
    suggestedExpressions: [
      'focused-face',
      'reading-face',
      'scanning-eyes',
      'narrow-focus-eyes',
      'serious-professional-face',
    ],
    suggestedPoses: [
      'lean-forward-interested',
      'form-focus-pose',
      'magnifying-glass-pose',
      'reading-document-pose',
    ],
    contexts: ['tool-input', 'tool-detail', 'dashboard', 'admin'],
    intensity: 'medium',
  },

  encouraging: {
    emotion: 'encouraging',
    description: 'Motivating, supportive, optimistic',
    suggestedExpressions: [
      'encouraging-face',
      'motivating-face',
      'confident-smile',
      'helpful-smile',
      'try-this-face',
    ],
    suggestedPoses: [
      'come-here-invitation-gesture',
      'presenting-one-hand',
      'thumbs-up',
      'growth-arrow-pose',
    ],
    contexts: ['promotion', 'suggestion', 'tip', 'exploration'],
    intensity: 'medium',
  },

  warning: {
    emotion: 'warning',
    description: 'Alert, cautious, preventive',
    suggestedExpressions: [
      'warning-concern',
      'be-careful-face',
      'important-tip-face',
    ],
    suggestedPoses: [
      'warning-palm',
      'stop-caution-palm',
      'privacy-shield-pose',
      'security-lock-pose',
    ],
    contexts: ['security', 'privacy', 'caution', 'validation'],
    intensity: 'high',
  },

  error: {
    emotion: 'error',
    description: 'Problem, failure, troubleshooting',
    suggestedExpressions: [
      'error-concern',
      'bug-error-helper-face',
      'no-result-face',
      'sorry-apology-face',
    ],
    suggestedPoses: [
      'error-helper-pose',
      'error-recovery-pose',
      'sorry-apology-pose',
    ],
    contexts: ['error-state', 'bug', 'failure', 'recovery'],
    intensity: 'high',
  },

  success: {
    emotion: 'success',
    description: 'Achievement, completion, satisfaction',
    suggestedExpressions: [
      'success-smile',
      'celebration-face',
      'task-completed-face',
      'proud-smile',
    ],
    suggestedPoses: [
      'clap-celebration',
      'small-victory-bounce',
      'thumbs-up',
      'happy-jump',
      'success-badge-pose',
    ],
    contexts: ['success', 'completion', 'achievement', 'download', 'copy'],
    intensity: 'high',
  },

  confused: {
    emotion: 'confused',
    description: 'Uncertain, puzzled, need clarification',
    suggestedExpressions: [
      'confused-face',
      'slight-confusion',
      'curious-look',
      'interested-look',
    ],
    suggestedPoses: [
      'head-tilt-left',
      'head-tilt-right',
      'lean-forward-interested',
      'point-to-tool-card',
    ],
    contexts: ['help', 'clarification', 'search-hover', 'exploration'],
    intensity: 'subtle',
  },

  calm: {
    emotion: 'calm',
    description: 'Relaxed, patient, serene',
    suggestedExpressions: [
      'neutral-calm',
      'calm-closed-eyes',
      'understanding-face',
      'listening-face',
    ],
    suggestedPoses: [
      'idle-breathing',
      'lean-back-relaxed',
      'hands-together-polite',
      'waiting-patiently-pose',
    ],
    contexts: ['idle', 'meditation', 'patience', 'standby'],
    intensity: 'subtle',
  },

  excited: {
    emotion: 'excited',
    description: 'Energetic, enthusiastic, upbeat',
    suggestedExpressions: [
      'excited-smile',
      'celebration-face',
      'explore-more-face',
      'social-media-excited-face',
    ],
    suggestedPoses: [
      'happy-jump',
      'small-victory-bounce',
      'confetti-celebration-pose',
      'thumbs-up',
    ],
    contexts: ['promotion', 'special-event', 'social', 'trending'],
    intensity: 'high',
  },

  helping: {
    emotion: 'helping',
    description: 'Supportive, available, ready to assist',
    suggestedExpressions: [
      'helpful-smile',
      'helpful-shrug',
      'i-can-help-face',
      'understanding-face',
    ],
    suggestedPoses: [
      'presenting-one-hand',
      'come-here-invitation-gesture',
      'open-arms-welcome',
      'point-to-search-bar',
    ],
    contexts: ['help', 'support', 'guidance', 'tool-suggestion'],
    intensity: 'medium',
  },

  waiting: {
    emotion: 'waiting',
    description: 'Patient, anticipating, ready',
    suggestedExpressions: [
      'patient-waiting-face',
      'loading-face',
      'neutral-calm',
      'soft-smile',
    ],
    suggestedPoses: [
      'waiting-patiently-pose',
      'loading-hand-motion',
      'idle-breathing',
      'hands-together-polite',
    ],
    contexts: ['loading', 'processing', 'idle', 'standby'],
    intensity: 'subtle',
  },

  analytical: {
    emotion: 'analytical',
    description: 'Investigative, data-driven, insightful',
    suggestedExpressions: [
      'analytical-face',
      'detective-face',
      'smart-assistant-face',
      'reading-face',
    ],
    suggestedPoses: [
      'magnifying-glass-pose',
      'reading-document-pose',
      'dashboard-stats-pointing',
      'seo-chart-pointing',
    ],
    contexts: ['seo', 'analytics', 'data', 'insights', 'admin'],
    intensity: 'medium',
  },
};

/**
 * Get emotion rule by emotion type
 */
export function getEmotionRule(emotion: EmotionType): EmotionRule {
  return emotionRules[emotion] || emotionRules.neutral;
}

/**
 * Get emotions that match a specific context
 */
export function getEmotionsForContext(context: string): EmotionType[] {
  return Object.entries(emotionRules)
    .filter(([, rule]) => rule.contexts.includes(context))
    .map(([emotion]) => emotion as EmotionType);
}

/**
 * Get random expression from emotion rule
 */
export function getRandomExpressionForEmotion(emotion: EmotionType): string {
  const rule = getEmotionRule(emotion);
  return rule.suggestedExpressions[
    Math.floor(Math.random() * rule.suggestedExpressions.length)
  ];
}

/**
 * Get random pose from emotion rule
 */
export function getRandomPoseForEmotion(emotion: EmotionType): string {
  const rule = getEmotionRule(emotion);
  return rule.suggestedPoses[
    Math.floor(Math.random() * rule.suggestedPoses.length)
  ];
}

/**
 * Map result state to emotion
 */
export function mapResultStateToEmotion(state?: string): EmotionType {
  switch (state) {
    case 'success':
    case 'completed':
      return 'success';
    case 'error':
    case 'failed':
      return 'error';
    case 'warning':
      return 'warning';
    case 'loading':
    case 'processing':
      return 'thinking';
    default:
      return 'neutral';
  }
}

/**
 * Get emotion intensity level
 */
export function getEmotionIntensity(emotion: EmotionType): 'subtle' | 'medium' | 'high' {
  return getEmotionRule(emotion).intensity;
}

export default emotionRules;
