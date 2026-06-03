# Payment Setup Guide

Generated: 2026-05-25

## Current State

Stripe and Razorpay serverless routes exist. The Premium page can open Stripe checkout when Stripe env vars are configured. This pass hardened return URL validation and prevented logged-out localStorage from granting premium state.

## Required Stripe Setup

- STRIPE_SECRET_KEY
- STRIPE_PRICE_ID_MONTHLY
- STRIPE_PRICE_ID_YEARLY
- STRIPE_WEBHOOK_SECRET
- FRONTEND_URL

Create subscription prices in Stripe and register the webhook endpoint /api/stripe/webhook for subscription and invoice events.

## Production Entitlement Rules

- Do not trust frontend localStorage as the final source of Pro access.
- Store customerId, subscriptionId, status, plan, period end, and user UID in a backend database or Firestore.
- Verify Firebase ID token on backend before returning subscription status, portal links, or invoices.
- Process Stripe webhooks idempotently.

## Razorpay Notes

Razorpay order/verification routes exist for future one-time payments. Use backend signature verification only. Never mark payment success from frontend callback alone.
