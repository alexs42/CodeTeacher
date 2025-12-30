import { X } from 'lucide-react'
import ModelSettings from './ModelSettings'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-ct-surface border border-ct-border rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-ct-border">
          <h2 className="text-xl font-semibold">Settings</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-ct-bg rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-ct-text-secondary" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <ModelSettings />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-ct-border flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-ct-primary text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
