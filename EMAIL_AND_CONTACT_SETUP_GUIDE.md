# Email And Contact Setup Guide

Generated: 2026-05-26

## Current Status

Static contact page exists, but durable backend delivery/storage still needs owner setup if you want real support messages.

## Options

| Option | Best for | Notes |
|---|---|---|
| Backend SMTP | Full control | Needs spam protection and secret env |
| Email API | Production reliability | SendGrid, Resend, Mailgun, Postmark |
| Form service | Fast setup | Formspree or similar |
| Firestore messages | Admin dashboard integration | Needs secure rules and moderation |

## Env

```env
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
EMAIL_API_KEY=
```

## Production Requirements

- Validate name/email/message.
- Add honeypot or CAPTCHA/rate limit.
- Do not expose SMTP credentials in frontend.
- Store messages only if privacy policy says so.
- Add admin review queue if messages are saved.

## Testing

- Submit valid message.
- Submit invalid email.
- Submit empty message.
- Test spam/honeypot.
- Verify email delivery or database save.
