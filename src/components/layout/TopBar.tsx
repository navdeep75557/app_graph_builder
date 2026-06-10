import React from 'react'
import { useReactFlow } from '@xyflow/react'
import { Button } from '@/components/ui/Button'
import { Maximize2, Settings, Plus } from 'lucide-react'
import { useSelectedAppId } from '@/store/uiStore'

/**
 * Top Bar Component
 * 
 * Header with:
 * - Logo / Brand title
 * - Fit View button (centers graph)
 * - Add Node button (adds a new service node)
 * - Settings button (placeholder)
 */

export const TopBar: React.FC = React.memo(() => {
  const { fitView, addNodes } = useReactFlow()
  const selectedAppId = useSelectedAppId()
  const isAppSelected = selectedAppId !== null

  const handleFitView = () => {
    fitView({ padding: 0.2 })
  }

  const handleAddNode = () => {
    if (!isAppSelected) return
    const id = `service-${Date.now().toString().slice(-4)}`
    const newNode = {
      id,
      type: 'service',
      // Spawn at a default position that's visible
      position: { x: 100, y: 100 },
      data: {
        name: `Service ${id.split('-')[1]}`,
        description: 'Newly created microservice component',
        status: 'healthy' as const,
        cpuLimit: 50,
      },
    }
    addNodes(newNode)
  }

  return (
    <div className="h-16 border-b border-border bg-background px-4 flex items-center justify-between">
      {/* Logo / Title */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <span className="text-white font-bold text-sm">AG</span>
        </div>
        <h1 className="text-lg font-semibold">App Graph Builder</h1>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {/* Fit View Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleFitView}
          disabled={!isAppSelected}
          title="Fit view"
          className="gap-2"
        >
          <Maximize2 className="w-4 h-4" />
          <span className="hidden sm:inline">Fit View</span>
        </Button>

        {/* Add Node Button (Bonus) */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleAddNode}
          disabled={!isAppSelected}
          title="Add node"
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Node</span>
        </Button>

        {/* Settings Button */}
        <Button
          variant="ghost"
          size="sm"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
})

TopBar.displayName = 'TopBar'
