import { useCallback } from 'react'
import { useReactFlow, Edge } from '@xyflow/react'
import { ServiceNode, ServiceNodeData } from '@/types'

/**
 * Custom hook for managing node data mutations
 * Abstracts away ReactFlow store interaction for cleaner component code
 * 
 * Design rationale:
 * - useCallback memoizes functions to prevent unnecessary re-renders
 * - Keeps components focused on UI, not ReactFlow state management
 * - Single responsibility: node data updates/deletion
 */
export function useNodeUpdater() {
  const { setNodes, setEdges } = useReactFlow<ServiceNode, Edge>()

  /**
   * Helper function to update specific node data properties.
   * Leverages ReactFlow's functional setNodes to ensure fresh state access.
   */
  const updateNodeData = useCallback(
    (nodeId: string, data: Partial<ServiceNodeData>) => {
      setNodes((nodes: ServiceNode[]) =>
        nodes.map((node: ServiceNode) =>
          node.id === nodeId
            ? { ...node, data: { ...node.data, ...data } }
            : node
        )
      )
    },
    [setNodes]
  )

  /**
   * Update a node's name
   */
  const updateNodeName = useCallback(
    (nodeId: string, name: string) => {
      updateNodeData(nodeId, { name })
    },
    [updateNodeData]
  )

  /**
   * Update a node's description
   */
  const updateNodeDescription = useCallback(
    (nodeId: string, description: string) => {
      updateNodeData(nodeId, { description })
    },
    [updateNodeData]
  )

  /**
   * Update a node's CPU limit (0-100)
   */
  const updateNodeCpuLimit = useCallback(
    (nodeId: string, cpuLimit: number) => {
      // Clamp value between 0 and 100
      const clampedValue = Math.max(0, Math.min(100, cpuLimit))
      updateNodeData(nodeId, { cpuLimit: clampedValue })
    },
    [updateNodeData]
  )

  /**
   * Delete a node and all of its connected edges from the graph
   */
  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nodes: ServiceNode[]) => nodes.filter((node: ServiceNode) => node.id !== nodeId))
      setEdges((edges: Edge[]) =>
        edges.filter((edge: Edge) => edge.source !== nodeId && edge.target !== nodeId)
      )
    },
    [setNodes, setEdges]
  )

  return {
    updateNodeName,
    updateNodeDescription,
    updateNodeCpuLimit,
    handleDeleteNode,
  }
}
