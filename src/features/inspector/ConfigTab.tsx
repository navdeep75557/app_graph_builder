import React from 'react'
import { ServiceNode } from '@/types'
import { useNodeUpdater } from '@/hooks/useNodeUpdater'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'

/**
 * Config Tab Component
 * 
 * Displays editable node configuration:
 * - Name (required)
 * - Description (optional)
 * 
 * Updates sync directly back to the graph via Zustand store
 */

interface ConfigTabProps {
  node: ServiceNode
}

export const ConfigTab: React.FC<ConfigTabProps> = React.memo(({ node }) => {
  const { updateNodeName, updateNodeDescription } = useNodeUpdater()

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateNodeName(node.id, e.target.value)
  }

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateNodeDescription(node.id, e.target.value)
  }

  return (
    <div className="space-y-4">
      {/* Name Input */}
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium">
          Node Name
        </label>
        <Input
          id="name"
          value={node.data.name}
          onChange={handleNameChange}
          placeholder="Enter node name..."
          className="w-full"
        />
      </div>

      {/* Description Textarea */}
      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <Textarea
          id="description"
          value={node.data.description || ''}
          onChange={handleDescriptionChange}
          placeholder="Enter node description..."
          className="w-full"
        />
      </div>
    </div>
  )
})

ConfigTab.displayName = 'ConfigTab'
