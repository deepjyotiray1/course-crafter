# Course Crafter

Course Crafter creates a personalized engineering learning path from a learner's goals and preferences. It finds lesson resources, generates quizzes from lesson material, and tracks lesson and course progress.

## Stack

- Next.js 15 and React 19
- Supabase for authentication and persisted course data
- Exa for lesson-resource search
- Firecrawl for extracting lesson content
- Groq for quiz generation

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template and fill in the values:

   ```bash
   cp .env.example .env.local
   ```

3. In the Supabase SQL Editor, run these migrations in order:

   ```text
   supabase/migrations/001_courses.sql
   supabase/migrations/002_profiles.sql
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon key used by the web app. |
| `SUPABASE_SERVICE_ROLE_KEY` | Needed only for the self-service account-deletion endpoint. Keep this server-only. |
| `NEXT_PUBLIC_SITE_URL` | Public application URL; use `http://localhost:3000` locally. |
| `EXA_API_KEY` | Searches for lesson articles. |
| `FIRECRAWL_API_KEY` | Extracts lesson article content used as quiz evidence. |
| `GROQ_API_KEY` | Generates quizzes. |
| `GROQ_MODEL` | Optional general Groq model override. |
| `GROQ_QUIZ_MODEL` | Optional Groq model override specifically for quizzes. |

Never commit `.env.local` or service-role keys.

## Deploy to Vercel

1. Import the repository into Vercel and add the environment variables above to the Production environment.
2. Set `NEXT_PUBLIC_SITE_URL` to the deployed URL, for example `https://your-project.vercel.app`.
3. In **Supabase Dashboard → Authentication → URL Configuration**, set the Site URL to the same URL and add this redirect URL:

   ```text
   https://your-project.vercel.app/auth/callback
   ```

4. Run both database migrations against that Supabase project.

## Demo account for judges

Create a dedicated, confirmed user in the Supabase project connected to your deployed app. Do this shortly before submitting so the account and any sample data remain available.

1. In **Supabase Dashboard → Authentication → Users**, choose **Add user → Create new user**.
2. Enter a clear, non-personal email, such as `judge@your-project.example`, and a strong unique password. Enable **Auto Confirm User** so judges do not need access to an inbox.
3. Sign in to the deployed app once using that account. Create a representative course and complete a lesson or two if you want judges to see saved progress immediately.
4. Put the deployed URL and credentials in your submission notes, not in this repository or its environment files:

   ```text
   URL: https://your-project.vercel.app
   Email: judge@your-project.example
   Password: <the password you created>
   ```

The application’s row-level security keeps this account’s courses and progress separate from other users. Use a dedicated demo account only—do not share an account containing personal data or production secrets. If the judging platform makes the repository public, rotate or replace the demo password after judging.

## Notes

- A lesson is marked complete only after all three quiz answers have been selected; answer correctness does not block completion.
- Sign-up, email confirmation, password reset, and account deletion rely on the Supabase authentication configuration for the same public URL.
