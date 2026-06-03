# AI Image Studio Setup

AI Image Studio is a new category for real AI image generation/editing tools. Existing prompt-only Image Generation Tools remain unchanged.

## Backend Env

Set these in `.env` or production serverless/backend env. Do not create `VITE_GEMINI_API_KEY`.

```env
AI_IMAGE_PROVIDER=gemini
GEMINI_API_KEY=your_backend_key
GEMINI_TEXT_MODEL=gemini-2.5-flash
GEMINI_IMAGE_MODEL=gemini-2.5-flash-image
GEMINI_IMAGE_ADVANCED_MODEL=imagen-4.0-generate-preview
AI_IMAGE_DAILY_FREE_LIMIT=5
AI_IMAGE_DAILY_PREMIUM_LIMIT=100
AI_IMAGE_DAILY_ADMIN_LIMIT=-1
AI_IMAGE_ADS_ENABLED=true
AI_IMAGE_FREE_AD_SLOTS=3
AI_IMAGE_GUEST_GENERATION_ENABLED=false
AI_IMAGE_FACE_SWAP_ENABLED=false
```

## Routes

Image generation/edit routes live under `/api/ai/image/*`:

`generate`, `edit`, `image-to-image`, `face-swap`, `background-remove`, `background-change`, `object-remove`, `upscale`, `enhance`, `history`, `delete`, `usage`, `admin-test`, `settings`.

## Limits And Ads

Free users get 5 AI Image Studio generations per day across the whole category. Premium users get 100/day. Admin and super admin users are unlimited.

Free users see three separated, policy-safe ad slots: before generation, during generation, and near the result area. Ads are never required clicks and do not block image delivery. Disable ads with:

```env
AI_IMAGE_ADS_ENABLED=false
```

## Face Swap

Face swap is disabled by default. Enable only after reviewing safety, consent, and abuse logging:

```env
AI_IMAGE_FACE_SWAP_ENABLED=true
```

The UI still requires two uploads and a consent checkbox.

## Testing

1. Open `/category/ai-image-studio`.
2. Open `/tools/text-to-image-generator`.
3. Sign in, or enable guest generation only for local testing.
4. Enter a safe prompt and click Generate with AI.
5. If the account/region supports the configured image model, a real image preview appears.
6. If the model, billing, or region is unavailable, the app returns a prompt-only fallback and admin warning instead of crashing.

Admin test route:

```text
GET /api/ai/image/admin-test
POST /api/ai/image/admin-test
```

## Storage And Firestore

Rules are prepared for these collections:

`aiImageSettings`, `aiImageGenerations`, `aiImageUsageDaily`, `aiUsageLogs`, `aiImageToolRegistry`.

The current local/serverless implementation keeps history/settings in runtime memory for smoke tests. For production persistence, connect these routes to Firestore and Firebase Storage using the same collection names.
