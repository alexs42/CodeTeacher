# CodeTeacher Deployment & Usage Guide

A complete guide to deploying and using CodeTeacher, an AI-powered interactive code explanation tool.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Installation](#2-installation)
3. [Starting the Application](#3-starting-the-application)
4. [First-Time Setup](#4-first-time-setup)
5. [Loading a Repository](#5-loading-a-repository)
6. [Getting Code Explanations](#6-getting-code-explanations)
7. [Architecture Analysis](#7-architecture-analysis)
8. [Using the Chat Feature](#8-using-the-chat-feature)
9. [Changing AI Models & Settings](#9-changing-ai-models--settings)
10. [Production Deployment](#10-production-deployment)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. Prerequisites

Before installing CodeTeacher, ensure you have:

| Requirement | Version | Check Command |
|-------------|---------|---------------|
| Python | 3.11 or higher | `python --version` |
| Node.js | 18 or higher | `node --version` |
| npm | 9 or higher | `npm --version` |
| Git | Any recent version | `git --version` |

You will also need an **OpenRouter API key** to use AI features:
1. Go to [https://openrouter.ai/keys](https://openrouter.ai/keys)
2. Create an account and generate an API key
3. Add credits to your account (pay-per-use pricing)

---

## 2. Installation

### Clone the Repository

```bash
git clone https://github.com/alexs42/CodeTeacher.git
cd CodeTeacher
```

### Project Structure

After cloning, you'll see:

```
CodeTeacher/
├── backend/          # FastAPI Python server
│   ├── main.py       # Application entry point
│   ├── routers/      # API endpoints
│   ├── services/     # Business logic & AI integration
│   └── models/       # Data schemas
├── frontend/         # React TypeScript UI
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── store/        # State management
│   │   ├── services/     # API client
│   │   └── config/       # Model configuration
│   └── package.json
├── start.sh          # Linux/macOS startup
├── start.bat         # Windows startup
└── README.md
```

---

## 3. Starting the Application

### One-Command Startup

**Linux / macOS:**
```bash
./start.sh
```

**Windows (Command Prompt):**
```cmd
start.bat
```

This will:
1. Create a Python virtual environment (first run only)
2. Install all backend dependencies
3. Start the FastAPI backend on `http://localhost:8000`
4. Install frontend npm packages (first run only)
5. Start the Vite dev server on `http://localhost:5173`

### Starting Servers Separately

If you prefer to run the servers in separate terminals:

**Terminal 1 - Backend:**

```bash
# Linux/macOS
./start-backend.sh

# Windows
start-backend.bat
```

**Terminal 2 - Frontend:**

```bash
# Linux/macOS
./start-frontend.sh

# Windows
start-frontend.bat
```

### Manual Startup (Advanced)

If the scripts don't work for your environment:

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate    # Linux/macOS
# venv\Scripts\activate     # Windows
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### Verify Everything Works

Open your browser to `http://localhost:5173`. You should see the CodeTeacher welcome screen.

You can also verify the backend is running:
- API health check: `http://localhost:8000/api/health`
- Swagger docs: `http://localhost:8000/docs`

---

## 4. First-Time Setup

When you first open CodeTeacher, you'll see the **Welcome Modal**:

```
┌──────────────────────────────────────────────┐
│                                              │
│          Welcome to CodeTeacher              │
│                                              │
│  OpenRouter API Key *                        │
│  ┌──────────────────────────────────┐        │
│  │ sk-or-v1-...                     │  [Eye] │
│  └──────────────────────────────────┘        │
│  Get your key at openrouter.ai/keys          │
│                                              │
│  AI Model                                    │
│  ┌──────────────────────────────────┐        │
│  │ Claude Opus 4.6 (Recommended)  v │        │
│  └──────────────────────────────────┘        │
│                                              │
│  GitHub Token (optional)                     │
│  ┌──────────────────────────────────┐        │
│  │                                  │  [Eye] │
│  └──────────────────────────────────┘        │
│                                              │
│           [ Get Started ]                    │
│                                              │
└──────────────────────────────────────────────┘
```

### Steps:

1. **Paste your OpenRouter API key** into the first field
   - Keys start with `sk-or-v1-`
   - Your key is stored locally in your browser only — it is never sent to our servers

2. **Select an AI model** (optional — defaults to Claude Opus 4.6)
   - **Claude Opus 4.6** - Best overall quality, 1M context (recommended)
   - **GPT-5.4** - Strong reasoning with thinking support, 1M context
   - **Gemini 3.1 Pro** - Google's flagship with thinking, 1M context
   - **Gemini 3.0 Flash** - Fastest and cheapest, 1M context

3. **Add a GitHub token** (optional) - Only needed for cloning private repositories

4. Click **Get Started**

---

## 5. Loading a Repository

After setup, you'll see the main interface with an **Open Repository** button in the header.

### Loading a Local Repository

1. Click **Open Repository** in the top-left header area
2. An input field appears — enter the **full path** to any folder on your machine:

```
Example paths:
  Linux/macOS:  /home/user/projects/myapp
  Windows:      C:\Users\user\projects\myapp
```

3. Click **Load**
4. The file tree appears on the left sidebar showing all project files

### Loading from GitHub

1. Click **Open Repository**
2. Enter a GitHub URL:

```
https://github.com/username/repository
```

3. Click **Load**
4. CodeTeacher clones the repository and builds the file tree

> **Note:** For private repositories, you must have entered a GitHub token during setup.

### Navigating the File Tree

```
┌─ Explorer ─────────────┐
│ MyProject              │
│ ├── 📁 backend/        │  ← Click to expand/collapse
│ │   ├── 📄 main.py     │  ← Click to open file
│ │   ├── 📁 routers/    │
│ │   │   ├── 📄 api.py  │
│ │   │   └── 📄 auth.py │
│ │   └── 📁 services/   │
│ ├── 📁 frontend/       │
│ │   ├── 📄 App.tsx      │
│ │   └── 📄 index.ts    │
│ └── 📄 README.md       │
└────────────────────────┘
```

- **Folders** expand/collapse on click
- **Files** open in the code editor on click
- Files are color-coded by language (Python: green, TypeScript: blue, etc.)
- The first two directory levels auto-expand when a repo is loaded

---

## 6. Getting Code Explanations

This is CodeTeacher's core feature. Once you have a file open in the editor:

### Single-Line Explanation

1. **Click any line** in the code editor
2. The line highlights with a blue glyph marker in the gutter
3. The right panel shows the AI-generated explanation:

```
┌── Line 42 ──────────────────────────────────┐
│                                              │
│  app = FastAPI(title="CodeTeacher")          │
│                                              │
├──────────────────────────────────────────────┤
│                                              │
│  ## Purpose                                  │
│  Creates the main FastAPI application        │
│  instance that serves as the entry point     │
│  for all HTTP and WebSocket endpoints.       │
│                                              │
│  ## Token Breakdown                          │
│  ┌──────┬──────────┬─────────────────────┐  │
│  │Token │ Type     │ Meaning             │  │
│  ├──────┼──────────┼─────────────────────┤  │
│  │ app  │ Variable │ Application object  │  │
│  │ =    │ Operator │ Assignment          │  │
│  │FastAPI│ Class   │ Web framework class │  │
│  └──────┴──────────┴─────────────────────┘  │
│                                              │
│  ## How It Fits                              │
│  This line initializes the server that       │
│  the routers attach to...                    │
│                                              │
│  ## Diagram                                  │
│  [Mermaid diagram rendered inline]           │
│                                              │
└──────────────────────────────────────────────┘
```

- Use the **arrow buttons** (top-right of the explanation header) to navigate to the previous/next line
- Explanations stream in real-time — you see text appear as the AI generates it
- Results are cached — clicking the same line again returns instantly

### Multi-Line Range Explanation

1. **Click and drag** across multiple lines in the editor
2. All selected lines highlight in blue
3. The header updates to show "Lines X-Y"
4. The explanation covers the entire code block:

```
┌── Lines 15-28 ──────────────────────────────┐
│                                              │
│  def authenticate(request):                  │
│      token = request.headers.get("Auth")     │
│      if not token:                           │
│          raise HTTPException(401)            │
│      ...                                     │
│                                              │
├──────────────────────────────────────────────┤
│                                              │
│  ## Overview                                 │
│  This function implements token-based        │
│  authentication middleware...                │
│                                              │
│  ## Step-by-Step Breakdown                   │
│  1. Extract the token from headers           │
│  2. Validate token is present                │
│  3. ...                                      │
│                                              │
│  ## Key Concepts                             │
│  - HTTP Authentication headers               │
│  - Middleware pattern                         │
│  - Exception-based flow control              │
│                                              │
└──────────────────────────────────────────────┘
```

### Architecture-Enriched Explanations

After running an [Architecture Analysis](#7-architecture-analysis), all subsequent line and range explanations are automatically enriched with project context. The AI knows how the file you're viewing fits into the overall architecture, producing explanations like:

> "This file is the authentication service layer in a three-tier FastAPI architecture. It is called by the route handlers in `routers/auth.py` and depends on the User model defined in `models/user.py`..."

---

## 7. Architecture Analysis

CodeTeacher includes an **agentic architecture analyzer** that intelligently examines your entire repository in 4 phases.

### Starting an Analysis

**Option A:** Click the **"Analyze architecture"** quick action button in the chat panel

**Option B:** Click the **"Architecture"** tab in the explanation panel (appears after first analysis), then click **"Analyze Architecture"**

### The 4-Phase Process

When you start an analysis, you'll see a progress tracker at the top of the panel:

```
[1. Structure] ─── [2. File Selection] ─── [3. Analysis] ─── [4. Synthesis]
     done              done                   in progress        pending
```

**Phase 1 — Structure Scan** (instant, no AI cost)
- Scans your entire repository structure
- Counts files by language
- Detects frameworks (Django, Next.js, FastAPI, React, etc.)
- Identifies config files and significant directories

```
"Found 87 files across 4 languages. Detected: FastAPI, Vite."
```

**Phase 2 — Key File Identification** (1 AI call)
- Sends the file tree to the AI
- AI selects 8-15 most architecturally significant files
- Shows which files were selected:

```
Files: backend/main.py, backend/routers/explain.py, frontend/src/App.tsx, +8 more
```

**Phase 3 — Deep Analysis** (1 AI call)
- Reads the selected files (with smart truncation for large files)
- Extracts import/dependency relationships per language
- AI analyzes component roles, patterns, and data flow

**Phase 4 — Synthesis** (1 AI call, streamed)
- Produces a comprehensive markdown overview with:
  - Project overview
  - Architecture description
  - Component breakdown
  - Mermaid architecture diagram
  - Data flow sequence diagram
  - Key patterns and concepts
  - Dependency analysis

### Example Output

After analysis completes, you'll see something like:

```markdown
## Overview
CodeTeacher is a full-stack educational tool built with FastAPI
(Python) and React (TypeScript). It uses a layered architecture
with clear separation between API routing, business logic, and
AI integration.

## Architecture Diagram
┌─────────────┐     ┌──────────────┐     ┌───────────┐
│   Frontend   │────▶│   Backend    │────▶│ OpenRouter │
│  React/Vite  │     │   FastAPI    │     │    API     │
└─────────────┘     └──────────────┘     └───────────┘
       │                    │
       │              ┌─────┴─────┐
       │              │           │
       ▼         ┌────▼──┐  ┌────▼───┐
   Zustand       │Routers│  │Services│
    Store        └───────┘  └────────┘
```

### Context Enrichment

After analysis completes, a green badge appears:

```
[check] Context active — enriching explanations
```

This means every subsequent line explanation or range explanation will include architectural context. The AI will reference how the file you're looking at fits into the project's structure, what depends on it, and what it depends on.

To re-run the analysis (e.g., after making changes), click **Re-analyze** at the bottom of the architecture panel.

---

## 8. Using the Chat Feature

The chat panel is at the bottom of the explanation area. Click the **"Chat"** header to expand it, or drag the divider to resize.

### Asking Questions

Type any question about the code you're viewing and press **Enter** (or click the send button):

```
┌─ Chat ───────────────────────────────────────┐
│                                              │
│  You: What design pattern does this          │
│       router use?                            │
│                                              │
│  AI: This router implements the              │
│      Repository pattern combined with        │
│      Dependency Injection. The `repo_manager`│
│      service is injected as a global...      │
│                                              │
│  ┌──────────────────────────────────┐ [Send] │
│  │ Ask about this code...           │        │
│  └──────────────────────────────────┘        │
└──────────────────────────────────────────────┘
```

- **Shift+Enter** inserts a new line (for multi-line questions)
- Chat automatically includes context about the file, line, or range you have selected
- The last 10 messages are sent as conversation history

### Quick Action Buttons

When the chat is empty, you'll see pill-shaped buttons for common tasks:

| Button | What It Does | Requires File? |
|--------|-------------|----------------|
| **Analyze architecture** | Launches the 4-phase architecture agent | No |
| **Create diagram** | Generates a Mermaid diagram of the current file | Yes |
| **Explain with examples** | Provides concrete usage examples | Yes |
| **Find potential bugs** | Reviews code for issues and edge cases | Yes |
| **Summarize file** | Gives a concise overview of the file | Yes |

Quick actions also appear as a compact row below messages when the chat has content.

### Chat Context

The chat is context-aware. Depending on what you have selected:

- **No selection:** Chat knows the file path and content
- **Line selected:** Chat includes the specific line and surrounding context
- **Range selected:** Chat includes the full range of selected lines

Example contextual question:
```
You: Why does this function use async/await here?

AI: This function uses async/await because it calls
    `repo_manager.read_file()` on line 34, which performs
    filesystem I/O. In FastAPI, async handlers allow the
    server to handle other requests while waiting for
    the file read to complete...
```

---

## 9. Changing AI Models & Settings

### Opening Settings

Click the **gear icon** in the top-right corner of the header.

### Settings Modal

```
┌── Settings ──────────────────────────────────┐
│                                              │
│  API Keys                                    │
│  ┌──────────────────────────────────┐        │
│  │ OpenRouter API Key: sk-or-v1-... │  [Eye] │
│  └──────────────────────────────────┘        │
│  ┌──────────────────────────────────┐        │
│  │ GitHub Token (optional): ...     │  [Eye] │
│  └──────────────────────────────────┘        │
│  [ Save Keys ]                               │
│                                              │
│  ─────────────────────────────────────       │
│                                              │
│  AI Model Selection                          │
│                                              │
│  [check] Claude Opus 4.6        Recommended  │
│          Anthropic | 1M context              │
│                                              │
│  [ ] GPT-5.4 (Thinking Medium)              │
│      OpenAI | 1.05M context                  │
│                                              │
│  [ ] Gemini 3.1 Pro                          │
│      Google | 1M context                     │
│                                              │
│  [ ] Gemini 3.0 Flash                        │
│      Google | 1M context                     │
│                                              │
│  [+ Add Custom Model]                        │
│                                              │
│                            [ Done ]          │
└──────────────────────────────────────────────┘
```

### Model Comparison

| Model | Best For | Speed | Cost | Context |
|-------|----------|-------|------|---------|
| **Claude Opus 4.6** | Complex analysis, best explanations | Medium | $$$  | 1M |
| **GPT-5.4** | Balanced reasoning with thinking | Medium | $$  | 1.05M |
| **Gemini 3.1 Pro** | Multimodal with thinking support | Medium | $$  | 1M |
| **Gemini 3.0 Flash** | Quick, cost-effective explanations | Fast | $  | 1M |

### Adding Custom Models

1. Click **"Add Custom Model"**
2. Enter the OpenRouter model ID (e.g., `anthropic/claude-sonnet-4.6`)
3. Provide a display name and provider
4. Click **"Add Model"**

Find available model IDs at [openrouter.ai/models](https://openrouter.ai/models).

### Dark/Light Mode

Click the **sun/moon icon** in the top-right corner to toggle between dark and light themes.

---

## 10. Production Deployment

### Building for Production

**Frontend:**
```bash
cd frontend
npm run build
```

This creates an optimized build in `frontend/dist/`. Serve these static files with any web server (nginx, Apache, Caddy, etc.).

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

For production, use a process manager:
```bash
# Using gunicorn with uvicorn workers
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Nginx Configuration Example

```nginx
server {
    listen 80;
    server_name codeteacher.example.com;

    # Frontend static files
    location / {
        root /path/to/CodeTeacher/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 300s;
    }
}
```

> **Important:** WebSocket support requires the `Upgrade` and `Connection` headers for streaming explanations and chat.

### Docker Deployment

Create a `docker-compose.yml`:

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    command: uvicorn main:app --host 0.0.0.0 --port 8000

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "5173:80"
    depends_on:
      - backend
```

**Backend Dockerfile:**
```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Frontend Dockerfile:**
```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json .
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

---

## 11. Troubleshooting

### Common Issues

**"API key is required" error**
- Enter your OpenRouter API key in Settings (gear icon)
- Keys start with `sk-or-v1-`

**Backend won't start**
- Verify Python 3.11+: `python --version`
- Check port 8000 is free: `lsof -i :8000` (Linux/macOS) or `netstat -ano | findstr :8000` (Windows)
- Try manual startup to see error output

**Frontend won't start**
- Verify Node.js 18+: `node --version`
- Delete `node_modules` and reinstall: `cd frontend && rm -rf node_modules && npm install`
- Check port 5173 is free

**"Model not found" error**
- Verify the model ID at [openrouter.ai/models](https://openrouter.ai/models)
- Ensure your OpenRouter account has credits
- Try switching to a different model

**Explanations are slow**
- Switch to **Gemini 3.0 Flash** for faster responses
- Check your internet connection
- OpenRouter may have high load — try again shortly

**Repository won't load**
- Use an absolute path (not relative)
- Ensure the directory exists and is readable
- For GitHub repos: verify the URL is correct and the repo is public (or add a GitHub token)

**Architecture analysis fails**
- Ensure you have sufficient OpenRouter credits (3 API calls per analysis)
- Try with a smaller repository first
- Check the browser console for WebSocket errors

### Windows-Specific Issues

**"python is not recognized"**
- Ensure Python is added to your PATH
- Try `python3` or `py -3` instead
- Reinstall Python and check "Add Python to PATH" during installation

**"npm is not recognized"**
- Install Node.js from [nodejs.org](https://nodejs.org)
- Restart your terminal after installation

**Port already in use (Windows)**
```cmd
netstat -ano | findstr :8000
taskkill /PID <pid> /F
```

### Verifying Your Installation

Run the verification script to check everything is properly set up:

```bash
# Linux/macOS
./verify-project.sh

# Windows
verify-project.bat
```

This checks:
- All required backend files exist
- All required frontend files exist
- All test files are present
- Backend tests pass (114 tests)
- Frontend can build successfully

### Getting Help

- **GitHub Issues:** [github.com/alexs42/CodeTeacher/issues](https://github.com/alexs42/CodeTeacher/issues)
- **API Docs:** `http://localhost:8000/docs` (when backend is running)
- **OpenRouter Docs:** [openrouter.ai/docs](https://openrouter.ai/docs)

---

## Screenshot Reference

![CodeTeacher Interface](Screenshot%202026-02-10%20130144.png)

The screenshot above shows the full CodeTeacher interface:
- **Left panel:** File tree (Explorer) with the project structure, and the Monaco code editor showing a shell script
- **Right panel:** AI-generated line explanation with Purpose, Token Breakdown table, Parameters/Arguments, How It Fits sections, and a Mermaid diagram
- **Bottom right:** Collapsed Chat panel for follow-up questions
- **Top bar:** Header with repository path, settings gear, and theme toggle

---

*CodeTeacher - Learn code, one line (or many) at a time.*
