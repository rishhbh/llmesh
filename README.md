# LLMesh

**A self-hosted, OpenAI-compatible gateway for intelligent multi-provider LLM routing and automatic failover.**

LLMesh centralizes your LLM provider API keys behind a single, encrypted control plane. Store credentials for OpenAI, Anthropic, Gemini, Groq, xAI, Cerebras, Mistral, DeepSeek, and OpenRouter with AES-256-GCM encryption, authenticate via Google OAuth with rotating JWT sessions, and manage keys through a clean REST API.

> **Status:** Early active development. Authentication, rotating session management, and encrypted provider credential management are implemented. Provider adapters and the OpenAI-compatible routing/failover proxy are next on the roadmap.

---

## Key Features

- **Encrypted Credential Vault** — Provider API keys are encrypted at rest with **AES-256-GCM** using a unique random 12-byte IV and 16-byte authentication tag per record. Raw keys are never returned by the API.
- **Google OAuth + Rotating JWT Sessions** — Stateless short-lived access tokens (`10m`) paired with database-backed, SHA-256-hashed refresh tokens (`30d`) that rotate on every refresh.
- **Multi-Provider Ready** — Supports credentials for 9 providers out of the box (`openai`, `anthropic`, `gemini`, `groq`, `xai`, `cerebras`, `mistral`, `deepseek`, `openrouter`), indexed per user and provider.
- **Strict Input Validation & Config Fail-Fast** — Request payloads are validated with Zod; missing or invalid environment variables fail fast on startup with structured Pino logging.
- **Graceful Shutdown** — Handles `SIGINT` and `SIGTERM` by closing the HTTP server before disconnecting from MongoDB.

---

## Security Architecture

### Credential Encryption (`AES-256-GCM`)

Provider API keys are encrypted in [`src/services/encryption.service.ts`](./src/services/encryption.service.ts) using Node.js `node:crypto` before being written to MongoDB:

- **Algorithm:** `aes-256-gcm` (authenticated encryption providing both confidentiality and integrity)
- **Key:** 32-byte key loaded from base64-encoded `SECRET_KEY` (validated to be exactly 32 bytes at startup)
- **IV:** Cryptographically random 12-byte nonce generated per encryption call
- **Auth Tag:** 16-byte GCM authentication tag verified on every decryption
- **Storage Format:** Base64-encoded concatenation of the binary components:

```text
base64( [ IV (12 bytes) | Auth Tag (16 bytes) | Ciphertext (variable) ] )
```

### Data & Transport Protections

| Layer | Implementation |
| --- | --- |
| **Sensitive DB fields** | `encryptedKey` (`ProviderCredential`) and `refreshToken` (`User`) use `select: false` and are excluded from default queries |
| **Refresh token hashing** | Stored as a **SHA-256** hex digest (`node:crypto`), never in plaintext |
| **Auth cookies** | `httpOnly: true`, `secure: true`, `sameSite: "none"` |
| **CORS** | Restricted to `CLIENT_URL` with `credentials: true` |
| **Error handling** | Global Express error handler hides stack traces and internal messages when `NODE_ENV=production` |

---

## Authentication Flow

LLMesh uses Google ID token verification to bootstrap a dual-token JWT session:

```mermaid
sequenceDiagram
    actor Client
    participant API as LLMesh API
    participant Google as Google OAuth
    participant DB as MongoDB

    Client->>API: POST /api/v1/auth/login { credential }
    API->>Google: Verify ID token (audience: GOOGLE_CLIENT_ID)
    Google-->>API: Verified payload (sub, email, email_verified, name, picture)
    API->>DB: Find or create User by googleId
    API->>API: Sign accessToken (10m) & refreshToken (30d)
    API->>DB: Store SHA-256 hash of refreshToken
    API-->>Client: 200 OK + Set-Cookie (accessToken, refreshToken)

    Client->>API: Protected request (cookie or Bearer accessToken)
    API->>API: Verify JWT with JWT_ACCESS_SECRET
    API-->>Client: 200 OK (scoped to req.user.id)

    Client->>API: POST /api/v1/auth/refresh (refreshToken cookie)
    API->>API: Verify JWT with JWT_REFRESH_SECRET
    API->>DB: Match SHA-256(refreshToken) against stored hash
    API->>DB: Rotate & save new SHA-256(refreshToken)
    API-->>Client: 200 OK + fresh accessToken & refreshToken cookies

    Client->>API: POST /api/v1/auth/logout
    API->>DB: Unset stored refreshToken hash
    API-->>Client: 200 OK + clear auth cookies
```

1. **Login** — Client sends a Google ID token. The server verifies it with `google-auth-library`, requires `email_verified === true`, finds or creates the user, issues both JWTs, stores only the SHA-256 hash of the refresh token, and sets both tokens as `httpOnly` cookies.
2. **Authorization** — Protected routes accept either the `accessToken` cookie **or** an `Authorization: Bearer <accessToken>` header.
3. **Rotation** — `POST /api/v1/auth/refresh` validates the cookie JWT and its stored SHA-256 hash, rotates **both** tokens, persists the new hash, and replaces the cookies. Any mismatch, expiration, or missing token clears the cookies and returns `401`.
4. **Logout** — Unsets the persisted refresh token hash in MongoDB (immediately invalidating further refreshes) and clears both cookies.

