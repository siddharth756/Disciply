# AGENTS.md: rules for every agent, every episode

## Product
"Proof": a personal daily discipline tracker. The user adds a habit by typing only its name, marks it daily, and sees measurable, honest proof of consistency.

## Stack (do not change without asking)
- Language: TypeScript (strict) everywhere
- Frontend: React 19, Vite, Tailwind CSS v4, TanStack Query, React Router, Recharts, vite-plugin-pwa
- Backend: Node.js LTS, Express 5, Mongoose, Zod, JWT in httpOnly cookie, bcrypt
- Database: MongoDB Atlas Free cluster
- Tests: Vitest, Supertest, mongodb-memory-server, Testing Library, Playwright, axe
- CI and hosting: GitHub Actions, Vercel Hobby
- Free tools only. No paid service, no card-required service.

## Repo layout
/client  /server  /shared (Zod schemas and types)  /e2e  /docs
npm workspaces.

## Engineering rules
- Server layers: route -> controller -> service -> model. No business logic in routes.
- Validate every input with Zod from /shared.
- One error shape: { error: { code, message, details? } }
- Dates are calendar strings "YYYY-MM-DD" in the user's timezone. Never derive a habit day from toISOString().
- Every query is scoped by userId.
- Stats are calculated only on the server, in pure functions.
- No secrets in code or logs. Keep .env.example current.
- No `any`, no dead code, no fake data in production paths, no TODO stubs reported as done.

## Agent behaviour
- Plan first, then code in small steps.
- Check official docs for current package versions and APIs before using them.
- Never delete or weaken a test to make it pass.
- If a requirement is unclear, ask one question.
- Report only what you actually ran. If something could not be run, say so.
