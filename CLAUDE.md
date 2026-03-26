# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

CodeTeacher is an educational code explanation tool powered by AI (Claude via OpenRouter API). It provides interactive line-by-line and multi-line range code explanations, architectural analysis, and context-aware chat with quick action buttons.

**Stack:** FastAPI (Python 3.11+) backend + React 18 TypeScript frontend with Vite, Monaco Editor, Zustand state management, and Tailwind CSS.

## Development Commands

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Testing
pytest                        # All tests
pytest tests/test_repos.py -v # Single file
pytest --cov                  # With coverage
```

### Frontend
```bash
cd frontend
npm install
npm run dev      # Dev server at http://localhost:5173
npm run build    # Production build
```

### Quick Start Scripts

**Linux / macOS:**
```bash
./start.sh           # Start both servers
./start-backend.sh   # Sets up venv, installs deps, runs FastAPI
./start-frontend.sh  # Installs npm deps, starts Vite
./verify-project.sh  # Full project verification
```

**Windows (Command Prompt):**
```cmd
start.bat            # Start both servers
start-backend.bat    # Sets up venv, installs deps, runs FastAPI
start-frontend.bat   # Installs npm deps, starts Vite
verify-project.bat   # Full project verification
```

## Architecture

```
Frontend (React/TypeScript)          Backend (FastAPI/Python)
├── App.tsx (root, split panes)      ├── main.py (entry, CORS, routers)
├── components/                       ├── routers/
│   ├── code/CodeEditor.tsx          │   ├── repos.py   POST /api/repos/load
│   ├── explanation/ExplanationPanel │   ├── files.py   GET /api/files/content
│   ├── chat/ChatBox.tsx             │   ├── explain.py /api/explain/*
│   └── settings/ModelSettings.tsx   │   └── chat.py    /api/chat/stream
├── store/codeStore.ts (Zustand)     ├── services/
├── services/api.ts (HTTP/WebSocket) │   ├── openrouter.py (AI API client)
└── config/models.ts (AI models)     │   ├── repo_manager.py (Git/local)
                                     │   ├── code_parser.py (context)
                                     │   └── explanation_cache.py (LRU)
                                     └── models/schemas.py (Pydantic)
```

### Key Patterns

- **Frontend state:** Zustand store with localStorage persistence (`codeStore.ts`)
  - `selectedLine` / `selectedRange` — single line click vs. multi-line drag; `setSelectedLine` clears `selectedRange` and vice versa
- **API communication:** REST for CRUD, WebSocket for streaming AI responses
  - Explain stream accepts `type: 'line'` (LineExplainRequest), `type: 'range'` (RangeExplainRequest), or `type: 'architecture'` (ArchitectureRequest)
- **Resizable panels:** Allotment splits — horizontal in `App.tsx` (editor | explanation), vertical in `ExplanationPanel.tsx` (explanation | chat)
- **Vite proxy:** `/api` routes proxied to `:8000` in development
- **AI integration:** All requests require OpenRouter API key stored client-side
- **Caching:** In-memory LRU cache for explanations with TTL support
- **Quick actions:** `ChatBox.tsx` defines `QUICK_ACTIONS` array — context-filtered buttons that send predefined prompts (architecture, diagrams, examples, bugs, summary)

## API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/repos/load` | POST | Load local or GitHub repository |
| `/api/files/content` | GET | Get file content with language detection |
| `/api/explain/line` | POST | Explain single line |
| `/api/explain/range` | POST | Explain code range |
| `/api/explain/architecture` | POST | Full codebase analysis |
| `/api/explain/stream` | WS | Streaming explanations |
| `/api/chat/stream` | WS | Streaming chat responses |

## Testing

Backend tests use pytest with async support. Test files follow `test_*.py` pattern in `backend/tests/`.

```bash
# Run specific test
pytest tests/test_services.py::test_code_parser -v

# Run with output
pytest -s tests/test_repos.py
```

## Environment

- Backend runs on port 8000 (FastAPI with Swagger docs at `/docs`)
- Frontend runs on port 5173 (Vite dev server)
- No `.env` required for basic operation; OpenRouter API key entered in UI
