# Detecto

A daily mystery game: read a short scenario, ask yes/no questions, and an AI host
answers and unlocks story points as you find them. Find every keypoint to solve
the case. This is the rebuild of detecto.net as one Next.js app.

## What's inside

| Part | Where |
| --- | --- |
| Game screen, landing, about, how to play, blog | `src/app`, `src/components` |
| Game rules, scoring, share text | `src/lib/game` |
| AI judge (prompts, parsing, answer rules) | `src/lib/server/judge.ts`, `prompts.ts`, `llm.ts` |
| Public API | `src/app/api/puzzles/...` |
| Admin page | `src/app/admin` |
| Database schema and migrations | `src/db`, `drizzle/` |
| Puzzle import from the workbook | `src/lib/puzzle-xlsx.ts`, `scripts/` |

The browser only ever receives a puzzle's scenario and card layout. Point texts,
clues and the solution come from the server as the player earns them.

## Run it locally

Needs Node 20.9 or newer.

```bash
npm install
cp .env.example .env.local
# In .env.local set at least:
#   DATABASE_URL=pglite:./.pglite   (a local Postgres in a folder, no install needed)
#   LLM_API_KEY=<your DeepSeek key>
npm run db:migrate
npm run db:seed        # loads the 63 puzzles in data/puzzles.json
npm run dev
```

Open http://localhost:3000. The admin page is at /admin once `ADMIN_PASSWORD`
and `ADMIN_SESSION_SECRET` are set.

## Deploy on Vercel (free tier)

1. Import this repository in Vercel.
2. In the project, open **Storage** and add **Neon** (Postgres, free plan). It sets `DATABASE_URL`.
3. Add the other settings below under **Settings > Environment Variables**.
4. Deploy. The build applies database migrations before building.
5. Load the puzzles once: log in at `/admin`, open **Import** and upload the
   Mystery Creation workbook (or run `npm run db:seed` locally with the
   production `DATABASE_URL`).
6. Point detecto.net at the new project when you're happy with it.

## Settings

| Name | Needed | What it is |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string (Neon sets it). `pglite:./.pglite` for local use. |
| `LLM_API_KEY` | yes | DeepSeek API key (`DEEPSEEK_API_KEY` also works). |
| `LLM_BASE_URL`, `LLM_MODEL` | no | Any OpenAI-compatible API. Defaults to DeepSeek `deepseek-chat`. |
| `HASH_SALT` | yes | Any long random string. Used to make rating voters anonymous. |
| `ADMIN_PASSWORD` | for /admin | Password for the admin page. |
| `ADMIN_SESSION_SECRET` | for /admin | Random string of 32+ characters that signs the admin cookie. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | recommended | Cloudflare Turnstile (free) to stop bots from spending AI credit. Off unless both are set. |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | no | AdSense publisher id (`ca-pub-...`). Ads are off when empty. |
| `LOG_QUESTIONS` | no | Set to `false` to stop logging questions for the admin stats. |
| `BLOG_SHEET_ID`, `BLOG_CSV_URL` | no | Where blog posts come from. Defaults to the current Google Sheet. |

Generate random strings with `openssl rand -base64 32`.

## Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build (runs migrations if a real database is set) and server |
| `npm run check` | Lint, type check and tests |
| `npm run db:generate` | New migration after changing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Load `data/puzzles.json` (skips dates that already have a puzzle; `-- --overwrite` replaces them) |
| `npm run puzzles:from-xlsx -- "Mystery Creation.xlsx"` | Rebuild `data/puzzles.json` from the workbook (`--write` sends it straight to the database) |

## Game rules (unchanged from the original)

- Clues unlock when the total closeness score reaches 5, 15, 30, 50 and 75.
- The eye button reveals the next point after a short ad break, while at least two cards are still hidden.
- "Out of questions?" appears every 10 questions.
- Invalid questions score 1 and irrelevant ones score 3.
- New puzzles go live at midnight UTC.

Player progress, streaks and stats stay in the browser, using the same storage
keys as the old site, so returning players keep their history.
