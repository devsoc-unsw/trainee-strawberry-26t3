# trainee-strawberry-26t3

- `frontend/`: React, TypeScript, Vite, Tailwind and shadcn/ui
- `backend/`: Express and TypeScript

## Getting started

You need Node 22.18 or newer. Run these from the repo root:

```bash
corepack enable pnpm
pnpm install
pnpm dev
```

`pnpm dev` starts both apps: the frontend on http://localhost:5173 and the backend on http://localhost:3000. To run only one, use `pnpm --filter frontend dev` or `pnpm --filter backend dev`.

To change the backend port, copy `backend/.env.example` to `backend/.env`.

## Adding shadcn components

```bash
cd frontend
pnpm dlx shadcn@latest add card
```

Components go in `frontend/src/components/ui` and are imported like this:

```tsx
import { Button } from "@/components/ui/button"
```
