# LLMesh

A self-hosted, OpenAI-compatible gateway for intelligent multi-provider LLM routing and automatic failover.

## Tech Stack

- **Runtime:** Node.js (ESM)
- **Framework:** Express 5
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
```

| Variable | Description | Required | Default / Example |
| --- | --- | --- | --- |
| `PORT` | Port the Express server listens on | No | `11335` |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | Yes | `development` |
| `MONGODB_URI` | MongoDB connection string | Yes | `mongodb://localhost:27017/llmesh` |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID for ID token verification | Yes | `your-google-client-id` |
| `JWT_ACCESS_SECRET` | Secret key used to sign JWT access tokens | Yes | `your-access-secret` |
| `JWT_REFRESH_SECRET` | Secret key used to sign JWT refresh tokens | Yes | `your-refresh-secret` |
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
node dist/server.js
```

## API Endpoints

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

Verifies a Google ID token, creates or loads the user in MongoDB, and sets `accessToken` (10m) and `refreshToken` `httpOnly` cookies.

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

### `POST /api/v1/auth/logout`

Logout route (currently a stub in `src/controllers/authController.ts`; not yet implemented).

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
│   │   └── authController.ts      # Auth request handlers
│   ├── middlewares/
│   │   ├── errorHandler.ts        # Global Express error handler
│   │   └── validate.ts            # Zod request body validation middleware
│   ├── models/
│   │   └── User.ts                # Mongoose User schema & model
│   ├── routes/
│   │   └── authRoutes.ts          # /api/v1/auth routes
│   ├── utils/
│   │   └── token.ts               # JWT generation, cookies, and token hashing
│   ├── validators/
│   │   └── authValidator.ts       # Zod schemas for auth requests
│   ├── app.ts                     # Express application setup & routes
│   └── server.ts                  # Server bootstrap & graceful shutdown
├── dist/                          # Compiled JavaScript output
├── .env.example                   # Example environment variables
├── package.json
└── tsconfig.json
```

## License

[MIT](./LICENSE)
