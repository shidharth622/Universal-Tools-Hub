import { useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
import { blogPosts, categories, tools } from '../data/tools';
import { bankingPaymentCategoryFaqs } from '../data/bankingPaymentData';
import { imageGenerationCategoryFaqs } from '../data/imageGenerationData';
import { videoGenerationCategoryFaqs } from '../data/videoGenerationData';
import { globalLanguages } from '../data/languages';
import { getSocialImage } from '../config/brandAssets';
import { absoluteUrl, buildProgrammaticSeo, buildToolSeo, categoryUrl, getSiteUrl, pageUrl, SITE_NAME, toolUrl } from './seoUtils';
import { getProgrammaticPage } from './programmaticSeo';
import { getToolSeoProfile } from './toolSeoRegistry';

type MetaData = {
  title: string;
  description: string;
  keywords: string[];
  canonical: string;
  robots?: string;
  image?: string;
  type?: string;
};

const PRIVATE_OR_UTILITY_PAGES = new Set(['login', 'signup', 'forgot-password', 'dashboard', 'profile', 'settings', 'admin', 'admin-ai-assistant', 'admin-brand-assets', 'admin-global-settings', 'admin-localization', 'admin-currency-settings', 'search', 'maintenance', 'error', 'notfound']);

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

function upsertJsonLd(id: string, data: object) {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.id = id;
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

function removeJsonLd(id: string) {
  document.getElementById(id)?.remove();
}

function metaForPage(
  activePage: string,
  activeToolId: string | null,
  activeCategoryId: string | null,
  activeSeoSlug: string | null,
  catalogTools: typeof tools = tools,
  catalogCategories: typeof categories = categories,
  seoSettings: Record<string, unknown> = {},
): MetaData {
  const tools = catalogTools;
  const categories = catalogCategories;
  const image = absoluteUrl(getSocialImage('og'));
  if (activePage === 'tool' && activeToolId) {
    const tool = tools.find(t => t.id === activeToolId);
    if (tool) {
      const seo = buildToolSeo(tool);
      return { ...seo, canonical: absoluteUrl(toolUrl(tool)), image, type: 'website' };
    }
  }
  if (activePage === 'category' && activeCategoryId) {
    const category = categories.find(c => c.id === activeCategoryId);
    if (category) {
      if (category.id === 'video-generation-editing-tools') {
        return {
          title: 'Video Generation & Editing Tools - Free AI Video Prompt and Script Tools',
          description: 'Use free video generation and editing tools to create AI video prompts, reels scripts, YouTube Shorts scripts, product video prompts, ad scripts, storyboards, shot lists, captions, subtitles, video SEO, and video calculators.',
          keywords: ['video generation tools', 'AI video prompt generator', 'video script generator', 'YouTube Shorts script generator', 'Instagram Reels script generator', 'TikTok script generator', 'storyboard generator', 'shot list generator', 'video caption generator', 'SRT generator', 'video SEO checklist', 'video bitrate calculator'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'image-generation-tools') {
        return {
          title: 'Image Generation Tools - Free AI Image Prompt Generators',
          description: 'Use free image generation tools to create AI image prompts, product photo prompts, 3D render prompts, logo prompts, thumbnail prompts, ad creative prompts, wedding image prompts, negative prompts, aspect ratio guides, and bulk image prompts.',
          keywords: ['image generation tools', 'AI image prompt generator', 'product image prompt', 'logo prompt generator', 'YouTube thumbnail prompt', 'ad creative prompt', 'negative prompt generator', 'image aspect ratio guide', 'bulk image prompt generator'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'banking-payment-tools') {
        return {
          title: 'Banking & Payment Tools - Free IFSC, UPI, EMI and Finance Tools',
          description: 'Use free banking and payment tools to find IFSC codes, validate UPI IDs, generate UPI payment links, create UPI QR codes, calculate EMI, FD, RD, SIP, bank charges, receipts, and split payments.',
          keywords: ['banking tools', 'payment tools', 'IFSC code finder', 'IFSC validator', 'bank details from IFSC', 'UPI ID validator', 'UPI payment link generator', 'UPI QR code generator', 'EMI calculator', 'FD calculator', 'RD calculator', 'payment receipt generator'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'recipe-food-tools') {
        return {
          title: 'Recipe & Food Tools - Free Online Cooking Calculators',
          description: 'Use free online recipe and food tools for ingredient conversion, calorie calculation, meal planning, grocery lists, recipe cost calculation, kitchen inventory, and more.',
          keywords: ['recipe tools', 'food tools', 'cooking calculators', 'meal planner', 'grocery list generator', 'ingredient converter', 'tiffin ideas', 'baking converter'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'resume-career-tools') {
        return {
          title: 'Resume & Career Tools - Free Online Job and Resume Tools',
          description: 'Use free resume and career tools to build resumes, CVs, cover letters, LinkedIn profiles, ATS reports, interview answers, job applications, and career plans.',
          keywords: ['resume builder', 'cv maker', 'cover letter generator', 'ats resume checker', 'linkedin headline generator', 'interview questions', 'job application email', 'job tracker', 'career tools'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'business-startup-tools') {
        return {
          title: 'Business & Startup Tools - Free Online Founder Tools',
          description: 'Use free business and startup tools to create business plans, pitch decks, invoices, pricing calculators, profit calculators, SWOT analysis, marketing plans, startup checklists, and more.',
          keywords: ['business tools', 'startup tools', 'business plan generator', 'startup idea generator', 'invoice generator', 'profit margin calculator', 'break-even calculator', 'pitch deck generator', 'marketing plan generator', 'business name generator'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'legal-document-tools') {
        return {
          title: 'Legal Document Tools - Free Online Legal Templates and Generators',
          description: 'Create free legal document templates including privacy policies, terms and conditions, refund policies, NDAs, rent agreements, freelance contracts, business agreements, employment letters, and legal notice drafts.',
          keywords: ['legal document generator', 'privacy policy generator', 'terms and conditions generator', 'nda generator', 'rent agreement generator', 'freelance contract generator', 'legal notice generator', 'contract template', 'website policy generator'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'ecommerce-seller-tools') {
        return {
          title: 'E-commerce Seller Tools - Free Online Store and Marketplace Tools',
          description: 'Use free e-commerce seller tools to create product listings, product titles, descriptions, SEO tags, profit calculations, pricing, shipping estimates, review replies, policies, checklists, and seller invoices.',
          keywords: ['ecommerce seller tools', 'product description generator', 'product title generator', 'product seo generator', 'ecommerce profit calculator', 'dropshipping profit calculator', 'shipping cost calculator', 'amazon listing generator', 'shopify product description generator', 'review response generator', 'seller invoice generator'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'real-estate-tools') {
        return {
          title: 'Real Estate Tools - Free Property Calculators and Home Tools',
          description: 'Use free real estate tools to calculate home loan EMI, mortgage payments, rent vs buy, property ROI, rental yield, construction cost, stamp duty estimates, area conversions, brokerage, rent receipts, and property checklists.',
          keywords: ['real estate tools', 'home loan EMI calculator', 'mortgage calculator', 'rent vs buy calculator', 'property ROI calculator', 'rental yield calculator', 'construction cost calculator', 'stamp duty calculator', 'area converter', 'rent receipt generator', 'property inspection checklist'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'marketing-tools') {
        return {
          title: 'Marketing Tools - Free Online Campaign and Growth Tools',
          description: 'Use free marketing tools to create ad copy, campaign plans, landing page copy, email campaigns, CTAs, buyer personas, content calendars, UTM links, and marketing performance calculators.',
          keywords: ['marketing tools', 'ad copy generator', 'marketing plan generator', 'Google ads headline generator', 'Facebook ads copy generator', 'landing page copy generator', 'email subject line generator', 'buyer persona generator', 'content calendar generator', 'UTM builder', 'ROAS calculator', 'CPA calculator'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'wedding-invitation-tools') {
        return {
          title: 'Wedding & Invitation Tools - Free Online Marriage Planning Tools',
          description: 'Use free wedding and invitation tools to create wedding invitation text, RSVP forms, guest lists, wedding budgets, event schedules, hashtags, QR codes, thank-you messages, checklists, and wedding website content.',
          keywords: ['wedding tools', 'invitation tools', 'wedding invitation text generator', 'wedding card content generator', 'RSVP form generator', 'guest list manager', 'wedding budget calculator', 'wedding hashtag generator', 'wedding website content', 'wedding checklist', 'marriage invitation'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'travel-tools') {
        return {
          title: 'Travel Tools - Free Trip Planners, Budget Calculators and Checklists',
          description: 'Use free travel tools to calculate trip budgets, create itineraries, generate packing lists, split travel expenses, prepare visa documents, plan road trips, honeymoon trips, family vacations, and travel checklists.',
          keywords: ['travel tools', 'trip budget calculator', 'travel itinerary planner', 'packing list generator', 'fuel cost calculator', 'road trip cost calculator', 'travel expense splitter', 'visa document checklist', 'honeymoon planner', 'hotel checklist', 'travel planner'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      if (category.id === 'domain-hosting-tools') {
        return {
          title: 'Domain & Hosting Tools - Free DNS, SSL, WHOIS and Hosting Tools',
          description: 'Use free domain and hosting tools to generate domain names, check DNS setup, plan hosting costs, create SPF/DMARC records, prepare website migrations, estimate bandwidth, and launch websites.',
          keywords: ['domain tools', 'hosting tools', 'DNS lookup', 'WHOIS lookup', 'SSL checker', 'domain name generator', 'domain availability checker', 'uptime checker', 'SPF generator', 'DMARC generator', 'hosting cost calculator', 'website migration checklist'],
          canonical: absoluteUrl(categoryUrl(category.id)),
          image,
          type: 'website',
        };
      }
      return {
        title: `${category.name} Tools - Free Online ${category.name} Utilities 2026`,
        description: `${category.description}. Explore free ${category.name.toLowerCase()} tools, generators, calculators, and templates in one fast online toolkit.`,
        keywords: [`${category.name.toLowerCase()} tools`, `free ${category.name.toLowerCase()} tools`, 'online tools', category.id],
        canonical: absoluteUrl(categoryUrl(category.id)),
        image,
        type: 'website',
      };
    }
  }
  if (activePage === 'seo' && activeSeoSlug) {
    const page = getProgrammaticPage(activeSeoSlug);
    if (page) {
      const seo = buildProgrammaticSeo(page);
      return { ...seo, canonical: absoluteUrl(`/${page.slug}`), image, type: 'article' };
    }
  }
  const map: Record<string, MetaData> = {
    home: {
      title: typeof seoSettings.defaultTitle === 'string' ? seoSettings.defaultTitle : 'Universal Tools Hub - 100+ Free AI, Social Media, PDF & Calculator Tools',
      description: typeof seoSettings.defaultDescription === 'string' ? seoSettings.defaultDescription : 'Use 100+ free online tools for Instagram, YouTube, TikTok, AI writing, PDFs, images, SEO, calculators, currencies, and developer workflows.',
      keywords: Array.isArray(seoSettings.defaultKeywords) ? seoSettings.defaultKeywords.map(String) : ['free online tools', 'ai tools', 'social media tools', 'calculator tools', 'pdf tools'],
      canonical: absoluteUrl('/'),
      image,
      type: 'website',
    },
    tools: {
      title: 'All Free Online Tools - AI, Social Media, PDF, SEO & Calculators',
      description: 'Browse every free tool on Universal Tools Hub. Find AI generators, Instagram tools, YouTube tools, PDF tools, calculators, SEO utilities, and more.',
      keywords: ['all online tools', 'free tools list', 'ai generators', 'social media tools'],
      canonical: absoluteUrl('/tools'),
      image,
      type: 'website',
    },
    trending: {
      title: 'Trending Free Online Tools 2026 - Most Popular Generators & Calculators',
      description: 'Discover trending tools for creators, marketers, students, developers, and business owners. Fast, free, and mobile-friendly.',
      keywords: ['trending tools', 'popular online tools', 'best free tools 2026'],
      canonical: absoluteUrl('/trending'),
      image,
      type: 'website',
    },
    new: {
      title: 'New Free Online Tools 2026 - Latest AI & Utility Tools',
      description: 'Explore newly launched tools for AI content, social media growth, PDFs, images, SEO, finance, education, and productivity.',
      keywords: ['new online tools', 'latest ai tools', 'new free tools'],
      canonical: absoluteUrl('/new'),
      image,
      type: 'website',
    },
    blog: {
      title: 'Growth Blog - Instagram SEO, YouTube Growth, TikTok & AI Tools',
      description: 'Actionable guides for social media growth, AI content creation, YouTube SEO, Instagram optimization, and useful online tools.',
      keywords: ['social media growth blog', 'youtube seo', 'instagram growth', 'ai content tips'],
      canonical: absoluteUrl('/blog'),
      image,
      type: 'blog',
    },
    help: {
      title: 'Help Center - Universal Tools Hub Support',
      description: 'Visit the Help Center for premium support, billing questions, usage guides, and technical troubleshooting.',
      keywords: ['help center', 'support', 'billing help', 'online tools support'],
      canonical: absoluteUrl('/help'),
      image,
      type: 'website',
    },
    'ai-assistant': {
      title: 'AI Assistant - Use Website Tools with Smart Voice Assistant',
      description: 'Use the AI assistant to find tools, calculate results, generate prompts, create content, plan tasks, and get voice-powered help across the website.',
      keywords: ['AI assistant', 'website assistant', 'voice assistant', 'tools assistant', 'AI chatbot', 'Jarvis assistant', 'Alexa style assistant', 'tool calling AI', 'productivity assistant', 'AI tools website'],
      canonical: absoluteUrl('/ai-assistant'),
      image,
      type: 'website',
    },
    premium: {
      title: 'Premium Plans - Ad-Free AI & Online Tools Pricing',
      description: 'Compare Free and Pro plans for Universal Tools Hub. Remove ads, skip copy/download ad gates, manage billing, and view invoices.',
      keywords: ['premium tools pricing', 'ad free online tools', 'ai tools subscription', 'remove ads plan'],
      canonical: absoluteUrl('/premium'),
      image,
      type: 'website',
    },
    search: {
      title: 'Tool Search Results - Universal Tools Hub',
      description: 'Search tool names, categories, and keywords across the Universal Tools Hub catalog.',
      keywords: ['tool search', 'search online tools', 'tool finder'],
      canonical: absoluteUrl('/search'),
      image,
      type: 'website',
      robots: 'noindex, follow',
    },
    about: {
      title: 'About Universal Tools Hub - Free Online Tools for Everyone',
      description: 'Learn about Universal Tools Hub, our editorial standards, privacy-first browser tools, and mission to make useful utilities available globally.',
      keywords: ['about universal tools hub', 'free online tools company'],
      canonical: absoluteUrl('/about'),
      image,
      type: 'website',
    },
    contact: {
      title: 'Contact Universal Tools Hub - Support, Bugs & Partnerships',
      description: 'Contact Universal Tools Hub for support, bug reports, partnerships, advertising, and feature requests.',
      keywords: ['contact universal tools hub', 'tools support'],
      canonical: absoluteUrl('/contact'),
      image,
      type: 'website',
    },
    privacy: {
      title: 'Privacy Policy - Universal Tools Hub',
      description: 'Read how Universal Tools Hub handles local browser data, ads, analytics, and privacy for free online tools.',
      keywords: ['privacy policy', 'tool website privacy'],
      canonical: absoluteUrl('/privacy'),
      image,
      type: 'website',
    },
    terms: {
      title: 'Terms of Service - Universal Tools Hub',
      description: 'Review the terms for using Universal Tools Hub free online tools, calculators, generators, and utilities.',
      keywords: ['terms of service', 'online tools terms'],
      canonical: absoluteUrl('/terms'),
      image,
      type: 'website',
    },
    adpolicy: {
      title: 'Advertising Policy - Universal Tools Hub',
      description: 'Learn how ads support the free plan and how Premium users get an ad-free experience.',
      keywords: ['advertising policy', 'ads on free tools'],
      canonical: absoluteUrl('/adpolicy'),
      image,
      type: 'website',
    },
    refund: {
      title: 'Refund Policy - Universal Tools Hub',
      description: 'Review refund eligibility, billing support, duplicate payment handling, and subscription refund requests.',
      keywords: ['refund policy', 'subscription refund', 'billing support'],
      canonical: absoluteUrl('/refund'),
      image,
      type: 'website',
    },
    cookies: {
      title: 'Cookie Policy - Universal Tools Hub',
      description: 'Understand cookies, browser storage, analytics, ads, and privacy controls on Universal Tools Hub.',
      keywords: ['cookie policy', 'browser storage', 'analytics cookies'],
      canonical: absoluteUrl('/cookies'),
      image,
      type: 'website',
    },
    disclaimer: {
      title: 'Disclaimer - Universal Tools Hub',
      description: 'Read the general website, calculator, AI, legal, finance, and informational disclaimers for Universal Tools Hub.',
      keywords: ['website disclaimer', 'tool disclaimer', 'finance disclaimer'],
      canonical: absoluteUrl('/disclaimer'),
      image,
      type: 'website',
    },
    maintenance: {
      title: 'Scheduled Maintenance - Universal Tools Hub',
      description: 'Universal Tools Hub is temporarily under maintenance while we improve stability, performance, and security.',
      keywords: ['maintenance', 'site maintenance', 'scheduled downtime'],
      canonical: absoluteUrl('/maintenance'),
      image,
      type: 'website',
      robots: 'noindex, follow',
    },
    error: {
      title: 'Server Error - Universal Tools Hub',
      description: 'A temporary error prevented this page from loading correctly. Please refresh or return to the homepage.',
      keywords: ['server error', 'temporary error', 'tool website error'],
      canonical: absoluteUrl('/error'),
      image,
      type: 'website',
      robots: 'noindex, follow',
    },
    notfound: {
      title: '404 Not Found - Universal Tools Hub',
      description: 'The page you are looking for does not exist. Return to the homepage or explore free tools.',
      keywords: ['404', 'page not found', 'free tools'],
      canonical: absoluteUrl('/404'),
      image,
      type: 'website',
      robots: 'noindex, follow',
    },
  };
  return map[activePage] || map.home;
}

export default function SEOManager() {
  const { activePage, activeToolId, activeCategoryId, activeSeoSlug, language, locale, currency } = useApp();
  const {
    publicTools: tools,
    publicCategories: categories,
    publicBlogPosts: blogPosts,
    seoSettings,
  } = usePublicData();

  const meta = useMemo(
    () => metaForPage(activePage, activeToolId, activeCategoryId, activeSeoSlug, tools, categories, seoSettings),
    [activeCategoryId, activePage, activeSeoSlug, activeToolId, categories, seoSettings, tools],
  );

  useEffect(() => {
    document.title = meta.title;
    setMeta('name', 'description', meta.description);
    setMeta('name', 'keywords', meta.keywords.join(', '));
    setMeta('name', 'robots', meta.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    setMeta('name', 'author', SITE_NAME);
    const searchConsoleVerification = ((import.meta as any).env?.VITE_GOOGLE_SITE_VERIFICATION as string | undefined)?.trim();
    if (searchConsoleVerification) {
      setMeta('name', 'google-site-verification', searchConsoleVerification);
    }
    setMeta('property', 'og:type', meta.type || 'website');
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', meta.canonical);
    setMeta('property', 'og:image', meta.image || absoluteUrl(getSocialImage('og')));
    setMeta('property', 'og:site_name', SITE_NAME);
    setMeta('property', 'og:locale', locale.replace('-', '_'));
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setMeta('name', 'twitter:image', meta.image || absoluteUrl(getSocialImage('twitter')));
    setLink('canonical', meta.canonical);

    globalLanguages.filter(item => item.enabled).forEach(lang => {
      setLink('alternate', meta.canonical, lang.locale);
    });
    setLink('alternate', meta.canonical, 'x-default');

    const siteUrl = getSiteUrl();
    upsertJsonLd('schema-website', {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: siteUrl,
      inLanguage: language,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/tools?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    });
    upsertJsonLd('schema-organization', {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_NAME,
      url: siteUrl,
      logo: absoluteUrl(getSocialImage('og')),
      contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', email: 'hello@universaltoolshub.com' }],
    });

    const breadcrumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl }];
    if (PRIVATE_OR_UTILITY_PAGES.has(activePage) || activePage.startsWith('admin')) {
      setMeta('name', 'robots', meta.robots || 'noindex, follow');
    }
    if (activePage === 'tool' && activeToolId) {
      const tool = tools.find(t => t.id === activeToolId);
      const category = tool ? categories.find(c => c.id === tool.category) : undefined;
      if (tool && category) {
        const profile = getToolSeoProfile(tool);
        breadcrumbs.push({ '@type': 'ListItem', position: 2, name: category.name, item: absoluteUrl(categoryUrl(category.id)) });
        breadcrumbs.push({ '@type': 'ListItem', position: 3, name: tool.name, item: absoluteUrl(toolUrl(tool)) });
        upsertJsonLd('schema-software', {
          ...(profile?.schema || {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: tool.name,
            applicationCategory: 'WebApplication',
            operatingSystem: 'Any',
            url: absoluteUrl(toolUrl(tool)),
            description: tool.description,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          }),
        });
        upsertJsonLd('schema-faq', {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: (profile?.faqs || []).map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        });
      }
    } else {
      removeJsonLd('schema-software');
      removeJsonLd('schema-faq');
    }
    if (activePage === 'ai-assistant') {
      upsertJsonLd('schema-software', {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'AI Assistant',
        applicationCategory: 'ProductivityApplication',
        operatingSystem: 'Any',
        url: absoluteUrl('/ai-assistant'),
        description: 'Voice-ready website assistant for local tool execution, content generation, prompt generation, planning, and guided website help.',
        inLanguage: locale,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      });
      upsertJsonLd('schema-faq', {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          ['What is the AI Assistant?', 'The AI Assistant helps users find tools, execute supported local tools, generate content, create prompts, plan tasks, and get guided help across the website.'],
          ['Can the assistant use website tools?', 'Yes. It can use supported local tools and shows honest setup notices for API-required tools.'],
          ['Can I use voice commands?', 'Yes, push-to-talk voice input works in browsers that support the Web Speech API.'],
          ['Can I switch assistant profiles?', 'Yes. Kartik and Krishna are included by default, and more profiles can be added later.'],
          ['Is my data safe?', 'Preferences are saved locally in the browser, and the assistant refuses sensitive inputs such as OTP, PIN, CVV, passwords, private keys, and API keys.'],
          ['Does it work without AI API?', 'Yes. Local tool helper mode works without an AI backend. Open-ended AI chat requires backend/API keys.'],
          ['Can it perform banking or live data tasks?', 'Local calculators and format validators work, but live banking, weather, map, currency, and similar data require backend/API integration.'],
        ].map(([question, answer]) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      });
      breadcrumbs.push({ '@type': 'ListItem', position: 2, name: 'AI Assistant', item: absoluteUrl('/ai-assistant') });
    }
    if (activePage === 'category' && activeCategoryId) {
      const category = categories.find(c => c.id === activeCategoryId);
      if (category) {
        breadcrumbs.push({ '@type': 'ListItem', position: 2, name: category.name, item: absoluteUrl(categoryUrl(category.id)) });
      }
      if (activeCategoryId === 'banking-payment-tools') {
        upsertJsonLd('schema-software', {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Banking & Payment Tools',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'Any',
          url: absoluteUrl(categoryUrl(activeCategoryId)),
          description: 'Free IFSC, UPI, EMI, FD, RD, bank charges, receipt, and safe payment helper tools.',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        });
        upsertJsonLd('schema-faq', {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: bankingPaymentCategoryFaqs.map(([question, answer]) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        });
      }
      if (activeCategoryId === 'video-generation-editing-tools') {
        upsertJsonLd('schema-software', {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Video Generation & Editing Tools',
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Any',
          url: absoluteUrl(categoryUrl(activeCategoryId)),
          description: 'Free AI video prompt generators, video script tools, storyboards, shot lists, captions, subtitles, video SEO checklists, and video calculators.',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        });
        upsertJsonLd('schema-faq', {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: videoGenerationCategoryFaqs.map(([question, answer]) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        });
      }
      if (activeCategoryId === 'image-generation-tools') {
        upsertJsonLd('schema-software', {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Image Generation Tools',
          applicationCategory: 'DesignApplication',
          operatingSystem: 'Any',
          url: absoluteUrl(categoryUrl(activeCategoryId)),
          description: 'Free AI image prompt generators, negative prompt tools, aspect ratio guides, image size calculators, prompt library, and bulk prompt generation tools.',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        });
        upsertJsonLd('schema-faq', {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: imageGenerationCategoryFaqs.map(([question, answer]) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        });
      }
    }
    if (activePage === 'seo' && activeSeoSlug) {
      const page = getProgrammaticPage(activeSeoSlug);
      if (page) {
        breadcrumbs.push({ '@type': 'ListItem', position: 2, name: page.platform, item: absoluteUrl(`/category/${page.platform}`) });
        breadcrumbs.push({ '@type': 'ListItem', position: 3, name: page.title, item: absoluteUrl(`/${page.slug}`) });
        upsertJsonLd('schema-article', {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: page.title,
          description: page.description,
          author: { '@type': 'Organization', name: SITE_NAME },
          publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: absoluteUrl(getSocialImage('og')) } },
          mainEntityOfPage: absoluteUrl(`/${page.slug}`),
        });
      }
    } else {
      removeJsonLd('schema-article');
    }
    if (activePage === 'blog') {
      upsertJsonLd('schema-blog', {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: `${SITE_NAME} Growth Blog`,
        blogPost: blogPosts.map(post => ({ '@type': 'BlogPosting', headline: post.title, datePublished: post.date, description: post.excerpt })),
      });
    } else {
      removeJsonLd('schema-blog');
    }
    upsertJsonLd('schema-breadcrumbs', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs,
    });
  }, [activePage, activeToolId, activeCategoryId, activeSeoSlug, language, locale, currency, meta, tools, categories, blogPosts]);

  return null;
}
