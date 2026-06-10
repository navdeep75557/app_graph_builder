import React, { useEffect, useCallback, useMemo } from 'react'
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Node,
  Edge,
  useReactFlow,
  useNodesState,
  useEdgesState,
  useOnSelectionChange,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useGraph } from '@/hooks/useAPI'
import { useSelectedAppId, useSelectedNodeId, useSetSelectedNodeId } from '@/store/uiStore'
import { ServiceNodeComponent } from '@/features/graph/ServiceNode'
import { ServiceNode } from '@/types'

/**
 * Graph Canvas Component
 * 
 * Renders the ReactFlow canvas with:
 * - Dotted background
 * - Controls (zoom, pan)
 * - MiniMap
 * - Auto-fit on load
 * - Node selection sync to Zustand
 * - Keyboard delete support
 * 
 * Design rationale:
 * - ReactFlow state is local to this canvas, not duplicated in Zustand.
 * - useNodesState/useEdgesState keep dragging, deletion, and API hydration predictable.
 * - Avoids duplicating ReactFlow nodes and edges in Zustand.
 * - TanStack Query fetches graph data for the selected app and hydrates the canvas state.
 * - Sibling components interact with the canvas using `useReactFlow()` or by subscribing via `@xyflow/react`'s `useNodes` hook.
 */

export const GraphCanvas: React.FC = React.memo(() => {
  const selectedAppId = useSelectedAppId()
  const selectedNodeId = useSelectedNodeId()
  const setSelectedNodeId = useSetSelectedNodeId()
  const [nodes, setNodes, onNodesChange] = useNodesState<ServiceNode>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const { fitView } = useReactFlow<ServiceNode, Edge>()
  const { data: graphData, isLoading, isError, error } = useGraph(selectedAppId)

  // Define available node types
  const nodeTypes = useMemo(() => ({ service: ServiceNodeComponent }), [])

  /**
   * Sync API data when graphData changes
   */
  useEffect(() => {
    if (graphData) {
      setNodes(graphData.nodes)
      setEdges(graphData.edges)

      // Small delay to ensure layout and rendering are complete before fitting view
      const timer = setTimeout(() => {
        fitView({ padding: 0.2 })
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [graphData, setNodes, setEdges, fitView])

  /**
   * Clear canvas and selection if no app is selected
   */
  useEffect(() => {
    if (selectedAppId === null) {
      setNodes([])
      setEdges([])
      setSelectedNodeId(null)
    }
  }, [selectedAppId, setNodes, setEdges, setSelectedNodeId])

  /**
   * Handle node selection changes
   * Syncs ReactFlow selection to Zustand store
   * Allows inspector panel to react to selection
   */
  const handleSelectionChange = useCallback(
    ({ nodes: selectedNodes }: { nodes: Node[]; edges: Edge[] }) => {
      if (selectedNodes.length > 0) {
        setSelectedNodeId(selectedNodes[0].id)
      } else {
        setSelectedNodeId(null)
      }
    },
    [setSelectedNodeId]
  )

  // Hook to track selection changes in the canvas
  useOnSelectionChange({
    onChange: handleSelectionChange,
  })

  /**
   * Handle deleting nodes via keyboard or UI: clear selection if deleted
   */
  const handleNodesDelete = useCallback(
    (deletedNodes: Node[]) => {
      const wasSelectedDeleted = deletedNodes.some((n) => n.id === selectedNodeId)
      if (wasSelectedDeleted) {
        setSelectedNodeId(null)
      }
    },
    [selectedNodeId, setSelectedNodeId]
  )

  return (
    <div className="w-full h-full relative">
      {selectedAppId === null && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="rounded-md border border-border bg-background/90 px-4 py-3 text-sm text-muted-foreground shadow-sm">
            Select an app to load its graph
          </div>
        </div>
      )}

      {isLoading && (
        <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
          <p className="text-sm text-muted-foreground animate-pulse font-medium">Loading App Graph...</p>
        </div>
      )}

      {isError && (
        <div className="absolute inset-0 bg-background/70 flex items-center justify-center z-10">
          <div className="rounded-md border border-destructive/30 bg-background px-4 py-3 text-sm text-destructive shadow-sm">
            {error instanceof Error ? error.message : 'Failed to load graph'}
          </div>
        </div>
      )}

      <ReactFlow<ServiceNode, Edge>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodesDelete={handleNodesDelete}
        fitView
      >
        {/* Dotted background */}
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />

        {/* Zoom and pan controls */}
        <Controls />

        {/* Mini map in corner */}
        <MiniMap
          nodeStrokeColor="#ccc"
          nodeColor="#fff"
          nodeBorderRadius={4}
          position="bottom-left"
        />
      </ReactFlow>
    </div>
  )
})

GraphCanvas.displayName = 'GraphCanvas'
