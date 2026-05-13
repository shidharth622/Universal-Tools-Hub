# Universal Tools Hub — Setup Guide

## 🚀 Quick Start

Your website is PRODUCTION-READY. Only 2 things need to be configured:

---

## 1️⃣ Google AdSense Setup

1. Sign up at https://adsense.google.com
2. Get your **Publisher ID** (format: ca-pub-XXXXXXXXXXXXXXXX)
3. Open `src/context/AppContext.tsx`
4. Replace `ca-pub-XXXXXXXXXXXXXXXX` with your Publisher ID:
   ```
   const ADSENSE_ID = 'ca-pub-1234567890123456';
   ```
5. Also uncomment the AdSense script in `index.html`:
   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-YOUR-ID" crossorigin="anonymous"></script>
   ```
6. Rebuild: `npm run build`

---

## 2️⃣ Exchange Rate API Setup

1. Sign up FREE at https://exchangerate-api.com
2. Get your API key from the dashboard
3. Open `src/context/AppContext.tsx`
4. Replace `YOUR_API_KEY_HERE` with your key:
   ```
   const EXCHANGE_RATE_API_KEY = 'abc123xyz789';
   ```
5. Rebuild: `npm run build`

> **Note:** Without an API key, the app uses the free `open.er-api.com` endpoint which works but has lower rate limits.

---

## 3️⃣ Deploy to Hosting

### Option A: Static Hosting (Recommended)
Upload the contents of the `dist/` folder to any hosting:
- Netlify: Drag & drop `dist/` folder
- Vercel: Connect GitHub repo
- GitHub Pages: Upload `dist/` contents
- Any web host via FTP

### Option B: Build from Source
```bash
npm install
npm run build
# Upload dist/ folder to your hosting
```

---

## 📁 File Structure

```
src/
├── context/AppContext.tsx   ← 🔑 Add API keys here
├── data/
│   ├── tools.ts             ← Tool definitions
│   └── translations.ts      ← Multi-language strings
├── components/
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── ToolCard.tsx
│   └── AdBanner.tsx
├── pages/
│   ├── HomePage.tsx
│   ├── AllToolsPage.tsx
│   ├── BlogPage.tsx
│   └── StaticPages.tsx
└── tools/
    ├── CalculatorTools.tsx   ← 14 calculator tools
    ├── CurrencyTools.tsx     ← 3 currency tools
    ├── TextTools.tsx         ← 9 text tools
    ├── DeveloperTools.tsx    ← 9 developer tools
    ├── SEOTools.tsx          ← 5 SEO tools
    ├── MiscTools.tsx         ← 40+ misc tools
    └── ToolRouter.tsx        ← Routes to correct tool
```

---

## 🌍 Multi-Language Support

Supported languages: English, Hindi, Gujarati, Arabic, Chinese, Japanese, French, German, Russian, Spanish, Portuguese, Korean

Users can select language manually, OR it auto-detects based on their country.

---

## 💱 Currency Detection

Automatically detects user's country and sets:
- Local currency symbol
- Correct language
- Number formatting

---

## 📊 SEO Setup

Add these to your hosting for better SEO:

### robots.txt
```
User-agent: *
Allow: /
Sitemap: https://yoursite.com/sitemap.xml
```

### sitemap.xml
Use the built-in Sitemap Generator tool on your live site.

---

## 🛠 Adding New Tools

1. Add tool definition in `src/data/tools.ts`
2. Create tool component in appropriate file in `src/tools/`
3. Register component in `src/tools/ToolRouter.tsx`
4. Rebuild

---

## 📞 Support

For help: hello@universaltoolshub.com

© 2024 Universal Tools Hub
