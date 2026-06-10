import React from 'react'
import { Handle, Position, NodeProps } from '@xyflow/react'
import { ServiceNode } from '@/types'
import { getStatusColor } from '@/utils'
import { Activity } from 'lucide-react'

/**
 * Service Node Component
 * 
 * Custom node renderer for service nodes in the graph.
 * Displays:
 * - Service name
 * - Status indicator (color-coded)
 * - Description
 * - Drag handles
 * 
 * Design rationale:
 * - React.memo prevents unnecessary re-renders
 * - Small, focused component with one responsibility
 * - Status color from utility function (DRY)
 */

type ServiceNodeProps = NodeProps<ServiceNode>

export const ServiceNodeComponent: React.FC<ServiceNodeProps> = React.memo(
  ({ data, selected }) => {
    const statusColorClass = getStatusColor(data.status)

    return (
      <div
        className={`
          px-4 py-3 rounded-lg border-2 bg-card shadow-md
          transition-all duration-200
          ${selected ? 'border-primary ring-2 ring-primary ring-opacity-50' : 'border-border'}
          ${statusColorClass.includes('green') ? 'border-green-500' : ''}
          ${statusColorClass.includes('yellow') ? 'border-yellow-500' : ''}
          ${statusColorClass.includes('red') ? 'border-red-500' : ''}
        `}
      >
        {/* Input/Output handles */}
        <Handle type="target" position={Position.Top} />
        <Handle type="source" position={Position.Bottom} />

        {/* Node content */}
        <div className="w-48 space-y-2">
          {/* Header with status icon */}
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-muted-foreground" />
            <h3 className="font-semibold text-sm truncate">{data.name}</h3>
          </div>

          {/* Status badge */}
          <div className={`text-xs px-2 py-1 rounded inline-block ${statusColorClass}`}>
            {data.status.charAt(0).toUpperCase() + data.status.slice(1)}
          </div>

          {/* Description */}
          {data.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {data.description}
            </p>
          )}

          {/* CPU info */}
          <div className="text-xs text-muted-foreground pt-2 border-t border-border">
            CPU: {data.cpuLimit}%
          </div>
        </div>
      </div>
    )
  }
)

ServiceNodeComponent.displayName = 'ServiceNodeComponent'
