# CONCEPT — Engineering, Trading & Project Management

Developed by Mavvix Software. Bilingual industrial corporate website, Next.js App Router, SQLite, content studio, media and enquiry pipeline.

## Repository status

Partial v2.1 source import. Configuration, database layer, seed entrypoint and routing are present. Remaining implementation, content, tests and binary media must still be imported before the application can run.

## Runtime and verification (after source import)

Node.js 22.13 or newer. Copy `.env.example` to `.env` and set a unique `ADMIN_PASSWORD` (at least 12 characters) and `SESSION_SECRET` (at least 32 characters).

```bash
npm install
npm run seed
npm test
npm run build
npm run start
```

Public routes: `/ar`, `/en`. Administration: `/admin`. Keep the SQLite database and uploaded media in persistent storage. Never commit credentials, production database files or customer submissions. Seed operations must preserve existing edits and enquiries.

Before publication verify the production build, responsive browser checks, and client approval of portfolio photos and contact details.
