# Developer Notes

## Stack

- React 19
- TypeScript 5
- Vite 7
- Tailwind CSS 4

## Local verification workflow

```bash
npm run typecheck
npm run formulas:check
npm run seo:generate
npm run build
```

## Tool implementation conventions

- keep tool logic client-side where possible
- never fake live API responses
- add validation, empty, error, and reset states
- prefer reusable layouts and preview components
- keep SEO data in the shared registry rather than repeating page copy

## Sensitive data rules

- do not store banking credentials, OTP, PIN, CVV, or passwords
- do not expose secret keys in the frontend
- do not label mock or local-only flows as production verification
