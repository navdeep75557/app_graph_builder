import { Node, Edge } from '@xyflow/react'

/**
 * Service node status - indicates the health/state of a service
 */
export type NodeStatus = 'healthy' | 'degraded' | 'down'

/**
 * Data model for service nodes in the graph
 * Strictly typed to ensure consistency across the application
 */
export interface ServiceNodeData extends Record<string, unknown> {
  name: string
  description?: string
  status: NodeStatus
  cpuLimit: number
}

/**
 * Extended node type combining ReactFlow's Node with our ServiceNodeData
 */
export type ServiceNode = Node<ServiceNodeData, 'service'>

/**
 * Application type for the apps list
 */
export interface App {
  id: string
  name: string
}

/**
 * Graph structure returned from API
 * Contains nodes and edges for a specific app
 */
export interface GraphData {
  nodes: ServiceNode[]
  edges: Edge[]
}