---

## API Reference

Base path: `/api/v1`

### Summary

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | Service health check |
| `POST` | `/api/v1/auth/login` | Public | Sign in with a Google ID token |
| `GET` | `/api/v1/auth/me` | Required | Get the authenticated user's profile |
| `POST` | `/api/v1/auth/refresh` | Refresh cookie | Rotate access and refresh tokens |
| `POST` | `/api/v1/auth/logout` | Required | Revoke refresh token and clear cookies |
| `POST` | `/api/v1/provider/credentials` | Required | Encrypt and store a provider API key |
| `GET` | `/api/v1/provider/credentials` | Required | List all provider credentials for the user |
| `GET` | `/api/v1/provider/credentials/:id` | Required | Fetch metadata for a single credential |
| `PATCH` | `/api/v1/provider/credentials/:id` | Required | Update a credential's API key and/or label |
| `DELETE` | `/api/v1/provider/credentials/:id` | Required | Delete a provider credential |

### Health

#### `GET /api/v1/health`

```json
{
  "status": "ok",
  "service": "llmesh"
}
```

### Authentication

#### `POST /api/v1/auth/login`

Request body:

```json
{
  "credential": "<google-id-token>"
}
```

Response (`200 OK`) — sets `accessToken` (`10m`) and `refreshToken` (`30d`) `httpOnly` cookies:

```json
{
  "success": true,
  "message": "Logged in successfully",
  "user": {
    "id": "...",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "picture": "https://..."
  }
}
```

#### `GET /api/v1/auth/me`

Response (`200 OK`):

```json
{
  "success": true,
  "user": {
    "id": "...",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "picture": "https://..."
  }
}
```

#### `POST /api/v1/auth/refresh`

Reads the `refreshToken` cookie, rotates both tokens, and returns:

```json
{
  "success": true
}
```

#### `POST /api/v1/auth/logout`

Response (`200 OK`) — unsets the stored refresh token hash and clears auth cookies:

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### Provider Credentials

All `/api/v1/provider/*` endpoints are scoped to the authenticated user. Encrypted keys (`encryptedKey`) are never returned in responses.

**Supported `provider` values:** `openai`, `anthropic`, `gemini`, `groq`, `xai`, `cerebras`, `mistral`, `deepseek`, `openrouter`

**Credential `status` values:** `active` (default), `disabled`, `invalid`

#### `POST /api/v1/provider/credentials`

Request body (validated with Zod — `credential` non-empty trimmed string, `label` trimmed 1–32 chars):

```json
{
  "provider": "openai",
  "credential": "sk-...",
  "label": "Production key"
}
```

Response (`201 Created`):

```json
{
  "success": true,
  "message": "Provider created successfully",
  "data": {
    "id": "...",
    "provider": "openai",
    "label": "Production key",
    "status": "active",
    "createdAt": "2026-12-22T15:00:00.000Z"
  }
}
```

#### `GET /api/v1/provider/credentials`

Response (`200 OK`):

```json
{
  "success": true,
  "count": 1,
  "credentials": [
    {
      "_id": "...",
      "provider": "openai",
      "label": "Production key",
      "status": "active",
      "createdAt": "2026-12-22T15:00:00.000Z",
      "updatedAt": "2026-12-22T15:00:00.000Z"
    }
  ]
}
```

#### `GET /api/v1/provider/credentials/:id`

Response (`200 OK`):

```json
{
  "success": true,
  "credential": {
    "_id": "...",
    "provider": "openai",
    "label": "Production key",
    "status": "active",
    "createdAt": "2026-12-22T15:00:00.000Z",
    "updatedAt": "2026-12-22T15:00:00.000Z"
  }
}
```

#### `PATCH /api/v1/provider/credentials/:id`

Request body (schema accepts `credential` and/or `label`; at least one field must be provided):

```json
{
  "credential": "sk-new-...",
  "label": "Rotated key"
}
```

Response (`200 OK`):

```json
{
  "success": true,
  "message": "Updated credential successfully.",
  "data": {
    "id": "...",
    "provider": "openai",
    "label": "Rotated key",
    "status": "active",
    "createdAt": "2026-12-22T15:00:00.000Z"
  }
}
```

#### `DELETE /api/v1/provider/credentials/:id`

Response (`200 OK`):

```json
{
  "success": true,
  "message": "Credential deleted successfully."
}
```

### Error Format

