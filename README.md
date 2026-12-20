# Course Crafter

Course Crafter is a learning planner for engineering topics. Learners choose a branch, subject, topic, available study hours, current level, and preferred learning formats. The app uses AI to generate an ordered course outline. When a learner starts a lesson, it finds an online article and creates a study guide from that article. Theory lessons can include a quiz based on the source material. Learners can save courses, lesson completion, and quiz results to review their progress.

Course Crafter does not automatically change a course based on a learner's pace or quiz results. Generated course outlines, study guides, and quizzes depend on third-party AI and content services and should be checked against their linked sources.

## Stack

- Next.js 15 and React 19
- Supabase for authentication and persisted course data
- Exa for lesson-resource search
- Firecrawl for extracting lesson content
- Groq for generating course outlines, study guides, and quizzes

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
| `FIRECRAWL_API_KEY` | Extracts article content used to prepare lesson guides and quizzes. |
| `GROQ_API_KEY` | Generates course outlines, lesson study guides, and quizzes. |
| `GROQ_MODEL` | Optional default Groq model override. |
| `GROQ_COURSE_MODEL` | Optional Groq model override for course outlines. |
| `GROQ_LESSON_MODEL` | Optional Groq model override for lesson study guides. |
| `GROQ_QUIZ_MODEL` | Optional Groq model override for quizzes. |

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

- Theory lessons require answering every generated quiz question before completion; a correct score is not required. Other lesson types can be marked complete without a quiz.
- Quiz results and lesson completion are saved per learner. The profile's activity, streak, and XP are calculated from completed lessons.
- Sign-up, email confirmation, password reset, and account deletion rely on the Supabase authentication configuration for the same public URL.
