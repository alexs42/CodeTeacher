# CLAUDE_local.md — Session State (2026-03-28)

## Work Completed (2026-03-28 session)

### Phase A: Persistent Analysis Storage
- **NEW** `backend/services/persistent_store.py`: Cross-platform disk persistence (Windows: `C:\CodeTeacher\`, Linux: `~/.codeteacher/`). Per-repo dirs keyed by SHA-256 path hash. Atomic writes with retry. Stores architecture JSON, display markdown, file summaries.
- `architecture_store.py`: Added `persistent` param, write-through on `save()`, `load_from_disk()`, `get_display_md()`, `_display_md` dict. Global instance wired to persistent_store.
- `repos.py`: On load, calls `persistent_store.register_repo()`, checks `has_architecture()`, hydrates from disk. Returns `has_cached_analysis` in response.
- `explain.py`: New `GET /architecture-content/{repo_id}` returns cached overview markdown.
- `schemas.py`: `RepoLoadResponse.has_cached_analysis: bool = False`
- **16 new tests** in `test_persistent_store.py`

### Phase B: File Summary Backend
- `openrouter.py`: Added `FILE_SUMMARY_SYSTEM`, `FILE_SUMMARY_TEMPLATE`, `FILE_SUMMARY_CONTEXT_PREFIX` prompts
- `explain.py`: New WS type `file_summary` → `stream_file_summary()` handler (checks cache, streams LLM summary, persists). New `GET /file-summary/{repo_id}` endpoint. Three-tier context injection in `stream_line_explanation` (repo + file summary + file architecture).
- File summaries cached by content hash, invalidated when file changes.

### Phase C: Frontend Restructure + Auto-Analysis
- **NEW** `hooks/useArchitectureAnalysis.ts`: Extracted WS analysis logic into reusable hook
- **NEW** `components/context/ContextPanel.tsx`: Replaces ExplanationPanel. Three-tier: repo/file/line with breadcrumb nav
- **NEW** `components/context/RepoOverview.tsx`: Tier 1 — auto-triggers analysis on load, shows phases + streaming markdown, loads cached analysis instantly
- **NEW** `components/context/FileSummary.tsx`: Tier 2 — streams file summary, shows connections, clickable imports
- **NEW** `components/context/LineExplanation.tsx`: Tier 3 — extracted from old ExplanationPanel
- `codeStore.ts`: Added `fileSummary`, `isGeneratingFileSummary`, `autoAnalysisTriggered`, `hasCachedAnalysis` + actions
- `api.ts`: Added `getArchitectureContent()`, `getFileSummary()`, `FileSummaryRequest`, `ArchitectureContentResponse`
- `App.tsx`: Imports ContextPanel instead of ExplanationPanel
- `Header.tsx`: Passes `has_cached_analysis` to store on repo load

### Phase D: Visual Redesign ("Code Observatory")
- **Typography**: Bricolage Grotesque (display), DM Sans (body), JetBrains Mono (code) — via Google Fonts
- **Colors**: Deeper bg (#0a0d12), warm amber accent (--ct-warm: #e8a44a), ct-surface-2 for raised cards, glow vars
- **Textures**: `.ct-dotgrid` radial-gradient dot pattern on content areas
- **Animations**: `.tier-enter` fade+slide transitions, `.phase-active` pulsing dots, warm amber streaming cursor
- **Header**: Display font logo, amber book icon, gradient glow line
- **PhaseTracker**: Redesigned with connected dots + progress line, accent colors for completion
- `theme.css`: Complete overhaul — new color system, fonts, textures, animations, markdown styling
- `tailwind.config.js`: New font families (sans, display, mono), ct-surface-2, ct-warm colors
- `index.html`: Updated Google Fonts link

### Documentation + License (commit fa7f17b)
- LICENSE: CC BY-NC 4.0 (free for non-commercial use)
- README.md: Complete rewrite — three-tier context, auto-analysis, persistent storage, 141 tests
- TEST_SUMMARY.md: Updated to 141 tests + all 2026-03-28 features
- DEPLOYMENT_GUIDE.md: Updated steps 7-9 for auto-analysis and three-tier flow

### Build fix (commit 6128caa)
- `build.bat`: Pre-clean `frontend/dist/` with retry loop before `npm run build` (Dropbox EBUSY fix)

### Current State
- **141 backend tests pass**, TypeScript compiles clean
- All commits pushed to main, latest: `6128caa`

## Environment Notes
- WSL2 Linux with Python 3.12.3 for testing — use `/tmp/ct-test-venv/` venvs
- Windows has Python 3.14.0 + 3.13.3 (build uses 3.13 via py launcher)
- Dropbox sync causes locks on git refs, frontend/dist, and PyInstaller dist — build.bat has retry loops for all three
