# Universal Tools Hub - Setup Guide

Ye project ready hai. Aapko VS Code me sirf API keys, AdSense ID, Stripe keys aur price IDs manually add karne hain.

## 1. Install aur run

```bash
npm install
npm run dev
```

Build ke liye:

```bash
npm run build
```

## 2. Environment file banaye

Project root me `.env` file banaye, same folder jaha `package.json` hai.

```env
VITE_ADSENSE_ID=ca-pub-XXXXXXXXXXXXXXXX
VITE_EXCHANGE_RATE_API_KEY=YOUR_EXCHANGE_RATE_API_KEY
VITE_YOUTUBE_API_KEY=YOUR_YOUTUBE_API_KEY
VITE_API_BASE_URL=
VITE_SITE_URL=https://yourdomain.com
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
VITE_ENABLE_ADMIN_PANEL=false
VITE_ADMIN_PANEL_PIN=
VITE_PREMIUM_MONTHLY_USD=4.99
VITE_PREMIUM_YEARLY_USD=39.99

AI_PROVIDER=gemini
GEMINI_API_KEY=AIza_xxxxx
GEMINI_MODEL=gemini-3.5-flash
GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta
AI_ENABLE_WEB_SEARCH=false

STRIPE_SECRET_KEY=sk_live_or_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
STRIPE_AUTOMATIC_TAX=false
STRIPE_USE_PRICE_IDS=false
STRIPE_PRICE_ID_MONTHLY=price_xxxxx_monthly
STRIPE_PRICE_ID_YEARLY=price_xxxxx_yearly
RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxx
PAYPAL_CLIENT_ID=xxxxx
PAYPAL_CLIENT_SECRET=xxxxx
PAYPAL_WEBHOOK_ID=xxxxx
PAYPAL_MODE=sandbox
```

Local Vite me frontend keys `VITE_` se start honi chahiye. Stripe secret key frontend me kabhi mat dikhaye; ye sirf server/API environment me set karein.

## 2A. Language and currency system

Language dropdown ab 2 layers use karta hai:

1. Built-in UI translations for common navigation/buttons.
2. Full-page auto translation for hardcoded text, tool names, SEO content, and pricing text.

Important:

- Full-page translation Google Translate script se hoti hai, isliye live internet required hai.
- SEO canonical pages English base par rahenge; user-facing page selected language me translate hota hai.
- Currency dropdown selected currency me Premium plan prices dikhata hai.
- Premium price base USD env se set hota hai:

```env
VITE_PREMIUM_MONTHLY_USD=4.99
VITE_PREMIUM_YEARLY_USD=39.99
```

## 3. Google AdSense setup

1. AdSense open karein: https://adsense.google.com
2. Publisher ID copy karein, format `ca-pub-1234567890123456`.
3. `.env` me add karein:

```env
VITE_ADSENSE_ID=ca-pub-1234567890123456
```

4. `index.html` me AdSense script ke `client=ca-pub-XXXXXXXXXXXXXXXX` ko apni ID se replace karein.
5. Ad units banakar slots replace karein:
   - `src/tools/ToolRouter.tsx`: top slot `1111111111`, bottom slot `2222222222`
   - `src/components/DownloadGateModal.tsx`: download/copy ad slot `3333333333`
   - `src/App.tsx`: sticky bottom slot `9999999999`

Free plan me ads dikhte hain. Paid/Premium active hone par `AdBanner` null render karta hai, isliye app me ads hide ho jate hain.

## 4. Copy/download ad gate

Free users ke liye copy/download button par modal open hota hai, ad dikhata hai, wait timer ke baad action continue hota hai.

Files:

- `src/utils/download.ts`
- `src/components/DownloadGateModal.tsx`
- `src/context/AppContext.tsx`

Premium users ke liye same copy/download action direct run hota hai, ad gate nahi aata.

## 5. Global payment setup

