# Admin Guide

## Current admin model

The admin surface is frontend-managed and protected by authenticated Firebase users matched against:

- `VITE_ADMIN_USER_UID`
- `VITE_ADMIN_USER_EMAIL`

This is an operational dashboard, not a full CMS backend.

## What the admin panel currently shows

- tool counts and implementation coverage
- local usage analytics
- SEO completeness summary
- ad configuration status
- category overview
- settings and browser-local admin helpers

## What still needs backend persistence

- editable tool CRUD
- ads CRUD with impression/click storage
- contact inbox
- SEO override storage
- user management
- subscription management
- site configuration persistence

## Security notes

- Never hardcode admin credentials.
- Keep Firebase rules and backend role checks enforced server-side.
- Do not treat frontend route protection as the only security layer.
