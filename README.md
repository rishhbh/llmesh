# LLMesh

A self-hosted, OpenAI-compatible gateway for intelligent multi-provider LLM routing and automatic failover.

## Tech Stack

- **Runtime:** Node.js (ESM)
- **Framework:** Express 5
- **Language:** TypeScript
- **Database:** MongoDB (Mongoose)
- **Dev Runner:** `tsx`
- **Config:** `dotenv`

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB (local instance or hosted URI)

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
MONGODB_URI=mongodb://localhost:27017/llmesh
```

| Variable | Description | Required | Example |
| --- | --- | --- | --- |
| `PORT` | Port the Express server listens on | Yes | `11335` |
| `MONGODB_URI` | MongoDB connection string | Yes | `mongodb://localhost:27017/llmesh` |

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

## API Endpoints

### `GET /`

Health check endpoint.

**Response (`200 OK`):**

```json
{
  "status": "ok",
  "service": "llmesh"
}
```

## Project Structure

```text
.
├── src/
│   ├── config/
│   │   ├── connectDB.ts   # MongoDB connection setup
│   │   └── env.ts         # Environment variable loading & validation
│   ├── app.ts             # Express application setup & routes
│   └── server.ts          # Server bootstrap & graceful shutdown
├── dist/                  # Compiled JavaScript output
├── .env.example           # Example environment variables
├── package.json
└── tsconfig.json
```

## License

[MIT](./LICENSE)
