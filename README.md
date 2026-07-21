# Course Crafter

An interactive course planner focused on user preference.

## Configuration

Copy `.env.example` to `.env.local` and provide Supabase plus the research keys below:

For the Vercel Production environment, set `NEXT_PUBLIC_SITE_URL` to
`https://course-crafter-io.vercel.app`. In Supabase Authentication URL
Configuration, add `https://course-crafter-io.vercel.app/auth/callback` to the
Redirect URLs allow list.

- `EXA_API_KEY` searches for the three lesson articles.
- `FIRECRAWL_API_KEY` extracts the main article content used as quiz evidence.
- `GROQ_API_KEY` generates all lesson quizzes in one Groq request. Set `GROQ_QUIZ_MODEL` if quizzes should use a different Groq-hosted model.

Apply `supabase/migrations/001_courses.sql` before using the app. A lesson is only saved as complete after every answer in its three-question quiz has been selected; answers are intentionally not graded as a completion condition.
