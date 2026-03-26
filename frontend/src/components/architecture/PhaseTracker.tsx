import { CheckCircle, Circle, Loader2 } from 'lucide-react'

interface Phase {
  id: string
  label: string
  detail?: string | null
}

interface PhaseTrackerProps {
  phases: Phase[]
  currentPhase: string | null
  completedPhases: Set<string>
}

export function PhaseTracker({ phases, currentPhase, completedPhases }: PhaseTrackerProps) {
  return (
    <div className="flex items-center gap-1 px-3 py-2 overflow-x-auto text-xs">
      {phases.map((phase, i) => {
        const isCompleted = completedPhases.has(phase.id)
        const isCurrent = phase.id === currentPhase
        const isPending = !isCompleted && !isCurrent

        return (
          <div key={phase.id} className="flex items-center gap-1 shrink-0">
            {i > 0 && (
              <div className={`w-4 h-px ${isCompleted || isCurrent ? 'bg-blue-400' : 'bg-gray-600'}`} />
            )}
            <div className="flex items-center gap-1">
              {isCompleted && <CheckCircle size={14} className="text-green-400 shrink-0" />}
              {isCurrent && <Loader2 size={14} className="text-blue-400 animate-spin shrink-0" />}
              {isPending && <Circle size={14} className="text-gray-600 shrink-0" />}
              <span className={`whitespace-nowrap ${
                isCompleted ? 'text-green-400' :
                isCurrent ? 'text-blue-400 font-medium' :
                'text-gray-500'
              }`}>
                {phase.label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
