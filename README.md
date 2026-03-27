# CodeTeacher 📚

An educational code explanation tool powered by AI that helps developers learn and understand code through interactive line-by-line explanations, architectural analysis, and contextual chat.

![CodeTeacher](https://img.shields.io/badge/AI-Powered-blue) ![Python](https://img.shields.io/badge/Python-3.10--3.13-green) ![React](https://img.shields.io/badge/React-18+-61dafb) ![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178c6)

## ✨ Features

### 🎯 Core Functionality

- **Line-by-Line Code Explanation**: Click any line of code to get an AI-powered explanation
  - Token breakdown and meaning
  - Parameter/argument analysis
  - Contextual understanding of how it fits in the codebase
  - Related concepts to explore
  - Interactive Mermaid diagrams when helpful

- **Multi-Line Range Explanation**: Click and drag to select multiple lines for a combined explanation
  - Automatic detection of single-click vs. drag selection
  - Range-aware explanation with overview, step-by-step breakdown, and key concepts
  - Blue highlight across all selected lines in the editor

- **Repository Analysis**: Load local repositories or clone from GitHub
  - Automatic language detection
  - File tree visualization
  - Support for 20+ programming languages

- **Architectural Overview**: Get high-level understanding of codebases
  - Project structure analysis
  - Entry point identification
  - Component relationship diagrams
  - Data flow visualization

- **Interactive Code Chat**: Ask questions about the code you're viewing
  - Context-aware conversations with selected line or range context
  - Code reference linking
  - Markdown-formatted responses with syntax highlighting
  - **Resizable chat panel**: Drag the sash between explanation and chat to resize
  - **Quick action buttons**: One-click prompts for common tasks (architecture analysis, diagrams, bug finding, examples, file summary)

### 🤖 AI Model Selection

- **Frontier AI Models**: Choose from 4 pre-configured frontier models via [OpenRouter](https://openrouter.ai)
  - **Claude Opus 4.6** (⭐ Recommended) - Anthropic's strongest model for coding, 1M context window
  - **GPT-5.4 (Thinking Medium)** - OpenAI's latest frontier model with multimodal reasoning, 1M context
  - **Gemini 3.1 Pro** - Google's flagship frontier model with thinking support, 1M context
  - **Gemini 3.0 Flash** - High-speed thinking model for agentic workflows, 1M context

- **Reasoning Effort Support**: GPT-5.4 and Gemini 3.1 Pro use OpenRouter's `reasoning.effort` parameter set to `medium` for balanced speed and depth

- **Custom Model Support**: Add any model available on OpenRouter
  - Easy model addition through Settings
  - Persistent model preferences
  - Model information display (provider, context window, description)

### 💡 Smart Features

- **Explanation Caching**: Avoid redundant API calls with intelligent caching
- **Streaming Responses**: Real-time response streaming for immediate feedback
- **Syntax Highlighting**: Monaco Editor with support for 20+ languages
- **Resizable Panels**: Allotment-based split panes — both the left/right editor-explanation split and the explanation/chat vertical split are drag-resizable
- **Dark/Light Mode**: Comfortable reading in any environment
- **Persistent Sessions**: Your settings and preferences are saved

## 🏗️ Architecture

### Technology Stack

**Backend:**
- FastAPI (Python 3.10–3.13)
- OpenRouter API integration
- WebSocket support for streaming
- In-memory caching system

**Frontend:**
- React 18 with TypeScript
- Vite for build tooling
- Zustand for state management
- Monaco Editor for code viewing
- Tailwind CSS for styling
- React Markdown with Mermaid diagram support

**API Integration:**
- OpenRouter API (supports Claude Opus 4.6, GPT-5.4, Gemini 3.1 Pro, Gemini 3.0 Flash, and more)
- Reasoning effort configuration for thinking models
- Streaming via WebSockets
- RESTful endpoints for repository management

### System Architecture

```
┌─────────────────┐
│   Frontend      │
│  (React + TS)   │
└────────┬────────┘
         │
         │ HTTP/WebSocket
         │
┌────────▼────────┐
│   Backend       │
│   (FastAPI)     │
└────────┬────────┘
         │
         │ API Calls
         │
┌────────▼────────┐
│  OpenRouter     │
│   API Gateway   │
└────────┬────────┘
         │
    ┌────┼────┐
    │    │    │
┌───▼──┐ ▼  ┌▼─────┐
│Opus  │GPT │Gemini│  (and other models)
│4.6   │5.x │3.0   │
└──────┘└───┘└─────┘
```

## 🚀 Quick Start

### Option A: Standalone Executable (Windows, no setup)

1. Download the latest `CodeTeacher.zip` from [Releases](https://github.com/alexs42/CodeTeacher/releases)
2. Extract and double-click `CodeTeacher.exe`
3. Browser opens automatically — paste your [OpenRouter API key](https://openrouter.ai/keys) and go

No Python or Node.js required.

### Option B: From Source (all platforms)

**Prerequisites:** Python 3.10–3.13 (3.14+ not yet supported), Node.js 18+, [OpenRouter API Key](https://openrouter.ai/keys)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/alexs42/CodeTeacher.git
   cd CodeTeacher
   ```

2. **Start the application:**

   **Linux / macOS:**
   ```bash
   ./start.sh
   ```

   **Windows (Command Prompt):**
   ```cmd
   start.bat
   ```

   This single command sets up virtual environments, installs all dependencies, and starts both servers.

3. **Open your browser:**
   Navigate to `http://localhost:5173`

   - Backend API: `http://localhost:8000`
   - Frontend: `http://localhost:5173`

**Alternative: Run servers separately**

| | Linux / macOS | Windows |
|---|---|---|
| Backend only | `./start-backend.sh` | `start-backend.bat` |
| Frontend only | `./start-frontend.sh` | `start-frontend.bat` |
| Verify project | `./verify-project.sh` | `verify-project.bat` |

### First-Time Setup

When you first open CodeTeacher, you'll see a setup modal:

1. **Enter your OpenRouter API Key** (required)
   - Get your key from [OpenRouter](https://openrouter.ai/keys)
   - Your key is stored locally in your browser

2. **Select an AI Model** (optional, defaults to Claude Opus 4.6)
   - Choose from pre-configured frontier models
   - Each model has different strengths, speeds, and costs

3. **Enter GitHub Token** (optional, for private repos)
   - Only needed if you want to clone private GitHub repositories

4. Click **Get Started** to begin!

## 📖 Usage Guide

### Loading a Repository

**Option 1: Local Repository**
```
1. Click "Open Repository" in the header
2. Enter the full path to your local repository
   Example: /Users/username/projects/myapp
3. Click "Load"
```

**Option 2: GitHub Repository**
```
1. Click "Open Repository" in the header
2. Enter the GitHub URL
   Example: https://github.com/username/repo
3. Click "Load"
```

### Getting Code Explanations

**Single line:**
1. **Select a file** from the file tree on the left
2. **Click any line** in the code editor
3. **View the explanation** in the right panel with purpose, token breakdown, parameters, context, and diagrams

**Multiple lines (range):**
1. **Click and drag** across multiple lines in the editor
2. The header updates to show "Lines X-Y" and highlights the entire range
3. The explanation panel shows the selected code block with overview, step-by-step breakdown, and key concepts
4. Use the prev/next buttons to navigate single lines (hidden in range mode)

### Using the Chat Feature

1. **Expand the chat panel** by clicking the "Chat" header at the bottom of the explanation pane
2. **Resize the chat** by dragging the horizontal sash between the explanation and chat areas
3. **Use quick action buttons** for common tasks:
   - "Analyze architecture" — full codebase structure analysis (needs repo loaded)
   - "Create diagram" — generate a Mermaid diagram of the current file
   - "Explain with examples" — get concrete usage examples
   - "Find potential bugs" — code review for issues
   - "Summarize file" — concise file overview
4. **Ask custom questions** about the code you're viewing
5. **Get contextual answers** — chat automatically includes the selected line or range as context

### Changing AI Models

1. **Click the Settings icon** (⚙️) in the header
2. **Browse available models** with descriptions
3. **Select a different model** by clicking on it
4. **Add custom models** using the "Add Custom Model" button
   - Enter the OpenRouter model ID (e.g., `anthropic/claude-3-opus`)
   - Provide a display name and description
   - Set the context window size

### Viewing Architecture

1. **Load a repository**
2. **Click on the repository name** or use the architecture view
3. **Get an overview** including:
   - Project structure
   - Entry points
   - Component relationships
   - Architecture diagrams
   - Key dependencies

## ⚙️ Configuration

### Environment Variables (Backend)

Create a `.env` file in the `backend` directory (optional):

```env
# Server Configuration
HOST=0.0.0.0
PORT=8000

# CORS Settings
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# Cache Settings
CACHE_MAX_SIZE=1000
CACHE_TTL_MINUTES=60
```

### Model Configuration (Frontend)

Models are configured in `frontend/src/config/models.ts`:

```typescript
export const DEFAULT_MODELS: ModelOption[] = [
  {
    id: "anthropic/claude-opus-4.6",
    name: "Claude Opus 4.6",
    provider: "Anthropic",
    description: "Anthropic's strongest model for coding, 1M context",
    contextWindow: 1000000,
    recommended: true
  },
  {
    id: "openai/gpt-5.4",
    name: "GPT-5.4 (Thinking Medium)",
    provider: "OpenAI",
    description: "OpenAI's latest frontier model, 1M context",
    contextWindow: 1050000,
    reasoning: { effort: "medium" }
  },
  // Add more models here
]
```

Models with a `reasoning` config will automatically include the `reasoning.effort` parameter in OpenRouter API requests.

### Storage

- **API Keys**: Stored in browser localStorage (never sent to our servers)
- **Model Preferences**: Persisted in browser localStorage
- **Custom Models**: Saved locally per browser
- **Chat History**: Temporary, cleared on refresh
- **Explanation Cache**: Temporary, in-memory only

## 🛠️ Development

### Project Structure

```
CodeTeacher/
├── start.sh / start.bat        # Start both servers (single command)
├── start-backend.sh / .bat     # Start backend only
├── start-frontend.sh / .bat    # Start frontend only
├── verify-project.sh / .bat    # Project verification
├── build.bat                   # Build standalone exe (PyInstaller)
├── codeteacher.spec            # PyInstaller configuration
├── backend/
│   ├── main.py                 # FastAPI application entry point
│   ├── run_app.py              # Standalone exe entry point
│   ├── models/
│   │   └── schemas.py          # Pydantic models
│   ├── routers/
│   │   ├── repos.py            # Repository endpoints
│   │   ├── files.py            # File operations
│   │   ├── explain.py          # Explanation endpoints
│   │   └── chat.py             # Chat endpoints
│   ├── services/
│   │   ├── openrouter.py       # OpenRouter API client
│   │   ├── repo_manager.py     # Repository management
│   │   ├── code_parser.py      # Code analysis
│   │   └── explanation_cache.py # Caching system
│   └── tests/                  # Backend tests (114 tests)
│       ├── test_repos.py       # Repository API tests
│       ├── test_files.py       # File operations tests
│       ├── test_services.py    # Service unit tests
│       ├── test_schemas.py     # Schema validation tests
│       ├── test_openrouter_service.py  # OpenRouter + reasoning tests
│       ├── test_explain_router.py      # Explain endpoint tests
│       └── test_chat_router.py         # Chat endpoint tests
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── code/           # Code editor components
│   │   │   ├── chat/           # Chat interface
│   │   │   ├── explanation/    # Explanation panel
│   │   │   ├── settings/       # Settings & model management
│   │   │   ├── setup/          # Initial setup modal
│   │   │   └── layout/         # Header, layout components
│   │   ├── config/
│   │   │   ├── models.ts       # Model configuration
│   │   │   └── models.test.ts  # Model config tests (21 tests)
│   │   ├── services/
│   │   │   └── api.ts          # API client
│   │   ├── store/
│   │   │   └── codeStore.ts    # Zustand state management
│   │   └── styles/
│   │       └── theme.css       # Theme variables
│   └── vitest/test setup
│
├── e2e/                        # Playwright E2E tests
│   ├── app.spec.ts             # UI integration tests
│   └── api.spec.ts             # Backend API E2E tests
│
└── docs/                       # Documentation
```

### Running Tests

**Backend tests (114 tests):**
```bash
cd backend
pytest                     # Run all tests
pytest -v                  # Verbose output
pytest --cov=.             # With coverage
```

Test suites:
- `test_repos.py` - Repository management API (9 tests)
- `test_files.py` - File operations API (7 tests)
- `test_services.py` - RepoManager, CodeParser, ExplanationCache (19 tests)
- `test_schemas.py` - Pydantic schema validation & defaults (24 tests)
- `test_openrouter_service.py` - OpenRouter service, reasoning effort, payload construction (16 tests)
- `test_explain_router.py` - Explain endpoints (REST + WebSocket), caching, model passthrough (13 tests)
- `test_chat_router.py` - Chat endpoints (REST + WebSocket), reasoning passthrough (9 tests)

**Frontend unit tests (21 tests):**
```bash
cd frontend
npm test                   # Run all tests
npm run test:watch         # Watch mode
npm run test:coverage      # With coverage
```

Test suites:
- `models.test.ts` - Model config, frontier model validation, reasoning config, utility functions

**Playwright E2E tests:**
```bash
# From project root
npx playwright install chromium   # First time only
npx playwright test               # Run all E2E tests
npx playwright test --ui          # Interactive UI mode
```

Test suites:
- `app.spec.ts` - UI interactions: setup modal, model selection, settings, repo loading, dark mode
- `api.spec.ts` - Backend API integration: health, repos, files, explain, chat validation

**Type checking:**
```bash
cd frontend
npm run build              # TypeScript check + build
```

### Building for Production

**Frontend only:**
```bash
cd frontend
npm run build
```
Output will be in `frontend/dist/`

**Standalone executable (Windows):**
```cmd
build.bat
```
Builds frontend, bundles backend + frontend into a PyInstaller `--onedir` package. Output: `dist/CodeTeacher/CodeTeacher.exe` (~80 MB). Zip the `dist/CodeTeacher/` folder to distribute — no Python or Node.js required on the target machine.

The build script automatically:
- Finds Python 3.10–3.13 via the Windows `py` launcher (rejects 3.14+ which lacks pre-built wheels)
- Pre-cleans the `dist/` folder with retries to handle Dropbox file locks
- Validates all `pip install` steps before proceeding to PyInstaller

### API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Adding New Models

To add new pre-configured models:

1. Edit `frontend/src/config/models.ts`
2. Add to the `DEFAULT_MODELS` array:
   ```typescript
   {
     id: "provider/model-name",
     name: "Display Name",
     provider: "Provider Name",
     description: "Brief description",
     contextWindow: 100000,
     recommended: false,  // Set to true for default
     reasoning: { effort: "medium" }  // Optional: for thinking models
   }
   ```
3. For models that support reasoning, also add the model ID to `REASONING_MODELS` in `backend/services/openrouter.py`

To find available model IDs, visit [OpenRouter Models](https://openrouter.ai/models)

## 🐛 Troubleshooting

### "API key is required" Error

**Solution:** Enter your OpenRouter API key in the setup modal or settings.

### Backend Connection Error

**Check:**
1. Backend is running on port 8000
2. No firewall blocking the connection
3. CORS settings allow your frontend URL

**Fix:**
```bash
cd backend
python main.py
# Should see: "Uvicorn running on http://0.0.0.0:8000"
```

### Windows-Specific Issues

**"python is not recognized"**
- Ensure Python 3.10–3.13 is in your PATH (3.14+ is not yet supported — see below)
- Try `python3` or `py -3.12` instead
- Reinstall Python and check "Add to PATH" during installation

**Python 3.14+ build failures**
- Python 3.14 is too new — key dependencies (pydantic-core, etc.) don't have pre-built wheels yet and require a Rust compiler to build from source
- Install Python 3.12 or 3.13 alongside 3.14: `py -3.12 -m venv ...`
- `build.bat` automatically detects compatible versions via the `py` launcher

**Dropbox locks `dist/` folder during build**
- If building inside a Dropbox-synced folder, Dropbox may lock files during the PyInstaller COLLECT stage
- `build.bat` retries up to 3 times with 3-second waits
- If it still fails: pause Dropbox sync, close any Explorer windows in `dist/`, or move the project outside Dropbox

**"npm is not recognized"**
- Ensure Node.js 18+ is installed and in your PATH
- Restart your terminal after installing Node.js

**Port already in use (Windows)**
```cmd
netstat -ano | findstr :8000
taskkill /PID <pid> /F
```

### "Model not found" Error

**Solution:**
1. Verify the model ID is correct (check [OpenRouter Models](https://openrouter.ai/models))
2. Ensure you have credits on OpenRouter
3. Try switching to a different model

### Repository Won't Load

**For local repos:**
- Verify the path is correct and absolute
- Ensure you have read permissions
- Check that it's actually a directory (not a file)

**For GitHub repos:**
- Check the URL is correct
- For private repos, add a GitHub token
- Ensure the repository exists and is accessible

### Slow Explanations

**Solutions:**
1. Switch to a faster model (Gemini 3.0 Flash)
2. Check your internet connection
3. OpenRouter may be experiencing high load
4. Reduce context_lines in requests

### Chat History Disappeared

**Note:** Chat history is not persisted. It clears when you:
- Refresh the page
- Load a different repository
- Close the browser

**Workaround:** Copy important conversations before refreshing.

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Run tests**
   ```bash
   pytest                    # Backend
   npm test                  # Frontend
   npm run type-check        # TypeScript
   ```
5. **Commit with clear messages**
   ```bash
   git commit -m "Add amazing feature"
   ```
6. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```
7. **Open a Pull Request**

### Code Style

- **Python:** Follow PEP 8
- **TypeScript:** ESLint configuration provided
- **React:** Functional components with hooks
- **Commits:** Use conventional commits format

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenRouter** for providing unified AI model access
- **Anthropic** for Claude models
- **Monaco Editor** for the excellent code editor
- **FastAPI** for the robust backend framework
- **React** community for amazing tools and libraries

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/CodeTeacher/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/CodeTeacher/discussions)
- **Documentation**: See the `docs/` directory for detailed documentation

## 🗺️ Roadmap

- [x] Multi-line range explanations (click-drag to select and explain code blocks)
- [x] Resizable chat panel (drag sash to expand chat up to ~2/3 of the right panel)
- [x] Quick action buttons (architecture, diagrams, examples, bug finding, summaries)
- [x] Standalone Windows exe (PyInstaller build, no Python/Node required)
- [ ] Code diff explanations
- [ ] Explanation history and bookmarks
- [ ] Export explanations to Markdown
- [ ] Collaborative features (share explanations)
- [ ] VS Code extension
- [ ] Cost tracking and usage analytics
- [ ] Model performance comparison
- [ ] Support for more AI providers
- [ ] Offline mode with local models

## ⚡ Performance Tips

1. **Use caching**: Explanations are cached to avoid redundant API calls
2. **Choose appropriate models**:
   - Use Claude Opus 4.6 for complex analysis (1M context)
   - Use Gemini 3.0 Flash for quick, cost-effective explanations
   - Use GPT-5.4 with medium reasoning for balanced depth and speed
3. **Limit context**: Smaller context windows = faster responses
4. **Close unused repositories**: Keep only one repo loaded at a time

## 🔒 Security & Privacy

- **API keys** are stored locally in your browser only
- **No data** is sent to our servers (all communication is direct to OpenRouter)
- **Code** never leaves your machine except when sent to OpenRouter for explanation
- **Open source**: Audit the code yourself
- **No tracking**: We don't collect any analytics or usage data

## 📚 Additional Resources

- [OpenRouter Documentation](https://openrouter.ai/docs)
- [Claude API Documentation](https://docs.anthropic.com/)
- [Model Selection Guide](OPENROUTER_MODEL_SELECTION_PLAN.md)
- [System Overview](SYSTEM_OVERVIEW.md)
- [Test Summary](TEST_SUMMARY.md)

---

**Made with ❤️ by developers, for developers**

*CodeTeacher - Learn code, one line (or many) at a time.*