The premium page uses the backend `/api/payments/*` routes. It can route India to Razorpay, global cards to Stripe, and supported wallet checkout to PayPal.

Stripe dashboard: https://dashboard.stripe.com

1. Product banaye: `Premium`.
2. Monthly recurring price banaye aur price ID copy karein.
3. Yearly recurring price banaye aur price ID copy karein.
4. Server environment me add karein:

```env
PAYMENT_PROVIDER=auto
PAYMENT_ENTITLEMENT_SECRET=use_a_long_random_secret
STRIPE_SECRET_KEY=sk_live_or_test_xxxxx
STRIPE_PRICE_ID_MONTHLY=price_xxxxx_monthly
STRIPE_PRICE_ID_YEARLY=price_xxxxx_yearly
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
STRIPE_USE_PRICE_IDS=false
RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxx
PAYPAL_CLIENT_ID=xxxxx
PAYPAL_CLIENT_SECRET=xxxxx
PAYPAL_WEBHOOK_ID=xxxxx
PAYPAL_MODE=sandbox
```

5. App me Premium page `/premium` par country/currency/provider select karke Checkout open hota hai.
6. Payment success par app checkout session verify karta hai aur premium customer ID browser me save karta hai.
7. Payment cancel/fail par user free plan par rehta hai aur message dikhata hai.
8. Premium page se billing portal open hota hai, jaha user subscription manage/cancel kar sakta hai.

API files:

- `api/payments/create-checkout.js`
- `api/payments/verify.js`
- `api/payments/subscription-status.js`
- `api/payments/history.js`
- `api/payments/create-portal.js`
- `api/webhooks/stripe.js`
- `api/webhooks/razorpay.js`
- `api/webhooks/paypal.js`
- `api/stripe/_utils.js`

## 5A. AI Power Assistant setup

Har tool page par **AI Power Assistant** add hai. User keyword/topic/text dalega to AI us current tool ke context ke hisaab se result dega:

- Smart result
- Trending topic ideas
- Captions + tags
- SEO keywords
- Viral ideas
- Existing output improvement

Setup:

1. Gemini, OpenAI, ya xAI/Grok provider API key banaye.
2. Server environment me add karein:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=AIza_xxxxx
GEMINI_MODEL=gemini-3.5-flash
GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta
AI_ENABLE_WEB_SEARCH=false
```

Grok/xAI use karna ho to:

```env
AI_PROVIDER=xai
XAI_API_KEY=xai_xxxxx
XAI_MODEL=grok-4
XAI_BASE_URL=https://api.x.ai/v1
AI_ENABLE_WEB_SEARCH=false
```

OpenAI use karna ho to:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-proj_xxxxx
OPENAI_MODEL=gpt-4.1-mini
AI_ENABLE_WEB_SEARCH=false
```

3. Agar live/current trend search chahiye to:

```env
AI_ENABLE_WEB_SEARCH=true
```

Note:

- `OPENAI_API_KEY`, `XAI_API_KEY`, `GROK_API_KEY`, ya `GEMINI_API_KEY` frontend me kabhi mat daalein.
- Ye key Vercel/Netlify/server environment me set karein. Gemini ke liye `AI_PROVIDER=gemini`; Grok ke liye `AI_PROVIDER=xai` ya `AI_PROVIDER=grok` dono supported hain.
- API key missing ho ya provider billing/base-url error aaye to app honest setup warning dikhata hai; fake AI result generate nahi hota.
- AI endpoint file: `api/ai/generate.js`
- Frontend component: `src/components/AIPowerAssistant.tsx`

Hosting note: Ye API files Vercel-style serverless routes ke liye banayi gayi hain. Agar aap static hosting use karte hain, payment API ke liye Vercel/Netlify functions ya alag backend deploy karna hoga, phir `.env` me `VITE_API_BASE_URL` set karein.

## 6. YouTube API setup

YouTube Tag Finder ke liye:

