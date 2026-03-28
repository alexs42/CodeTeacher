# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

CodeTeacher is an educational code explanation tool powered by AI (Claude via OpenRouter API). It provides interactive line-by-line and multi-line range code explanations, agentic 4-phase architectural analysis, and context-aware chat with quick action buttons.

**Stack:** FastAPI (Python 3.10–3.13) backend + React 18 TypeScript frontend with Vite, Monaco Editor, Zustand state management, and Tailwind CSS.

**Deployment:** Cross-platform — native .bat scripts for Windows, .sh scripts for Linux/macOS. PyInstaller single-exe build available (`build.bat`). See `DEPLOYMENT_GUIDE.md` for beginner-friendly Windows setup.

## Development Commands

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Testing
pytest                        # All tests (125 tests)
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

### Building Standalone Executable

```cmd
build.bat            # Builds dist/CodeTeacher/CodeTeacher.exe
```

Uses PyInstaller `--onedir` mode. Output is `dist/CodeTeacher/` — zip and distribute. Users unzip, double-click `CodeTeacher.exe`, browser opens automatically. No Python or Node.js required on the target machine.

`build.bat` runs 5 steps: prerequisite check (auto-finds Python 3.10–3.13 via `py` launcher, rejects 3.14+), frontend build, Python venv setup with pip error checking, dist folder pre-clean with retry (handles Dropbox file locks), and PyInstaller bundling.

## Architecture

```
Frontend (React/TypeScript)              Backend (FastAPI/Python)
├── App.tsx (root, split panes)          ├── main.py (entry, CORS, static serving)
│                                         ├── run_app.py (PyInstaller entry point)
├── components/                           ├── routers/
│   ├── code/CodeEditor.tsx              │   ├── repos.py   POST /api/repos/load
│   ├── context/ContextPanel.tsx         │   ├── files.py   GET /api/files/content
│   │   ├── RepoOverview.tsx (tier 1)    │   ├── explain.py /api/explain/* + WS
│   │   ├── FileSummary.tsx  (tier 2)    │   └── chat.py    /api/chat/stream
│   │   └── LineExplanation.tsx (tier 3) ├── services/
│   ├── architecture/PhaseTracker.tsx    │   ├── openrouter.py (AI API + prompts)
│   ├── chat/ChatBox.tsx                 │   ├── repo_manager.py (Git/local)
│   └── settings/SettingsModal.tsx       │   ├── code_parser.py (context + imports)
├── hooks/useArchitectureAnalysis.ts     │   ├── explanation_cache.py (LRU)
├── store/codeStore.ts (Zustand)         │   ├── architecture_agent.py (4-phase)
├── services/api.ts (HTTP/WebSocket)     │   ├── architecture_store.py (context+disk)
└── config/models.ts (AI models)         │   └── persistent_store.py (disk cache)
                                          └── models/schemas.py (Pydantic)
```

### Key Patterns

- **Frontend state:** Zustand store with localStorage persistence (`codeStore.ts`)
  - `selectedLine` / `selectedRange` — single line click vs. multi-line drag; `setSelectedLine` clears `selectedRange` and vice versa
  - `activeView` — toggles between `'explanation'` and `'architecture'` tabs in ExplanationPanel
  - `hasArchitectureContext` — true when architecture analysis is stored server-side, enables context-enriched explanations
- **API communication:** REST for CRUD, WebSocket for streaming AI responses
  - Explain stream accepts `type: 'line'`, `type: 'range'`, `type: 'architecture'`, or `type: 'architecture_agent'`
  - Architecture agent WebSocket sends `phase` events (progress tracking) + `chunk` events (streaming markdown) + `end` event
- **Architecture Agent** (`architecture_agent.py`): 4-phase analysis
  - Phase 1: Structure scan (pure Python, no LLM) — file counts, framework detection, config files
  - Phase 2: Key file identification (1 LLM call) — selects 8-15 significant files via JSON response
  - Phase 3: Deep analysis (1 LLM call) — reads files, extracts imports per language, analyzes component roles/patterns
  - Phase 4: Synthesis (1 LLM call, streamed) — produces markdown overview + condensed context block
  - Context block stored in `architecture_store` (in-memory, keyed by repo_id), auto-injected into subsequent line/range explanation prompts
  - **File-specific context**: `architecture_store.get_file_context()` builds a path-indexed component map with reverse deps. Line explanations get targeted context (file role, imports, importers) instead of generic overview. Falls back to cross-referencing imports for files not in the 8-15 key file set.
