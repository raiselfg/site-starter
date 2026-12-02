# Admin

Vite + React admin application in the pnpm workspace.

From the repository root, install dependencies and start the development server:

```bash
pnpm install
pnpm --filter admin dev
```

Copy `apps/admin/.env.example` to `apps/admin/.env` and configure:

- `VITE_API_URL` — backend API base URL (default example: `http://localhost:8000/api/v1`).
- `VITE_MEDIA_URL` — public S3/RustFS base URL used to display uploaded media objects (default example: `http://localhost:9000`).

Both variables are validated with Zod on Vite startup and production build (`vite.config.ts`, `src/env-schema.ts`, `src/env.ts`). For Docker builds, pass both as `VITE_API_URL` and `VITE_MEDIA_URL` build arguments.

Run checks from the repository root:

```bash
pnpm --filter admin typecheck
pnpm --filter admin lint
pnpm --filter admin build
```

Shared UI components are available from `@workspace/ui`.
