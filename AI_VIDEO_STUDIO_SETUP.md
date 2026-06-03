# AI Video Studio Setup

AI Video Studio adds 30 real-video-ready AI tools in a separate category. Existing video prompt/script/planner tools stay unchanged.

## Backend Env

Set these only in `.env` or production serverless/backend env. Do not create `VITE_GEMINI_API_KEY`.

```env
AI_VIDEO_STUDIO_ENABLED=true
AI_VIDEO_PROVIDER=gemini
GEMINI_API_KEY=your_backend_key
GEMINI_VIDEO_MODEL=veo-3.1-generate-preview
GEMINI_VIDEO_FAST_MODEL=veo-3.1-fast-generate-preview
AI_VIDEO_DAILY_FREE_LIMIT=2
AI_VIDEO_DAILY_PREMIUM_LIMIT=20
AI_VIDEO_DAILY_BUSINESS_LIMIT=100
AI_VIDEO_DAILY_ADMIN_LIMIT=-1
AI_VIDEO_ADS_ENABLED=true
AI_VIDEO_FREE_AD_SLOTS=7
AI_VIDEO_MAX_FREE_DURATION_SECONDS=5
AI_VIDEO_MAX_PREMIUM_DURATION_SECONDS=30
AI_VIDEO_DEFAULT_ASPECT_RATIO=9:16
AI_VIDEO_GUEST_GENERATION_ENABLED=false
AI_VIDEO_FACE_SWAP_ENABLED=false
AI_VIDEO_TALKING_AVATAR_ENABLED=false
AI_VIDEO_LIP_SYNC_ENABLED=false
```

Gemini/Veo video model access may require provider billing, regional availability, and model allowlisting. If direct media rendering is unavailable, the app returns a clearly labeled professional prompt-only fallback.

## Routes

Video routes live under `/api/ai/video/*`:

`generate`, `image-to-video`, `edit`, `enhance`, `upscale`, `background-remove`, `background-change`, `object-remove`, `face-swap`, `talking-avatar`, `lip-sync`, `status`, `cancel`, `history`, `delete`, `usage`, `settings`, `admin-test`.

## Limits And Ads

Free users get 2 AI Video Studio generations per day across the category. Pro users get 20/day. Business users get 100/day. Admin and super admin users are unlimited or configurable.

Free users can see separated, policy-safe ad slots:

- `video_tool_top_ad`
- `video_pre_generation_ad`
- `video_progress_ad`
- `video_desktop_side_ad`
- `video_result_area_ad`
- `video_related_tools_ad`
- `video_footer_ad`

Ads must never require clicks, block generation, auto-refresh, mimic content, or sit next to Generate/Download/Regenerate/Upload/Play controls.

## Safety Gates

Face swap, talking avatar, talking photo, and lip sync require the consent checkbox. These tools are disabled by default unless the admin enables:

```env
AI_VIDEO_FACE_SWAP_ENABLED=true
AI_VIDEO_TALKING_AVATAR_ENABLED=true
AI_VIDEO_LIP_SYNC_ENABLED=true
```

The safety layer blocks adult sexual content, child sexual content, non-consensual/deceptive deepfakes, public figure impersonation, political deception, scams, fake ID/government/bank document videos, malware/social engineering, extremism, and illegal activity tutorials.

## Testing

1. Open `/category/ai-video-studio`.
2. Open `/tools/text-to-video-generator`.
3. Sign in, or enable guest generation only for local testing.
4. Generate two safe videos as a free user and confirm the third attempt shows the upgrade message.
5. Confirm free ad slots are separated from controls and generation continues if ads fail.
6. Confirm premium/admin users see no ads and higher limits.
7. Open `/tools/image-to-video-generator` and verify image upload validation.
8. Open `/admin/ai-video-studio` and run the admin test.
9. Test missing key, quota/model unavailable fallback, unsafe prompt block, history save/delete, preview, download, and regenerate.

## Firestore And Storage

Prototype rules are prepared for:

`aiVideoSettings`, `aiVideoJobs`, `aiVideoUsageDaily`, `aiVideoHistory`, `aiUsageLogs`, `aiVideoToolRegistry`.

Storage rules include `aiVideos/{userId}/...` for owner-scoped video/image/audio uploads. The current local/serverless implementation keeps video jobs/settings/history in runtime memory for smoke tests. For production durability, connect the shared backend services to Firestore and Firebase Storage using the same collection names.
