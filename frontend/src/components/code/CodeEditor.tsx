import { useRef, useCallback, useEffect } from 'react'
import Editor, { OnMount } from '@monaco-editor/react'
import { useCodeStore } from '../../store/codeStore'
import { createExplanationStream, LineExplainRequest } from '../../services/api'
import { getModelById } from '../../config/models'

// Monaco language mapping
const languageMap: Record<string, string> = {
  python: 'python',
  javascript: 'javascript',
  typescript: 'typescript',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
  csharp: 'csharp',
  go: 'go',
  rust: 'rust',
  ruby: 'ruby',
  php: 'php',
  swift: 'swift',
  kotlin: 'kotlin',
  scala: 'scala',
  html: 'html',
  css: 'css',
  scss: 'scss',
  json: 'json',
  yaml: 'yaml',
  markdown: 'markdown',
  sql: 'sql',
  bash: 'shell',
  dockerfile: 'dockerfile',
  plaintext: 'plaintext',
}

export default function CodeEditor() {
  const {
    currentFile,
    fileContent,
    fileLanguage,
    selectedLine,
    isDarkMode,
    repoId,
    apiKey,
    selectedModel,
    setExplanation,
    setIsExplaining,
    appendExplanation,
  } = useCodeStore()

  const editorRef = useRef<any>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const decorationsRef = useRef<string[]>([])
  const requestExplanationRef = useRef<(line: number) => void>(() => {})

  // Request explanation for a line
  const requestExplanation = useCallback(
    (lineNumber: number) => {
      if (!apiKey || !repoId || !currentFile || !fileContent) {
        return
      }

      // Close existing WebSocket
      if (wsRef.current) {
        wsRef.current.close()
      }

      setIsExplaining(true)
      setExplanation(null)

      const ws = createExplanationStream(
        (msg) => {
          switch (msg.type) {
            case 'start':
              setExplanation('')
              break
            case 'chunk':
              if (msg.content) {
                appendExplanation(msg.content)
              }
              break
            case 'end':
              setIsExplaining(false)
              break
            case 'error':
              setExplanation(`Error: ${msg.content}`)
              setIsExplaining(false)
              break
          }
        },
        (error) => {
          setExplanation(`Connection error: ${error.message}`)
          setIsExplaining(false)
        }
      )

      ws.onopen = () => {
        const modelConfig = getModelById(selectedModel)
        const request: LineExplainRequest = {
          type: 'line',
          api_key: apiKey,
          model: selectedModel,
          reasoning_effort: modelConfig?.reasoning?.effort,
          repo_id: repoId,
          file_path: currentFile,
          line_number: lineNumber,
          context_lines: 10,
        }
        ws.send(JSON.stringify(request))
      }

      wsRef.current = ws
    },
    [apiKey, selectedModel, repoId, currentFile, fileContent, setIsExplaining, setExplanation, appendExplanation]
  )

  // Keep ref in sync so Monaco event handlers always call the latest version
  useEffect(() => {
    requestExplanationRef.current = requestExplanation
  }, [requestExplanation])

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor

    // Listen for cursor position changes
    editor.onDidChangeCursorPosition((e) => {
      const line = e.position.lineNumber
      useCodeStore.getState().setSelectedLine(line)
    })

    // Listen for clicks — use ref to always call the latest requestExplanation
    editor.onMouseDown((e) => {
      if (e.target.position) {
        const line = e.target.position.lineNumber
        useCodeStore.getState().setSelectedLine(line)
        requestExplanationRef.current(line)
      }
    })
  }

  // Update line highlighting when selected line changes
  useEffect(() => {
    if (!editorRef.current || !selectedLine) return

    const editor = editorRef.current
    const model = editor.getModel()
    if (!model) return

    // Clear previous decorations
    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [])

    // Add new decoration for selected line
    const newDecorations = [
      {
        range: {
          startLineNumber: selectedLine,
          startColumn: 1,
          endLineNumber: selectedLine,
          endColumn: model.getLineMaxColumn(selectedLine),
        },
        options: {
          isWholeLine: true,
          className: 'selected-line-highlight',
          glyphMarginClassName: 'selected-line-glyph',
        },
      },
    ]

    decorationsRef.current = editor.deltaDecorations([], newDecorations)
  }, [selectedLine])

  // Cleanup WebSocket on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [])

  const monacoLanguage = languageMap[fileLanguage || ''] || 'plaintext'

  return (
    <div className="h-full flex flex-col">
      {/* File header */}
      <div className="h-10 flex items-center px-4 bg-ct-surface border-b border-ct-border">
        <span className="text-sm text-ct-text-secondary truncate">{currentFile}</span>
        {selectedLine && (
          <span className="ml-auto text-xs text-ct-text-secondary">
            Line {selectedLine}
          </span>
        )}
      </div>

      {/* Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          language={monacoLanguage}
          value={fileContent || ''}
          theme={isDarkMode ? 'vs-dark' : 'light'}
          onMount={handleEditorMount}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            lineNumbers: 'on',
            renderLineHighlight: 'all',
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            glyphMargin: true,
            folding: true,
            automaticLayout: true,
          }}
        />
      </div>

      {/* Line highlight styles */}
      <style>{`
        .selected-line-highlight {
          background-color: rgba(88, 166, 255, 0.15) !important;
        }
        .selected-line-glyph {
          background-color: var(--ct-primary);
          width: 3px !important;
          margin-left: 3px;
        }
      `}</style>
    </div>
  )
}
