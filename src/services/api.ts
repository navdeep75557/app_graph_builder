import { App, GraphData } from '@/types'

/**
 * API service for fetching apps and graph data
 * Separation of concerns: all API calls centralized here
 */

const API_BASE = '/api'

/**
 * Fetch list of all available apps
 * Used in the right sidebar to select which app to view
 */
export async function fetchApps(): Promise<App[]> {
  const response = await fetch(`${API_BASE}/apps`)
  if (!response.ok) {
    throw new Error(`Failed to fetch apps: ${response.statusText}`)
  }
  return response.json()
}

/**
 * Fetch graph data for a specific app
 * Returns nodes and edges to populate the ReactFlow canvas
 * 
 * @param appId - The ID of the app whose graph to fetch
 */
export async function fetchGraph(appId: string): Promise<GraphData> {
  const response = await fetch(`${API_BASE}/apps/${appId}/graph`)
  if (!response.ok) {
    throw new Error(`Failed to fetch graph for app ${appId}: ${response.statusText}`)
  }
  return response.json()
}
