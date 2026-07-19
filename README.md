# Course Crafter

An interactive course planner focused on user preference.

## Configuration

Copy `.env.example` to `.env.local` and provide Supabase plus the research keys below:

- `EXA_API_KEY` searches for the three lesson articles.
- `FIRECRAWL_API_KEY` extracts the main article content used as quiz evidence.
- `GROQ_API_KEY` generates all lesson quizzes in one Groq request. Set `GROQ_QUIZ_MODEL` if quizzes should use a different Groq-hosted model.

Apply both SQL files in `supabase/migrations/` before using lesson completion. A lesson is only saved as complete after every answer in its three-question quiz has been selected; answers are intentionally not graded as a completion condition.
