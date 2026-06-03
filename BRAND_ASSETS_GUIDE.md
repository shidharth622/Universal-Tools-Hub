# Brand Assets Guide

All editable website logo paths are centralized in:

`src/config/brandAssets.ts`

The app now reads logos through `BrandLogo` and the `brandAssets` helpers instead of scattering hardcoded logo paths across components.

## Current Real Asset

The existing project logo file found during the scan is:

`public/logo.png`

Most configured logo variants currently point to this file so the existing design stays intact. Replace paths only after you add the new image file to `public`.

## Change The Header Logo

1. Add your new file, for example:

   `public/brand/logos/header-logo.svg`

2. Open:

   `src/config/brandAssets.ts`

3. Change:

   ```ts
   header: {
     light: '/brand/logos/header-logo.svg',
     dark: '/brand/logos/header-logo-dark.svg',
     mobile: '/brand/logos/header-logo-mobile.svg',
   }
   ```

4. Run:

   ```bash
   npm run build
   ```

## Logo Areas Controlled

- Main website logo
- Header logo
- Footer logo
- Sidebar logo
- Admin panel logo
- Dashboard logo
- Auth/login/register logo
- Mobile/header logo path
- Dark mode logo path
- Light mode logo path
- Favicon path
- App/PWA icon paths
- Loading/preloader logo path
- Email logo path
- Invoice/receipt/PDF logo paths
- Open Graph/social preview image paths
- Watermark logo path
- AI assistant avatar logo paths for Kartik and Krishna

## Change The Favicon

1. Replace or add the favicon file in `public`, for example:

   `public/favicon.ico`

2. Update:

   ```ts
   icons: {
     favicon: '/favicon.ico',
     faviconSvg: '/favicon.svg',
     appleTouchIcon: '/apple-touch-icon.png',
   }
   ```

3. Keep the static shell references in `index.html` in sync. Runtime SEO uses `brandAssets`, but the browser reads the initial favicon link before React loads.

4. Hard refresh the browser or clear favicon cache if the old icon stays visible.

## Change Assistant Avatars

Kartik and Krishna currently use fallback text because no dedicated assistant avatar image file exists yet.

Add files such as:

- `public/brand/assistant/kartik-avatar.svg`
- `public/brand/assistant/krishna-avatar.svg`

Then update:

```ts
assistant: {
  kartik: '/brand/assistant/kartik-avatar.svg',
  krishna: '/brand/assistant/krishna-avatar.svg',
}
```

## Recommended Formats And Sizes

- Header/footer logos: SVG preferred, PNG allowed.
- Logo mark/icon: square SVG or PNG.
- Favicon: ICO or 32x32 PNG.
- Apple touch icon: 180x180 PNG.
- PWA icons: 192x192 and 512x512 PNG.
- Open Graph image: 1200x630 PNG or JPG.
- PDF/invoice/email logo: SVG or transparent PNG.
- Watermark: transparent PNG or SVG.

## Admin Preview

If the admin panel is enabled, open:

`/admin/brand-assets`

The page previews current configured paths and lets you copy paths. It intentionally does not upload files unless a backend storage/upload system is added later.

## Notes

- Do not put API keys or secrets in `brandAssets.ts`.
- Keep brand image files in `public` so they can be served by URL paths like `/brand/logos/logo.svg`.
- If an image path is wrong, `BrandLogo` falls back to safe text instead of breaking layout.
- `index.html` cannot import TypeScript, so keep its favicon/social preload paths in sync with `brandAssets.ts`.
