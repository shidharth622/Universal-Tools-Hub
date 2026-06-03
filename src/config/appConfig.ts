import { brandAssets } from './brandAssets';

export const appConfig = {
  name: brandAssets.siteName,
  tagline: 'A premium local-first tools platform for creators, businesses, developers, and everyday workflows.',
  heroTitle: 'Your AI-ready command center for online tools',
  heroSubtitle:
    'Find tools faster, run real local calculators and generators, export useful results, and connect backend APIs only where live data is truly required.',
  defaultSeoImage: brandAssets.social.ogImage,
  managementFiles: {
    brandAssets: 'src/config/brandAssets.ts',
    appConfig: 'src/config/appConfig.ts',
    tools: 'src/data/tools.ts',
    assistantProfiles: 'src/data/assistantProfiles.ts',
    assistantPrompts: 'src/data/assistantSuggestedPrompts.ts',
  },
  apiReadiness: {
    liveDataMessage: 'Live data requires backend/API integration. No fake live result is shown.',
    frontendSecretRule: 'Frontend must call backend endpoints only. Secret keys belong in backend environment files.',
  },
} as const;

export type AppConfig = typeof appConfig;
