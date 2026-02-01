# Knowledge Base AI

RAG-powered knowledge base for intelligent document search.

## Features

- 📄 Upload documents (PDF, TXT, MD)
- 🔍 Semantic search with embeddings
- 💬 Ask questions in natural language
- 📚 Context-aware answers with sources
- 🗂️ Document management

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **AI**: OpenAI Embeddings + GPT-4o
- **Styling**: Tailwind CSS
- **Storage**: File-based with vector search

## Getting Started

```bash
npm install
cp .env.example .env  # Add your OPENAI_API_KEY
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents` | Upload and index document |
| GET | `/api/documents` | List all documents |
| POST | `/api/ask` | Ask a question |

## Demo Mode

Works without API key using keyword search.

## License

MIT
