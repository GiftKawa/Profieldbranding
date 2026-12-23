# Profield Branding

Website and staff admin for Profield Branding in Jane Furse.

## Public site

- Home, About, Services, Portfolio and Contact
- Instant quotations for published priced services
- Custom enquiries for made-to-measure work

## Admin

Open `/admin` to manage categories, services, quotations, enquiries, portfolio and settings.

## Local development

```bash
npm install
npm run dev
```

The app uses Postgres when `DATABASE_URL` is set. On Vercel that connection is the Supabase database. Locally, with no database URL, it uses PGlite in `.pglite/`.
