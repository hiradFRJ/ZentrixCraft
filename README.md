# ZentrixCraft

A Minecraft community website with a React + TypeScript frontend and a separate Node.js API. The entire source code, deployment configuration, and original logo live in this repository.

## Stack

- **Frontend:** React 19, TypeScript, Vite 7
- **Runtime:** Node.js 24
- **API:** Fastify 5 with Helmet, strict CORS allow-listing, rate limits, Zod request validation, and structured logging
- **Database:** PostgreSQL via parameterized queries (the `pg` driver)
- **Hosting:** GitHub Pages for the static site; Render (or another Node.js host) for the API

## Repository layout

```text
.
├── .github/workflows/       # CI and GitHub Pages deployment
├── public/                  # Static public assets
├── src/                     # React application and original SVG brand
├── server/                  # Fastify API and PostgreSQL access
├── render.yaml              # Node.js API service blueprint
└── package.json             # Frontend tooling
```

## Run locally

Requirements: Node.js 24 and npm.

```bash
npm install
npm run dev
```

The Vite development server starts at `http://localhost:5173`.

To connect the website to the API, copy the frontend `.env.example` to `.env.local` and set `VITE_API_URL`. Set `VITE_MINECRAFT_SERVER_IP` only after the actual server address is decided.

### Run the API

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

The API listens on port 8787 by default. Configure `DATABASE_URL` with a PostgreSQL connection string to enable persistent feedback. Configure `MINECRAFT_HOST` and `MINECRAFT_PORT` to enable live server status.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service and database health |
| GET | `/api/status` | Cached Minecraft Java server status |
| POST | `/api/feedback` | Store a short community suggestion |

The feedback endpoint stores only the message and creation time. It does not store a name, email address, or IP address. Requests are validated and rate-limited. Do not send private or personal information through the suggestion form.

Minecraft status is fetched through the documented mcstatus.io Java status API. The older `minecraft-server-util` npm package is intentionally not used because it has been deprecated.

## Deploy

### 1. GitHub Pages (frontend)

The workflow at `.github/workflows/deploy-pages.yml` builds the Vite site and deploys `dist/` to GitHub Pages on every push to `main`.

The project Pages base path is configured as `/ZentrixCraft/`. Before the first deployment, open **Settings → Pages → Build and deployment** in this repository and select **GitHub Actions**. The connected GitHub integration cannot create the initial Pages site for this repository, so this one-time setting must be enabled manually.

Optional repository Actions variables:
- `VITE_API_URL`: public URL of the deployed Node.js API.
- `VITE_MINECRAFT_SERVER_IP`: public Minecraft server address.

Add them under **Settings → Secrets and variables → Actions → Variables**. These are public frontend build values, never credentials.

### 2. Node.js API

The root `render.yaml` describes a Node.js web service rooted at `server/`. Create a Render Blueprint from this repository and provide:
- `DATABASE_URL`: a PostgreSQL connection string.
- `MINECRAFT_HOST`: the actual Minecraft server hostname (optional until launch).

After the API is deployed, set `VITE_API_URL` in GitHub repository Actions variables and push to `main` to rebuild the frontend with the live API URL. Set the API's `ALLOWED_ORIGINS` to the exact website origin (for this repository's GitHub Pages URL: `https://hiradfrj.github.io`).

## Security notes

- No secret is embedded in the frontend.
- API request bodies are size-limited and validated.
- Helmet security headers, a strict CORS allow-list, parameterized SQL, and global/per-route rate limits are enabled.
- Feedback content is limited to 1,000 characters and does not collect contact details.
- Keep production credentials in the hosting provider's environment settings, not in Git.

## Brand

The original vector logo is maintained at `src/assets/zentrixcraft.svg`, and the matching public icon is maintained at `public/favicon.svg` and `public/zentrixcraft.svg`. It takes visual cues from the supplied icon and the dark, minimal ZentrixPad theme.

## License

No license has been assigned yet. Ask the repository owner before reusing or redistributing the project.
