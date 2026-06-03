export type RobotMascotVariant = 'hero' | 'floating' | 'inline';
export type RobotMascotPerformanceMode = 'auto' | 'light' | 'full';

export const robotMascotConfig = {
  enabled: true,
  useSpline: false,
  // Add your Spline scene URL here.
  splineSceneUrl: '',
  showSpeechBubble: true,
  performanceMode: 'auto' as RobotMascotPerformanceMode,
};

export const robotMascotMessages = {
  idle: [
    'Need help finding a tool?',
    'Try AI, PDF, SEO, Image or Banking tools',
    'Click a card to start',
  ],
  firstLoad: 'Need help finding a tool?',
  search: 'Search any tool here',
  category: 'Tap a category to explore tools',
  toolCard: 'Click a card to start',
  cta: 'Open the full catalog when you are ready',
  tap: 'I am watching your next move',
};
