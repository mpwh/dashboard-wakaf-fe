# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
# dashboard-wakaf-fe

## Auth Integration Notes

- Frontend defaults to `https://api-dashboard-wakaf.kareemstudio.dev`.
- You can still override it with `NUXT_PUBLIC_API_BASE` or `NUXT_BACKEND_BASE_URL` if needed.
- Required backend endpoints:
	- `POST /api/v1/auth/login`
	- `POST /api/v1/auth/refresh`
	- `POST /api/v1/auth/logout`
	- `GET /api/v1/auth/me`

Example run:

```bash
NUXT_PUBLIC_API_BASE=https://api-dashboard-wakaf.kareemstudio.dev npm run dev
```
