# amnx-frontend

Web app for AMNX (Aviation Material Network Exchange).

React 19 · TypeScript · Vite · Tailwind CSS 4 · shadcn/ui (Radix) · Wouter · TanStack Query ·
React Hook Form + Zod

## Setup

```bash
nvm use        # Node 24, from .nvmrc
npm install
npm run dev    # http://localhost:5173
```

Start `amnx-backend` too (`npm run dev` there) and sign in with the superadmin account that
`npm run seed:superadmin` printed. In development Vite forwards `/api` and
`/health` to `http://localhost:4000`, so no CORS setup or API URL is needed.

## Scripts

| Command             | What it does                    |
| ------------------- | ------------------------------- |
| `npm run dev`       | Dev server with hot reload      |
| `npm run build`     | Type-check and build to `dist/` |
| `npm run preview`   | Serve the built app locally     |
| `npm run typecheck` | TypeScript only                 |
| `npm run lint`      | oxlint                          |
| `npm run format`    | Prettier                        |

## Layout

```
src/
  main.tsx                  Providers: React Query, tooltips, toasts
  App.tsx                   Routes (Wouter)
  modules/registry.ts       Every AMNX module: fields, sections, statuses, validation rules
  modules/types.ts          Field and module definition types
  config/navigation.ts      Sidebar, built from the registry
  components/layout/        App shell: sidebar, header, mobile menu
  components/ui/            shadcn/ui components (add more with npx shadcn@latest add <name>)
  hooks/                    Shared hooks, e.g. useApiHealth
  lib/api.ts                fetch wrapper; throws ApiError with the backend's error code
  lib/query-client.ts       React Query defaults
  lib/auth.ts               Current user, login and logout hooks
  components/require-auth.tsx  Sends signed-out users to /login
  pages/login.tsx           Sign-in screen
  pages/records/            List, detail and create/edit pages shared by all modules
  pages/dashboard.tsx       Live figures from /api/v1/records/summary
```

## Routes

Public website (no sign-in):

| Path | Page |
| --- | --- |
| `/` | Home |
| `/features` | Features |
| `/privacy` | Privacy policy |
| `/contact` | Contact form (saved to `core.contact_inquiry`) |
| `/login` | Sign in |

Application (signed in, under `/app`):

| Path | Page |
| --- | --- |
| `/app` | Dashboard |
| `/app/:module` | List with search, status filter and paging |
| `/app/:module/new` | Create |
| `/app/:module/:id` | Detail, status change and history |
| `/app/:module/:id/edit` | Edit |
| `/app/account/password` | Change your password (forced after an admin sets one) |
| `/app/admin/users` | User management, superadmins only |
| `/app/admin/inquiries` | Contact form messages, superadmins only |

Old links such as `/parts` redirect to `/app/parts`. Inside the `/app` router, links are
relative (`<Link href="/parts">` goes to `/app/parts`); prefix a path with `~` to leave it,
e.g. `navigate('~/login')`.

Public pages live in `src/pages/public/` and share `src/components/public/` (layout, logo,
hero, scroll reveal). Their module lists come from the same registry as the app.

The public site is light by default. To switch it to dark, set `PUBLIC_THEME = 'dark'` in
`src/components/public/brand.tsx`. Both palettes are defined in `src/index.css` under
`.public-site`; public pages use only the `pub-*` colour classes (`bg-pub-surface`,
`text-pub-heading`, …), so a palette change there restyles every page.

To add or change a field, edit the module in `src/modules/registry.ts`: the list, form and
detail pages update automatically. A new module also needs its key in amnx-backend's
`src/modules/records/modules.ts`.

## Notes

- `npx shadcn@latest add <component>` re-adds an unrelated npm package called `cn` and can
  write `import { cn } from "cn"`. After adding a component, run `npm uninstall cn` and change
  any such import to `@/lib/utils`.
- To point the dev proxy at another backend port: `API_PROXY_TARGET=http://localhost:4100 npm run dev`.

## Deploying to Netlify

`netlify.toml` already sets the build, Node 24, the SPA fallback and an `/api` proxy.
Before the first deploy, change the proxy URL in `netlify.toml` to your Render service URL,
and add that Netlify site's URL to `CORS_ORIGINS` on the backend.

## Libraries installed for later screens

Recharts (charts), TinyMCE (rich text), jsPDF + AutoTable and html2canvas (PDF), xlsx-js-style
(Excel), react-signature-canvas (signatures), Framer Motion (animation), React Icons. Load the
heavy ones with `import()` where they are used, so they don't slow the first page load.

TinyMCE needs a license: pass `licenseKey="gpl"` when self-hosting under the GPL, or use a
paid key for a commercial product.
