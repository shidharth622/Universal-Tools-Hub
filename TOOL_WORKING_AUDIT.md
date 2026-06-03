# Universal Tools Hub - Full Tool Working Audit

Generated for making every tool return a correct, useful result when users enter real data.

## Summary

- Total tools: 130
- Empty categories: none
- Build/type status at last check: passing
- Main gaps to close: API keys/backend for live/AI tools, formula verification for calculators, file validation for PDF/image tools, and stronger input validation across all tools.

## Global Requirements

| Area | What to add | Why |
|---|---|---|
| Validation | Required fields, min/max values, invalid URL/file/date checks | Prevent wrong result from bad input |
| Formula audit | Verify calculators against trusted examples | Accurate finance/health/math outputs |
| Live APIs | Exchange rates, crypto prices, YouTube data, AI backend | Real-time/right results where local templates are not enough |
| Error handling | User-friendly messages and fallback data | No blank or confusing result states |
| Preview/download QA | Real files, large files, mobile/browser tests | PDF/image/converter tools must be trustworthy |
| Result explanation | Show formula/breakdown/assumptions | User can understand why result is right |

## Required API / Env Setup

| Feature | Required config | Used by |
|---|---|---|
| Firebase auth | `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Login, signup, dashboard, premium account state |
| AI backend | `VITE_API_BASE_URL` plus backend-only provider key such as `OPENAI_API_KEY`, `XAI_API_KEY`, `GROK_API_KEY`, or `GEMINI_API_KEY` | AI tools and AI Power Assistant |
| Exchange rates | `VITE_EXCHANGE_RATE_API_KEY` | Currency Converter, forex/currency workflows |
| YouTube data | `VITE_YOUTUBE_API_KEY` | YouTube Tag Finder and any real video metadata tools |
| Analytics | `VITE_GA_MEASUREMENT_ID` | Page/tool usage analytics |
| Ads | `VITE_ADSENSE_ID` | Ad banner and ad-gated downloads |

## Priority Fix Plan

1. Add shared validation helpers for numbers, URLs, dates, file type, file size, and empty text.
2. Add formula test cases for all calculator, finance, health, and education tools.
3. Add backend AI endpoint and keep API keys server-side.
4. Add live data providers with fallback/error UI for currency, crypto, and YouTube tools.
5. Add file QA limits and preview checks for PDF/image/converter tools.
6. Add result explanations to calculators so users know assumptions and formulas.
7. Add manual smoke tests for one tool per category, then expand to every tool.

## Category Audit

### Calculators

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Basic Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Scientific Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| BMI Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Age Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Percentage Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| SIP Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| EMI Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| GST Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Compound Interest | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Discount Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Fuel Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Profit & Loss Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Salary Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Tip Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |

### Currency

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Currency Converter | Needs external setup for best results | Live API + fallback rates + error state |
| Crypto Converter | Needs external setup for best results | Live API + fallback rates + error state |
| Forex Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |

### PDF Tools

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| PDF Merge | Works locally, needs file QA | File validation + live preview + download test |
| PDF Split | Works locally, needs file QA | File validation + live preview + download test |
| JPG to PDF | Works locally, needs file QA | File validation + live preview + download test |
| PDF to JPG | Works locally, needs file QA | File validation + live preview + download test |
| PDF Watermark | Works locally, needs file QA | File validation + live preview + download test |
| PDF Rotate | Works locally, needs file QA | File validation + live preview + download test |

### Image Tools

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Image Compressor | Works locally, needs file QA | File validation + live preview + download test |
| Image Resizer | Works locally, needs file QA | File validation + live preview + download test |
| Image Converter | Works locally, needs file QA | File validation + live preview + download test |
| Image Cropper | Works locally, needs file QA | File validation + live preview + download test |
| Color Picker | Works locally, needs file QA | File validation + live preview + download test |
| Meme Generator | Works locally, needs file QA | File validation + live preview + download test |

### Text Tools

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Word Counter | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Case Converter | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Password Generator | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| QR Code Generator | Works locally, needs file QA | File validation + live preview + download test |
| Text Compare | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Lorem Ipsum Generator | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Fancy Text Generator | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Text Reverser | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Duplicate Line Remover | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |

### AI Tools

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| AI Caption Generator | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| AI Hashtag Generator | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| AI Title Generator | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| AI Paraphraser | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| AI Summarizer | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| AI Email Writer | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| Viral Hook Generator | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| AI Post Generator | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| Meme Caption Generator | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| AI Script Generator | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| Content Repurpose Tool | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |
| Content Idea Generator | Needs external setup for best results | AI backend/provider + prompt guardrails + local fallback |

### SEO Tools

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Meta Tag Generator | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Keyword Density Checker | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Sitemap Generator | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Robots.txt Generator | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Open Graph Generator | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |

### Developer

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| JSON Formatter | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Base64 Encoder/Decoder | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| HTML Formatter | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| CSS Minifier | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| JS Minifier | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Regex Tester | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| MD5 Hash Generator | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| URL Encoder/Decoder | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Color Picker | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |

### Social Media

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Hashtag Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |

### Instagram

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Instagram Username Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Instagram Bio Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Instagram Caption Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Instagram Hashtag Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Instagram Engagement Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Reel Caption Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Instagram Username Checker | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Instagram Giveaway Picker | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Instagram Font Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Story Size Resizer | Works locally, needs file QA | File validation + live preview + download test |

### YouTube

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| YouTube Title Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| YouTube Description Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| YouTube Tags Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| YouTube Tag Finder | Needs external setup for best results | YouTube Data API key + invalid/private video handling |
| YouTube Thumbnail Downloader | Works locally, needs file QA | File validation + live preview + download test |
| Thumbnail Preview | Works locally, needs file QA | File validation + live preview + download test |
| YouTube Earnings Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Keyword Finder | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Script Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Shorts Caption Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| SEO Score Checker | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |

### TikTok

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Viral Caption Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| TikTok Username Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| TikTok Hashtag Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Trend Finder | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Earnings Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |

### Facebook

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Facebook Bio Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Facebook Caption Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Facebook Ad Copy Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Facebook Engagement Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |

### Twitter/X

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Tweet Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Viral Tweet Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Thread Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Bio Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Twitter Header Generator | Works locally, needs file QA | File validation + live preview + download test |

### LinkedIn

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Headline Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Profile Optimizer | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Post Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |

### WhatsApp

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| WhatsApp Link Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| WhatsApp QR Generator | Works locally, needs file QA | File validation + live preview + download test |
| Click-to-Chat Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |

### Telegram

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Telegram Username Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |
| Telegram Bio Generator | Works locally, needs edge-case QA | Better templates + validation + copy/download checks |

### File Converter

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Image to WebP Converter | Works locally, needs file QA | File validation + live preview + download test |
| JPG to PNG Converter | Works locally, needs file QA | File validation + live preview + download test |
| SVG Converter | Works locally, needs file QA | File validation + live preview + download test |

### Time & Date

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| World Clock | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Timezone Converter | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Countdown Timer | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Stopwatch | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |
| Unix Timestamp Converter | Works locally, needs edge-case QA | Edge-case validation + copy/download checks |

### Education

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Unit Converter | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| GPA Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Number System Converter | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Roman Numeral Converter | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Equation Solver | Works locally, needs formula audit | Formula verification + input validation + result explanation |

### Finance

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Income Tax Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Savings Planner | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Crypto Price Tracker | Needs external setup for best results | Live API + fallback rates + error state |
| Loan Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Retirement Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |

### Health

| Tool | Current status | Needed for proper/right result |
|---|---|---|
| Calories Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Water Intake Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Body Fat Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
| Pregnancy Calculator | Works locally, needs formula audit | Formula verification + input validation + result explanation |
