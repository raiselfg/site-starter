# Web

Next.js application in the pnpm workspace.

From the repository root, install dependencies and start the development server:

```bash
pnpm install
pnpm --filter web dev
```

Copy `apps/web/.env.example` to `apps/web/.env` (or `apps/web/.env.local`) and configure:

- `API_URL` — backend API base URL reachable from the Next.js server (default example: `http://localhost:8000/api/v1`).
- `SITE_URL` — public site origin used for metadata links (`metadataBase`, default example: `http://localhost:3000`).

Both variables are validated with Zod at build time (`next.config.ts` and `lib/env.ts`). For Docker builds, pass them as `API_URL` and `SITE_URL` build arguments and runtime environment variables.

Open [http://localhost:3000](http://localhost:3000).

Run checks from the repository root:

```bash
pnpm --filter web typecheck
pnpm --filter web lint
pnpm --filter web build
```

Shared UI components are available from `@workspace/ui`.
