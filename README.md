# LLMesh

An LLM gateway built with TypeScript and Express.

## Tech Stack

- **Runtime:** Node.js (ESM)
- **Framework:** Express 5
- **Language:** TypeScript
- **Dev Runner:** `tsx`
- **Config:** `dotenv`

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
npm install
```

### Configuration

Create a `.env` file in the project root if you want to override defaults:

```env
PORT=3000
```

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Port the Express server listens on | `3000` |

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
│   └── server.ts      # Express application entry point
├── dist/              # Compiled JavaScript output
├── package.json
└── tsconfig.json
```

## License

[MIT](./LICENSE)
