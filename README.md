# site-starter

Monorepo starter template built with pnpm workspaces and Turborepo.

## Structure

- `apps/web` — Next.js App Router public application.
- `apps/admin` — Vite + React + TanStack Router/Query admin application (auth & S3 media upload starter).
- `packages/ui` — shared shadcn / Base UI component library, Tailwind CSS v4 tokens, and utilities (`@workspace/ui`).
- `packages/eslint-config` — shared ESLint configuration for Vite and React packages.
- `packages/eslint-config-next` — shared ESLint configuration for Next.js.

## Requirements

- Node.js `>=26.14.0`
- pnpm `12.25.1` (`corepack enable`)

## Quick Start

```bash
pnpm install
cp apps/web/.env.example apps/web/.env
cp apps/admin/.env.example apps/admin/.env
pnpm dev
```

## Workspace Commands

- `pnpm dev` — run all applications in development mode.
- `pnpm build` — build all applications.
- `pnpm typecheck` — run TypeScript checks across workspaces.
- `pnpm lint` — run ESLint across workspaces.
- `pnpm format:check` / `pnpm format` — check or format files with Prettier.
