# AdSense Setup Guide

Generated: 2026-05-26

## Current Status

The app has an ad component and safe placeholder behavior:

- `src/components/AdBanner.tsx`
- `src/App.tsx` sticky bottom ad
- `src/pages/AdminPanel.tsx` ad status

## Required Env

```env
VITE_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx
VITE_ADSENSE_ID=ca-pub-xxxxxxxxxxxxxxxx
VITE_ADSENSE_HEADER_SLOT=1234567890
VITE_ADSENSE_SIDEBAR_SLOT=1234567890
VITE_ADSENSE_TOOL_SLOT=1234567890
VITE_ADSENSE_FOOTER_SLOT=1234567890
```

## Setup Steps

1. Create/approve Google AdSense account.
2. Add your production domain.
3. Create ad units for header, tool page, sidebar, footer/mobile.
4. Add publisher ID and slot IDs to hosting env.
5. Deploy.
6. Confirm ad slots reserve space and do not cause layout shift.

## Policy Notes

- Do not click your own ads.
- Do not show fake ad revenue.
- Do not put ads too close to buttons or deceptive UI.
- Legal pages and contact/about pages should be complete before approval.

## Testing

- Localhost may not show real ads.
- Test layout spacing in production.
- Check mobile CLS and page speed.
- Confirm premium/ad-free logic if enabled.