1. Google Cloud Console open karein: https://console.cloud.google.com
2. Project create karein.
3. YouTube Data API v3 enable karein.
4. API key create karein.
5. Key restrictions recommended:
   - Application restrictions: HTTP referrers
   - Domain add karein: `https://yourdomain.com/*`
   - API restrictions: YouTube Data API v3
6. `.env` me add karein:

```env
VITE_YOUTUBE_API_KEY=YOUR_KEY_HERE
```

## 7. Exchange rate API setup

Currency tools ke liye optional key:

1. https://exchangerate-api.com par free account banaye.
2. API key copy karein.
3. `.env` me add karein:

```env
VITE_EXCHANGE_RATE_API_KEY=YOUR_KEY_HERE
```

Key na ho to app free fallback endpoint use karta hai.

## 8. Added social/media tools

Instagram:
Username Generator, Bio Generator, Caption Generator, Hashtag Generator, Engagement Calculator, Reel Caption Generator, Username Checker, Giveaway Picker, Font Generator, Story Size Resizer.

YouTube:
Title Generator, Description Generator, Tags Generator, Thumbnail Downloader, Thumbnail Preview, Earnings Calculator, Keyword Finder, Script Generator, Shorts Caption Generator, SEO Score Checker.

TikTok:
Viral Caption Generator, Username Generator, Hashtag Generator, Trend Finder, Earnings Calculator.

Facebook:
Bio Generator, Caption Generator, Ad Copy Generator, Engagement Calculator.

Twitter/X:
Tweet Generator, Viral Tweet Generator, Thread Generator, Bio Generator.

LinkedIn:
Headline Generator, Profile Optimizer, Post Generator.

WhatsApp:
WhatsApp Link Generator, QR Generator, Click-to-Chat Generator.

Telegram:
Username Generator, Bio Generator.

AI:
AI Caption Generator, Viral Hook Generator, Post Generator, Meme Caption Generator, Script Generator, Content Repurpose Tool, Content Idea Generator.

## 9. Important files

- `src/data/tools.ts` - all tool cards and categories
- `src/tools/ToolRouter.tsx` - connects tool ID to component
- `src/tools/InstagramTools.tsx` - Instagram tools
- `src/tools/YouTubeTools.tsx` - YouTube tools
- `src/tools/TikTokTools.tsx` - TikTok tools
- `src/tools/FacebookTools.tsx` - Facebook tools
- `src/tools/TwitterTools.tsx` - Twitter/X tools
- `src/tools/LinkedInTools.tsx` - LinkedIn tools
- `src/tools/MessagingTools.tsx` - WhatsApp and Telegram tools
- `src/tools/AIToolsExtra.tsx` - extra AI tools
- `src/components/AdBanner.tsx` - ads hide/show logic
- `src/pages/PremiumPage.tsx` - payment UI

## 10. Deploy

Recommended: Vercel, because `api/stripe/*` serverless files work naturally there.

1. Push project to GitHub.
2. Import repo in Vercel.
3. Add all env variables in Vercel Project Settings.
4. Deploy.
5. Test:
   - Free plan: ads visible, copy/download opens ad gate.
   - Paid plan: ads hidden, copy/download direct.
   - Payment success: Premium active.
   - Payment canceled/failed: Free plan stays active.

## 11. SEO system

Before production deploy, set your live domain:

```env
VITE_SITE_URL=https://yourdomain.com
```

Then generate fresh SEO crawl files:

```bash
npm run seo:generate
```

This creates:

- `public/sitemap.xml`
- `public/robots.txt`

The app also includes:

- Clean tool URLs like `/instagram-bio-generator`
- Category URLs like `/category/instagram`
- Programmatic SEO pages like `/best-instagram-bio-generator-for-creators`
- Dynamic titles, descriptions, keywords, canonicals, Open Graph, and Twitter cards
- WebSite, Organization, Breadcrumb, SoftwareApplication, FAQ, Article, and Blog schema
- Related tools and long-tail internal links on tool/category/content pages
