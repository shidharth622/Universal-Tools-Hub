export type LogoVariant =
  | 'main'
  | 'header'
  | 'footer'
  | 'sidebar'
  | 'admin'
  | 'auth'
  | 'dashboard'
  | 'loading'
  | 'watermark'
  | 'assistant-kartik'
  | 'assistant-krishna';

export type LogoTheme = 'light' | 'dark' | 'auto';

export type BrandImagePath = string | null;

type ThemeLogoSet = {
  light: BrandImagePath;
  dark: BrandImagePath;
  mobile?: BrandImagePath;
  collapsed?: BrandImagePath;
  main?: BrandImagePath;
  icon?: BrandImagePath;
  login?: BrandImagePath;
  register?: BrandImagePath;
  spinnerLogo?: BrandImagePath;
};

export const brandAssets = {
  siteName: 'Universal Tools Hub',
  shortName: 'UTH',

  // Existing project asset. Replace or extend these paths from VS Code.
  logos: {
    main: '/logo.png',
    light: '/logo.png',
    dark: '/logo.png',
    icon: '/logo.png',
    mark: '/logo.png',
    horizontal: '/logo.png',
    vertical: '/logo.png',

    header: {
      light: '/logo.png',
      dark: '/logo.png',
      mobile: '/logo.png',
    },

    footer: {
      light: '/logo.png',
      dark: '/logo.png',
    },

    sidebar: {
      light: '/logo.png',
      dark: '/logo.png',
      collapsed: '/logo.png',
    },

    admin: {
      main: '/logo.png',
      icon: '/logo.png',
    },

    auth: {
      login: '/logo.png',
      register: '/logo.png',
    },

    dashboard: {
      main: '/logo.png',
    },

    loading: {
      spinnerLogo: '/logo.png',
    },

    watermark: {
      main: '/logo.png',
    },

    assistant: {
      // No dedicated assistant avatar image files exist yet.
      // Add paths here later, for example "/brand/assistant/kartik-avatar.svg".
      kartik: null,
      krishna: null,
    },
  },

  icons: {
    favicon: '/logo.png',
    faviconSvg: null,
    appleTouchIcon: '/logo.png',
    pwa192: '/logo.png',
    pwa512: '/logo.png',
    appIcon: '/logo.png',
  },

  social: {
    ogImage: '/logo.png',
    twitterImage: '/logo.png',
  },

  documents: {
    receiptLogo: '/logo.png',
    invoiceLogo: '/logo.png',
    pdfLogo: '/logo.png',
    emailLogo: '/logo.png',
  },

  alt: {
    mainLogo: 'Universal Tools Hub Logo',
    headerLogo: 'Universal Tools Hub',
    footerLogo: 'Universal Tools Hub',
    sidebarLogo: 'Universal Tools Hub',
    adminLogo: 'Admin Logo',
    authLogo: 'Universal Tools Hub account logo',
    dashboardLogo: 'Universal Tools Hub dashboard logo',
    loadingLogo: 'Universal Tools Hub loading logo',
    watermarkLogo: 'Universal Tools Hub watermark logo',
    assistantKartik: 'Kartik AI Assistant',
    assistantKrishna: 'Krishna AI Assistant',
  },
} as const;

const logoAltByVariant: Record<LogoVariant, string> = {
  main: brandAssets.alt.mainLogo,
  header: brandAssets.alt.headerLogo,
  footer: brandAssets.alt.footerLogo,
  sidebar: brandAssets.alt.sidebarLogo,
  admin: brandAssets.alt.adminLogo,
  auth: brandAssets.alt.authLogo,
  dashboard: brandAssets.alt.dashboardLogo,
  loading: brandAssets.alt.loadingLogo,
  watermark: brandAssets.alt.watermarkLogo,
  'assistant-kartik': brandAssets.alt.assistantKartik,
  'assistant-krishna': brandAssets.alt.assistantKrishna,
};

const logoFallbackByVariant: Record<LogoVariant, string> = {
  main: brandAssets.shortName,
  header: brandAssets.shortName,
  footer: brandAssets.shortName,
  sidebar: brandAssets.shortName,
  admin: 'A',
  auth: brandAssets.shortName,
  dashboard: brandAssets.shortName,
  loading: brandAssets.shortName,
  watermark: brandAssets.shortName,
  'assistant-kartik': 'K',
  'assistant-krishna': 'Kr',
};

function fromThemeSet(set: ThemeLogoSet, theme: Exclude<LogoTheme, 'auto'>): BrandImagePath {
  return theme === 'dark'
    ? set.dark || set.light || set.main || set.icon || null
    : set.light || set.dark || set.main || set.icon || null;
}

export function getLogo(variant: LogoVariant = 'main', theme: LogoTheme = 'light'): BrandImagePath {
  const resolvedTheme: Exclude<LogoTheme, 'auto'> = theme === 'dark' ? 'dark' : 'light';

  switch (variant) {
    case 'header':
      return fromThemeSet(brandAssets.logos.header, resolvedTheme);
    case 'footer':
      return fromThemeSet(brandAssets.logos.footer, resolvedTheme);
    case 'sidebar':
      return fromThemeSet(brandAssets.logos.sidebar, resolvedTheme);
    case 'admin':
      return brandAssets.logos.admin.main || brandAssets.logos.admin.icon;
    case 'auth':
      return brandAssets.logos.auth.login || brandAssets.logos.auth.register;
    case 'dashboard':
      return brandAssets.logos.dashboard.main;
    case 'loading':
      return brandAssets.logos.loading.spinnerLogo;
    case 'watermark':
      return brandAssets.logos.watermark.main;
    case 'assistant-kartik':
      return brandAssets.logos.assistant.kartik;
    case 'assistant-krishna':
      return brandAssets.logos.assistant.krishna;
    case 'main':
    default:
      return resolvedTheme === 'dark' ? brandAssets.logos.dark || brandAssets.logos.main : brandAssets.logos.light || brandAssets.logos.main;
  }
}

export function getLogoAlt(variant: LogoVariant = 'main') {
  return logoAltByVariant[variant] || brandAssets.alt.mainLogo;
}

export function getLogoFallbackText(variant: LogoVariant = 'main') {
  return logoFallbackByVariant[variant] || brandAssets.shortName;
}

export function getFavicon() {
  return brandAssets.icons.favicon;
}

export function getSocialImage(type: 'og' | 'twitter' = 'og') {
  return type === 'twitter' ? brandAssets.social.twitterImage : brandAssets.social.ogImage;
}

export function getDocumentLogo(type: keyof typeof brandAssets.documents = 'pdfLogo') {
  return brandAssets.documents[type];
}
