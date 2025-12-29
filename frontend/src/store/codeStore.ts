import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Types
export interface FileNode {
  name: string
  path: string
  type: 'file' | 'directory'
  language?: string
  children?: FileNode[]
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface CodeStore {
  // API Configuration
  apiKey: string | null
  githubToken: string | null
  setApiKey: (key: string) => void
  setGithubToken: (token: string) => void

  // Repository state
  repoId: string | null
  repoPath: string | null
  fileTree: FileNode | null
  setRepo: (id: string, path: string, tree: FileNode) => void
  clearRepo: () => void

  // File state
  currentFile: string | null
  fileContent: string | null
  fileLanguage: string | null
  setCurrentFile: (path: string, content: string, language: string) => void
  clearFile: () => void

  // Line selection
  selectedLine: number | null
  setSelectedLine: (line: number | null) => void

  // Explanation state
  explanation: string | null
  isExplaining: boolean
  setExplanation: (text: string | null) => void
  setIsExplaining: (loading: boolean) => void
  appendExplanation: (chunk: string) => void

  // Chat state
  chatMessages: ChatMessage[]
  addChatMessage: (message: ChatMessage) => void
  clearChat: () => void

  // UI state
  isDarkMode: boolean
  toggleDarkMode: () => void
  showSetupModal: boolean
  setShowSetupModal: (show: boolean) => void
}

export const useCodeStore = create<CodeStore>()(
  persist(
    (set) => ({
      // API Configuration
      apiKey: null,
      githubToken: null,
      setApiKey: (key) => set({ apiKey: key, showSetupModal: false }),
      setGithubToken: (token) => set({ githubToken: token }),

      // Repository state
      repoId: null,
      repoPath: null,
      fileTree: null,
      setRepo: (id, path, tree) => set({
        repoId: id,
        repoPath: path,
        fileTree: tree,
        currentFile: null,
        fileContent: null,
        selectedLine: null,
        explanation: null,
      }),
      clearRepo: () => set({
        repoId: null,
        repoPath: null,
        fileTree: null,
        currentFile: null,
        fileContent: null,
        selectedLine: null,
        explanation: null,
      }),

      // File state
      currentFile: null,
      fileContent: null,
      fileLanguage: null,
      setCurrentFile: (path, content, language) => set({
        currentFile: path,
        fileContent: content,
        fileLanguage: language,
        selectedLine: null,
        explanation: null,
      }),
      clearFile: () => set({
        currentFile: null,
        fileContent: null,
        fileLanguage: null,
        selectedLine: null,
        explanation: null,
      }),

      // Line selection
      selectedLine: null,
      setSelectedLine: (line) => set({ selectedLine: line }),

      // Explanation state
      explanation: null,
      isExplaining: false,
      setExplanation: (text) => set({ explanation: text }),
      setIsExplaining: (loading) => set({ isExplaining: loading }),
      appendExplanation: (chunk) => set((state) => ({
        explanation: (state.explanation || '') + chunk,
      })),

      // Chat state
      chatMessages: [],
      addChatMessage: (message) => set((state) => ({
        chatMessages: [...state.chatMessages, message],
      })),
      clearChat: () => set({ chatMessages: [] }),

      // UI state
      isDarkMode: true,
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
      showSetupModal: true,
      setShowSetupModal: (show) => set({ showSetupModal: show }),
    }),
    {
      name: 'codeteacher-storage',
      partialize: (state) => ({
        apiKey: state.apiKey,
        githubToken: state.githubToken,
        isDarkMode: state.isDarkMode,
      }),
    }
  )
)
