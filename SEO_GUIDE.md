# SEO Guide

## SEO architecture

- Shared page metadata lives in `src/seo/SEOManager.tsx`
- Tool-level metadata is generated from `src/seo/toolSeoRegistry.ts`
- Programmatic pages live in `src/seo/programmaticSeo.ts`
- Tool help content renders via `src/components/ToolSeoContent.tsx`

## Included SEO features

- Canonical tags
- Open Graph metadata
- Twitter card metadata
- WebSite schema
- Organization schema
- WebApplication/SoftwareApplication schema for tools
- FAQ schema
- Breadcrumb schema
- Blog schema
- SearchAction schema
- Generated sitemap and robots files

## Indexing policy

Indexable:

- home
- public category pages
- public tool pages
- blog page
- static trust/legal pages

Noindex:

- search results
- login/signup/forgot-password
- dashboard/profile/settings
- admin
- maintenance
- error
- 404

## Search Console

Add `VITE_GOOGLE_SITE_VERIFICATION` to inject the verification meta tag.

After deployment:

1. Submit `https://your-domain.com/sitemap.xml`
2. Inspect key tool URLs
3. Check duplicate title/description issues from the admin SEO audit view
