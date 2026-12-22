# LLMesh

A self-hosted, OpenAI-compatible gateway for intelligent multi-provider LLM routing and automatic failover.

## Tech Stack

- **Runtime:** Node.js (ESM)
- **Framework:** Express 5 (`cors`, `cookie-parser`)
- **Language:** TypeScript
- **Database:** MongoDB (Mongoose)
- **Authentication:** Google OAuth (`google-auth-library`), JWT (`jsonwebtoken`)
- **Validation:** Zod
- **Logging:** Pino (`pino`, `pino-pretty`)
- **Dev Runner:** `tsx`
- **Config:** `dotenv`

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB (local instance or hosted URI)
- Google OAuth Client ID

### Installation

```bash
npm install
```

### Configuration

Copy `.env.example` to `.env` in the project root and set the required values:

```bash
cp .env.example .env
```

```env
PORT=11335
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/llmesh
GOOGLE_CLIENT_ID=your-google-client-id
JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret
SECRET_KEY=your-base64-encoded-32-byte-key
```

To generate a 32-byte base64 key for `SECRET_KEY`:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

| Variable | Description | Required | Default / Example |
| --- | --- | --- | --- |
| `PORT` | Port the Express server listens on | No | `11335` |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | Yes | `development` |
| `MONGODB_URI` | MongoDB connection string | Yes | `mongodb://localhost:27017/llmesh` |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID for ID token verification | Yes | `your-google-client-id` |
| `JWT_ACCESS_SECRET` | Secret key used to sign JWT access tokens | Yes | `your-access-secret` |
| `JWT_REFRESH_SECRET` | Secret key used to sign JWT refresh tokens | Yes | `your-refresh-secret` |
| `SECRET_KEY` | Base64-encoded 32-byte key for encrypting provider credentials (AES-256-GCM) | Yes | Generated via `randomBytes(32)` |
| `LOG_LEVEL` | Pino log level (`fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent`) | No | `info` (`silent` in `test`) |
| `LOG_PRETTY` | Enable pretty-printed logs (`true` / `false`) | No | Enabled unless `NODE_ENV` is `production` or `test` |

### Running Locally

Start the development server with file watching:

```bash
npm run dev
```

Or run once without watching:

```bash
npm start
```

### Building

Compile TypeScript to `dist/`:

```bash
npm run build
```

Then run the compiled server with:

```bash
npm run serve
```

*(Runs `node dist/server.js`.)*

## API Endpoints

Protected endpoints accept either the `accessToken` `httpOnly` cookie or an `Authorization: Bearer <accessToken>` header.

### `GET /api/v1/health`

Health check endpoint.

**Response (`200 OK`):**

```json
{
  "status": "ok",
  "service": "llmesh"
}
```

### `POST /api/v1/auth/login`

Verifies a Google ID token, creates or loads the user in MongoDB, stores a SHA-256 hash of the refresh token, and sets `accessToken` (10m) and `refreshToken` (30d) `httpOnly` cookies.

**Request Body:**

```json
{
  "credential": "<google-id-token>"
}
```

**Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Logged in successfully",
  "user": {
    "id": "...",
    "name": "...",
    "email": "...",
    "picture": "..."
  }
}
```

### `GET /api/v1/auth/me`

**Auth required.** Returns the currently authenticated user's profile.

**Response (`200 OK`):**

```json
{
  "success": true,
  "user": {
    "id": "...",
    "name": "...",
    "email": "...",
    "picture": "..."
  }
}
```

### `POST /api/v1/auth/refresh`

Reads the `refreshToken` cookie, verifies the JWT and matches its SHA-256 hash against the database, rotates both tokens, persists the new refresh token hash, and sets fresh `httpOnly` cookies.

**Response (`200 OK`):**

```json
{
  "success": true
}
```

### `POST /api/v1/auth/logout`

**Auth required.** Unsets the stored `refreshToken` in MongoDB and clears both auth cookies.

**Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

## Project Structure

```text
.
├── src/
│   ├── adapters/                  # Provider adapters (planned)
│   ├── config/
│   │   ├── connectDB.ts           # MongoDB connection setup
│   │   ├── env.ts                 # Environment variable loading & validation
│   │   ├── google.ts              # Google OAuth2 client setup
│   │   └── logger.ts              # Pino logger configuration
│   ├── controllers/
│   │   └── auth.controller.ts     # Auth handlers (login, me, refresh, logout)
│   ├── middlewares/
│   │   ├── auth.middleware.ts     # JWT access token verification middleware
│   │   ├── errorHandler.ts        # Global Express error handler
│   │   └── validate.ts            # Zod request body validation middleware
│   ├── models/
│   │   ├── ProviderCredential.ts  # Mongoose schema for encrypted LLM provider keys
│   │   └── User.ts                # Mongoose User schema & model
│   ├── routes/
│   │   └── auth.route.ts          # /api/v1/auth routes
│   ├── services/
│   │   └── encryption.service.ts  # AES-256-GCM encryption/decryption helpers
│   ├── types/
│   │   └── express.d.ts           # Express Request type augmentation (req.user)
│   ├── utils/
│   │   ├── clearAuthCookies.ts    # Helper to clear auth cookies
│   │   ├── cookies.ts             # Helper to set auth cookies
│   │   └── token.ts               # JWT sign/verify and SHA-256 token hashing
│   ├── validators/
│   │   └── authValidator.ts       # Zod schemas for auth requests
│   ├── app.ts                     # Express application setup & routes
│   └── server.ts                  # Server bootstrap & graceful shutdown
├── dist/                          # Compiled JavaScript output
├── .env.example                   # Example environment variables
├── LICENSE
├── package.json
└── tsconfig.json
```

## License

[MIT + NO CLAUDE License (MITNC-1.0)](./LICENSE)
