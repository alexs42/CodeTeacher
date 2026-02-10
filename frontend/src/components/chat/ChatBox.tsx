import { useState, useRef, useEffect } from 'react'
import { Send, Loader2, MessageSquare, Trash2 } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useCodeStore, ChatMessage } from '../../store/codeStore'
import { createChatStream, ChatStreamRequest } from '../../services/api'
import { getModelById } from '../../config/models'

export default function ChatBox() {
  const {
    apiKey,
    selectedModel,
    repoId,
    currentFile,
    selectedLine,
    chatMessages,
    addChatMessage,
    clearChat,
  } = useCodeStore()

  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [streamingResponse, setStreamingResponse] = useState('')

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const wsRef = useRef<WebSocket | null>(null)

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current && isExpanded) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [chatMessages, streamingResponse, isExpanded])

  const handleSend = () => {
    if (!input.trim() || !apiKey || !repoId || isLoading) return

    const userMessage: ChatMessage = {
      role: 'user',
      content: input.trim(),
    }

    addChatMessage(userMessage)
    setInput('')
    setIsLoading(true)
    setStreamingResponse('')
    setIsExpanded(true)

    // Close existing WebSocket
    if (wsRef.current) {
      wsRef.current.close()
    }

    let fullResponse = ''

    const ws = createChatStream(
      (msg) => {
        switch (msg.type) {
          case 'start':
            setStreamingResponse('')
            break
          case 'chunk':
            if (msg.content) {
              fullResponse += msg.content
              setStreamingResponse(fullResponse)
            }
            break
          case 'end':
            addChatMessage({
              role: 'assistant',
              content: fullResponse,
            })
            setStreamingResponse('')
            setIsLoading(false)
            break
          case 'error':
            addChatMessage({
              role: 'assistant',
              content: `Error: ${msg.content}`,
            })
            setStreamingResponse('')
            setIsLoading(false)
            break
        }
      },
      (error) => {
        addChatMessage({
          role: 'assistant',
          content: `Connection error: ${error.message}`,
        })
        setStreamingResponse('')
        setIsLoading(false)
      }
    )

    ws.onopen = () => {
      const modelConfig = getModelById(selectedModel)
      const request: ChatStreamRequest = {
        api_key: apiKey,
        model: selectedModel,
        reasoning_effort: modelConfig?.reasoning?.effort,
        repo_id: repoId,
        file_path: currentFile || undefined,
        line_range: selectedLine ? [Math.max(1, selectedLine - 5), selectedLine + 5] : undefined,
        message: userMessage.content,
        history: chatMessages.slice(-10),
      }
      ws.send(JSON.stringify(request))
    }

    wsRef.current = ws
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [])

  const hasMessages = chatMessages.length > 0 || streamingResponse

  return (
    <div className={`bg-ct-surface transition-all duration-200 ${isExpanded ? 'h-80' : 'h-auto'}`}>
      {/* Toggle header */}
      <div
        className="flex items-center justify-between px-4 py-2 cursor-pointer hover:bg-ct-bg/50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-ct-primary" />
          <span className="text-sm font-medium">Chat</span>
          {chatMessages.length > 0 && (
            <span className="text-xs text-ct-text-secondary">
              ({chatMessages.length} messages)
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {hasMessages && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                clearChat()
              }}
              className="p-1 hover:bg-ct-bg rounded text-ct-text-secondary hover:text-ct-text"
              title="Clear chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <span className="text-xs text-ct-text-secondary">
            {isExpanded ? 'Collapse' : 'Expand'}
          </span>
        </div>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <>
          {/* Messages */}
          <div className="h-48 overflow-y-auto px-4 py-2 space-y-3 bg-ct-bg/50">
            {!hasMessages ? (
              <div className="h-full flex items-center justify-center text-ct-text-secondary text-sm">
                Ask questions about the code you're viewing
              </div>
            ) : (
              <>
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                        msg.role === 'user'
                          ? 'bg-ct-primary text-white'
                          : 'bg-ct-surface border border-ct-border'
                      }`}
                    >
                      {msg.role === 'assistant' ? (
                        <div className="markdown-content prose-sm">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                ))}

                {/* Streaming response */}
                {streamingResponse && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] rounded-lg px-3 py-2 text-sm bg-ct-surface border border-ct-border">
                      <div className="markdown-content prose-sm">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {streamingResponse}
                        </ReactMarkdown>
                      </div>
                      <span className="inline-block w-2 h-4 bg-ct-primary animate-pulse ml-1" />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-ct-border">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={apiKey ? 'Ask about this code...' : 'Enter API key first'}
                disabled={!apiKey || isLoading}
                className="flex-1 px-3 py-2 bg-ct-bg border border-ct-border rounded-lg text-sm focus:outline-none focus:border-ct-primary disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || !apiKey || isLoading}
                className="p-2 bg-ct-primary text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
