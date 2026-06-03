# Analytics Setup Guide

Generated: 2026-05-26

## Current Status

Analytics utility exists in `src/utils/analytics.ts`, and page views are tracked from `src/App.tsx`.

## Recommended IDs

```env
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
VITE_CLARITY_ID=
VITE_META_PIXEL_ID=
```

## Recommended Events

- Page view.
- Tool card click.
- Tool run.
- Copy result.
- Download result.
- Category chip click.
- Search query submitted.
- Login/signup.
- Premium checkout click.
- API-required notice shown.
- Error state displayed.

## Setup Steps

1. Create GA4 property.
2. Add `VITE_GA_MEASUREMENT_ID`.
3. Optional: create Microsoft Clarity project and add `VITE_CLARITY_ID`.
4. Optional: add Meta Pixel if running ads.
5. Redeploy and test realtime view.

## Privacy Notes

- Update privacy/cookie policy before production tracking.
- Do not send OTP, PIN, CVV, passwords, or private user input to analytics.
- Consider cookie consent rules for target countries.