Validation failures (`400`) include Zod issue details:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": []
}
```

Other errors follow:

```json
{
  "success": false,
  "message": "..."
}
```

---

## Getting Started

### Prerequisites

- Node.js (ESM support)
- npm
- MongoDB (local instance or hosted URI)
- Google OAuth 2.0 Client ID

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in all required variables:

```bash
cp .env.example .env
```

Generate a 32-byte base64 key for `SECRET_KEY`:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

```env
PORT=11335
NODE_ENV=development
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/llmesh
GOOGLE_CLIENT_ID=your-google-client-id
JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret
SECRET_KEY=your-base64-encoded-32-byte-key
```

| Variable | Description | Required | Default / Example |
| --- | --- | --- | --- |
| `PORT` | HTTP port for the Express server | No | `11335` |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | Yes | `development` |
| `CLIENT_URL` | Allowed CORS origin for browser clients (`credentials: true`) | Yes | `http://localhost:3000` |
| `MONGODB_URI` | MongoDB connection string | Yes | `mongodb://localhost:27017/llmesh` |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID for ID token verification | Yes | `your-google-client-id` |
| `JWT_ACCESS_SECRET` | Secret used to sign/verify `10m` access tokens | Yes | `your-access-secret` |
| `JWT_REFRESH_SECRET` | Secret used to sign/verify `30d` refresh tokens | Yes | `your-refresh-secret` |
| `SECRET_KEY` | Base64-encoded 32-byte key for AES-256-GCM encryption | Yes | Generated via `randomBytes(32)` |
| `LOG_LEVEL` | Pino log level (`fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent`) | No | `info` (`silent` in `test`) |
| `LOG_PRETTY` | Enable pretty-printed logs (`true` / `false`) | No | Enabled unless `NODE_ENV` is `production` or `test` |

### 3. Run the server

```bash
# Development (watch mode)
npm run dev

# Single run via tsx
npm start

# Production build & run
npm run build
npm run serve
```

> **Note:** Auth cookies are issued with `secure: true` and `sameSite: "none"`, so browser clients sending cookies require HTTPS (or a browser localhost exception). Alternatively, pass `Authorization: Bearer <accessToken>` on protected endpoints.

---

## Tech Stack

- **Runtime:** Node.js (ESM)
- **Language:** TypeScript 7
- **Framework:** Express 5 (`cors`, `cookie-parser`)
- **Database:** MongoDB with Mongoose 9
- **Auth:** Google OAuth (`google-auth-library`), JWT (`jsonwebtoken`), SHA-256 (`node:crypto`)
- **Encryption:** AES-256-GCM (`node:crypto`)
- **Validation:** Zod 4
- **Logging:** Pino (`pino`, `pino-pretty`)
- **Tooling:** `tsx`, `dotenv`

---

## Project Structure

```text
.
├── src/
│   ├── adapters/                  # LLM provider adapters (planned)
│   ├── config/
│   │   ├── connectDB.ts           # MongoDB connection setup
│   │   ├── env.ts                 # Env loading & fail-fast validation
│   │   ├── google.ts              # Google OAuth2 client
│   │   └── logger.ts              # Pino logger configuration
│   ├── controllers/
│   │   ├── auth.controller.ts     # login, me, refresh, logout
│   │   └── provider.controller.ts # Provider credential CRUD handlers
│   ├── middlewares/
│   │   ├── auth.middleware.ts     # Access token verification (cookie / Bearer)
│   │   ├── errorHandler.ts        # Global Express error handler
│   │   └── validate.ts            # Zod request body validator
│   ├── models/
│   │   ├── ProviderCredential.ts  # Encrypted provider API key schema
│   │   └── User.ts                # User & hashed refresh token schema
│   ├── routes/
│   │   ├── auth.route.ts          # /api/v1/auth routes
│   │   └── provider.route.ts      # /api/v1/provider routes
│   ├── services/
│   │   └── encryption.service.ts  # AES-256-GCM encrypt / decrypt
│   ├── types/
│   │   └── express.d.ts           # Express Request augmentation (req.user)
│   ├── utils/
│   │   ├── clearAuthCookies.ts    # Clear access & refresh cookies
│   │   ├── cookies.ts             # Set access & refresh cookies
│   │   ├── getAuthenticatedUser.ts# Extract authenticated user ID
│   │   └── token.ts               # JWT sign/verify & SHA-256 hashing
│   ├── validators/
│   │   ├── auth.validator.ts      # Zod schemas for auth endpoints
│   │   └── provider.validator.ts  # Zod schemas for credential endpoints
│   ├── app.ts                     # Express app, middleware & routes
│   └── server.ts                  # Bootstrap & graceful shutdown
├── .env.example
├── LICENSE
├── package.json
└── tsconfig.json
```

---

## Roadmap

- [x] Google OAuth login with rotating JWT sessions (SHA-256 hashed refresh tokens)
- [x] AES-256-GCM encrypted provider credential vault & CRUD API
- [ ] Provider adapters (OpenAI, Anthropic, Gemini, Groq, xAI, Cerebras, Mistral, DeepSeek, OpenRouter)
- [ ] OpenAI-compatible chat completions endpoint with intelligent routing
- [ ] Automatic failover across configured providers and key health tracking

---

## License

[MIT + NO CLAUDE License (MITNC-1.0)](./LICENSE)