- **Folder browser**: `GET /api/repos/browse` endpoint lists filesystem directories. `FolderBrowser.tsx` modal lets users navigate and select folders visually instead of typing paths.
- **Three-tier context display**: ContextPanel replaces ExplanationPanel with breadcrumb navigation (repo > file > line). Tier 1: RepoOverview (auto-analysis + cached architecture). Tier 2: FileSummary (streamed file summary with connections). Tier 3: LineExplanation (line-level explanation with repo+file context). Uses `useArchitectureAnalysis` hook for shared analysis logic.
- **Persistent storage** (`persistent_store.py`): Analysis cached to disk at `C:\CodeTeacher\` (Windows) or `~/.codeteacher/` (Linux/Mac). Per-repo directories keyed by path hash. Architecture analysis + file summaries survive server restarts. `architecture_store.py` writes through to disk on save.
- **Auto-analysis on repo load**: Frontend auto-triggers architecture analysis when a repo is loaded (if no cached analysis exists). If cached, loads instantly. `RepoLoadResponse.has_cached_analysis` tells the frontend which path to take.
- **File summaries**: WS type `file_summary` streams educational file summaries (purpose, role, key components, connections). Cached persistently by content hash.
- **Resizable panels:** Allotment splits — horizontal in `App.tsx` (editor | context), vertical in `ContextPanel.tsx` (content | chat)
- **Production mode:** `IS_PRODUCTION = getattr(sys, 'frozen', False)` — when running as PyInstaller bundle, FastAPI serves frontend static files from `frontend_dist/`, CORS is disabled (same-origin), and a catch-all SPA route serves `index.html`
- **Vite proxy:** `/api` routes proxied to `:8000` in development
- **WebSocket URL:** `api.ts` derives WebSocket URL from `window.location.host` (works for both dev proxy and production same-origin)
- **AI integration:** All requests require OpenRouter API key stored client-side
- **Models:** Claude Opus 4.6 (default), GPT-5.4 (reasoning), Gemini 3.1 Pro (reasoning), Gemini 3.0 Flash. Config in `frontend/src/config/models.ts`, reasoning models set in `backend/services/openrouter.py` `REASONING_MODELS`
- **Caching:** In-memory LRU cache for explanations with TTL support
- **Quick actions:** `ChatBox.tsx` defines `QUICK_ACTIONS` array — "Analyze architecture" triggers the agent panel; others send chat messages

## API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/repos/browse` | GET | Browse filesystem directories for repo selection |
| `/api/repos/load` | POST | Load repository (returns `has_cached_analysis`) |
| `/api/files/content` | GET | Get file content with language detection |
| `/api/files/tree` | GET | Get repository file tree |
| `/api/explain/line` | POST | Explain single line |
| `/api/explain/range` | POST | Explain code range |
| `/api/explain/architecture` | POST | Legacy single-pass architecture analysis |
| `/api/explain/architecture-status/{repo_id}` | GET | Check if architecture analysis exists + staleness |
| `/api/explain/architecture-content/{repo_id}` | GET | Get cached architecture overview markdown |
| `/api/explain/file-context/{repo_id}` | GET | Get file-specific architecture context |
| `/api/explain/file-summary/{repo_id}` | GET | Get cached file summary |
| `/api/explain/stream` | WS | Streaming (line, range, architecture, architecture_agent, file_summary, analyze_file) |
| `/api/chat/stream` | WS | Streaming chat responses |

## Testing

Backend tests use pytest with async support (141 tests). Test files follow `test_*.py` pattern in `backend/tests/`.

Frontend tests use vitest (21 tests in `frontend/src/config/models.test.ts`). Note: vitest may timeout under WSL2 due to worker fork issues — this is an environment issue, not a code issue.

E2E tests use Playwright in `e2e/`. The `playwright.config.ts` auto-detects Windows vs Linux for startup scripts. E2E tests use dynamic `path.resolve(__dirname, '..')` for repo paths (no hardcoded Unix paths).

```bash
# Backend
cd backend && pytest -q

# Frontend
cd frontend && npx vitest run

# E2E
npx playwright test
```

## Environment

- Backend runs on port 8000 (FastAPI with Swagger docs at `/docs`)
- Frontend runs on port 5173 (Vite dev server)
- No `.env` required for basic operation; OpenRouter API key entered in UI
- Cross-platform: all Python code uses `pathlib.Path`, all Git operations use GitPython library (no shell commands)
- **PyInstaller build:** `codeteacher.spec` defines the `--onedir` bundle. Entry point is `backend/run_app.py`. Build script is `build.bat`. Output goes to `dist/CodeTeacher/`. Build uses a separate `build_venv/` to avoid polluting dev venv. `build.bat` auto-detects Python 3.10–3.13 via the `py` launcher (rejects 3.14+ due to missing pre-built wheels), pre-cleans `dist/` with retry for Dropbox locks, and validates pip exit codes.
- **Standalone exe:** `run_app.py` finds a free port (preferred 8765), opens browser, starts uvicorn with `from main import app`. Binds to `127.0.0.1` only (no firewall popup). `sys._MEIPASS` used for resolving bundled data paths.
