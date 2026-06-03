# Ads Setup Guide

## Frontend ad behavior

- `AdBanner` shows safe placeholders until `VITE_ADSENSE_ID` is configured.
- Premium users do not see standard ad slots.
- Ad containers reserve space to reduce layout shift.

## Required variable

```env
VITE_ADSENSE_ID=ca-pub-your-publisher-id
```

## Recommended placement checks

- homepage banner
- homepage mid-page slot
- tool page top slot
- tool page bottom slot
- category page slot
- sticky mobile/footer slot

## Safety rules

- Do not inject unsafe third-party ad scripts directly into arbitrary HTML.
- Label paid placements clearly.
- Keep affiliate disclosures on pages where affiliate links exist.
- Do not show fake revenue or impression numbers.

## Future backend work

- impression logging
- click logging
- slot-level enable/disable
- campaign scheduling
- desktop/mobile targeting
