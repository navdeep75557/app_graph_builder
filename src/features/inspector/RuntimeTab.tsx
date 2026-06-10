import React, { useCallback } from 'react'
import { ServiceNode } from '@/types'
import { useNodeUpdater } from '@/hooks/useNodeUpdater'
import { Input } from '@/components/ui/Input'

/**
 * Runtime Tab Component
 * 
 * Displays runtime controls:
 * - Slider (0-100) for CPU limit
 * - Numeric input (0-100) for CPU limit
 * - Two-way sync between slider and input
 * - Updates sync back to graph via Zustand store
 * 
 * Design rationale:
 * - useCallback memoizes functions to prevent unnecessary re-renders
 * - Controlled components with explicit event handlers for clarity
 */

interface RuntimeTabProps {
  node: ServiceNode
}

export const RuntimeTab: React.FC<RuntimeTabProps> = React.memo(({ node }) => {
  const { updateNodeCpuLimit } = useNodeUpdater()

  // Handle slider changes (0-100)
  const handleSliderChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseInt(e.target.value, 10)
      updateNodeCpuLimit(node.id, value)
    },
    [node.id, updateNodeCpuLimit]
  )

  // Handle numeric input changes
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseInt(e.target.value, 10)
      if (!isNaN(value)) {
        updateNodeCpuLimit(node.id, value)
      }
    },
    [node.id, updateNodeCpuLimit]
  )

  return (
    <div className="space-y-6">
      {/* Slider Control */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="cpu-slider" className="text-sm font-medium">
            CPU Limit
          </label>
          <span className="text-sm text-muted-foreground">
            {node.data.cpuLimit}%
          </span>
        </div>
        <input
          id="cpu-slider"
          type="range"
          min="0"
          max="100"
          value={node.data.cpuLimit}
          onChange={handleSliderChange}
          className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
        />
      </div>

      {/* Numeric Input */}
      <div className="space-y-2">
        <label htmlFor="cpu-input" className="text-sm font-medium">
          CPU Value (0-100)
        </label>
        <Input
          id="cpu-input"
          type="number"
          min="0"
          max="100"
          value={node.data.cpuLimit}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>

      {/* Info Text */}
      <div className="text-xs text-muted-foreground bg-secondary/50 p-2 rounded">
        CPU limit is a percentage of available resources. Slider and input are synced.
      </div>
    </div>
  )
})

RuntimeTab.displayName = 'RuntimeTab'
