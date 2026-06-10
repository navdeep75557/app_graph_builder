import React from 'react'
import { useNodes } from '@xyflow/react'
import { ServiceNode } from '@/types'
import { useSelectedNodeId, useSetSelectedNodeId, useActiveInspectorTab, useSetActiveInspectorTab } from '@/store/uiStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Separator } from '@/components/ui/Separator'
import { ConfigTab } from '@/features/inspector/ConfigTab'
import { RuntimeTab } from '@/features/inspector/RuntimeTab'
import { Trash2 } from 'lucide-react'
import { useNodeUpdater } from '@/hooks/useNodeUpdater'
import { getStatusColor, getStatusLabel } from '@/utils'

/**
 * Inspector Panel Component
 * 
 * Right panel that shows details for selected nodes.
 * Contains:
 * - Status badge
 * - Editable config (name, description)
 * - Runtime controls (CPU limit)
 * - Delete button
 * 
 * Design rationale:
 * - Zustand selectors for performance (only re-renders on relevant state change)
 * - Tab state persisted in Zustand (activeInspectorTab)
 * - Uses custom hooks for mutations (useNodeUpdater)
 */

export const InspectorPanel: React.FC = React.memo(() => {
  const nodes = useNodes<ServiceNode>()
  const selectedNodeId = useSelectedNodeId()
  const setSelectedNodeId = useSetSelectedNodeId()
  const activeTab = useActiveInspectorTab()
  const setActiveTab = useSetActiveInspectorTab()
  const { handleDeleteNode } = useNodeUpdater()

  // Find the selected node in the graph
  const selectedNode = selectedNodeId
    ? nodes.find((node) => node.id === selectedNodeId)
    : null

  // If no node selected, show empty state
  if (!selectedNode) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle>Inspector</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center text-center">
          <div className="text-muted-foreground">
            <p>Select a node to view its details</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const handleDelete = () => {
    handleDeleteNode(selectedNode.id)
    setSelectedNodeId(null)
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{selectedNode.data.name}</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            className="h-8 w-8 text-destructive hover:text-destructive"
            title="Delete node"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <Separator />

      <CardContent className="flex-1 overflow-y-auto pt-4">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">Status</span>
          <Badge className={getStatusColor(selectedNode.data.status)}>
            {getStatusLabel(selectedNode.data.status)}
          </Badge>
        </div>

        {/* Tabs for Config and Runtime */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'config' | 'runtime')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="config">Config</TabsTrigger>
            <TabsTrigger value="runtime">Runtime</TabsTrigger>
          </TabsList>

          <TabsContent value="config" className="mt-4">
            <ConfigTab node={selectedNode} />
          </TabsContent>

          <TabsContent value="runtime" className="mt-4">
            <RuntimeTab node={selectedNode} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
})

InspectorPanel.displayName = 'InspectorPanel'
