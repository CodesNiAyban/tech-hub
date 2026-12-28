# TechHub

[Generate a quiz](https://tech-hub-pogis-projects.vercel.app/) · [Try the SQL lesson](https://tech-hub-pogis-projects.vercel.app/demo) · [Sign in](https://tech-hub-pogis-projects.vercel.app/sign-in)

TechHub is a learning management system for technical courses. Teachers publish chapters with video, attachments and practice settings. Students can track progress, take a chapter quiz and review their results. Subscribers can also generate a quiz on a topic of their choice.

Visitors can try a three-question quiz without creating an account. Four built-in quizzes and the sample SQL lesson run without model calls. Signed-in students see the course dashboard at the same URL.

## Guest usage limits

The [guest route](app/api/quiz/guest/route.ts) makes at most one model call per attempt, with a 900-token output ceiling. [PostgreSQL](lib/guest-quota.ts) enforces a five-minute cooldown, five attempts per IP and 50 total attempts per UTC day. A transaction lock prevents concurrent requests from spending the same slot. The server reserves a slot before generation, so provider failures count. The browser countdown is only a display aid.

The quota table stores a keyed digest of the network address and a timestamp. Old attempts are pruned on subsequent requests. Guests sharing an IP share a quota. Local development uses one shared bucket. The guest route sends the topic to Groq and does not store guest answers or topics.

## How signed-in quiz generation works

1. The Next.js route checks the Clerk session and verifies enrollment or subscription. For a chapter quiz it loads the teacher's settings and lesson descriptions from PostgreSQL.
2. [The generator](lib/quiz-generator.ts) sends the topic and context to Qwen through Groq. Zod checks the JSON shape and question count. Duplicate questions or repeated choices trigger a retry.
3. [The quiz route](app/api/quiz/game/route.ts) saves the game and its questions together through Prisma. A failed generation cannot leave a new empty game in the student's history.

## Development

Use Node.js 22 and npm. Install dependencies with `npm ci`. The postinstall script generates the Prisma client. Set the following in an untracked `.env` file.

| Service | Variables |
| --- | --- |
| App | `NEXT_PUBLIC_APP_URL` |
| PostgreSQL | `POSTGRES_PRISMA_URL`, `POSTGRES_URL_NON_POOLING` |
| Clerk | `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_WEBHOOK_SECRET`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL` |
| Groq | `GROQ_API_KEY` |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| Video and uploads | `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `UPLOADTHING_APP_ID`, `UPLOADTHING_SECRET` |

For an empty development database, review [the schema](prisma/schema.prisma) and run `npx prisma db push` against that empty database only. The historical migration covers only part of the current schema. Existing deployments need a schema comparison before any migration. The guest quota and annual checkout use the 2026 migrations. Configure one USD price in SubscriptionPrices for each Basic and Pro interval (month and year) and a single one_time Lifetime price. Use the matching Stripe product and price IDs. The server checks the selected price against Stripe before checkout.

## Demo lessons

The course player prefers Mux and falls back to the chapter video URL. The short, silent MP4 lessons under public/lessons have matching written exercises. These files are public samples. Keep private paid media in a service with access controls. The private demonstration account is separate from the public quiz and has no administrator role.

Run `npm run dev` for local development or `npm run build` followed by `npm start` for a production build. Configure Clerk and Stripe webhooks at `/api/webhooks/clerk` and `/api/webhooks/stripe`.

## Deployment

Vercel builds the repository root from the main branch. Configure production variables in Vercel and use the production origin for `NEXT_PUBLIC_APP_URL`. The Groq key belongs on the server. Use a separate key if enabling generation in previews.
