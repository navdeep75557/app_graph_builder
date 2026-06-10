import { delay, http, HttpResponse } from 'msw'
import { App, GraphData, ServiceNode } from '@/types'
import { Edge } from '@xyflow/react'

/**
 * Mock Service Worker (MSW) handlers
 * 
 * Design rationale:
 * - MSW intercepts network requests at the fetch level
 * - No backend needed for development and testing
 * - Simulates realistic conditions: latency and errors
 * - Easy to swap with real API by removing MSW
 */

// Sample data
const MOCK_APPS: App[] = [
  { id: '1', name: 'Ecommerce App' },
  { id: '2', name: 'CRM App' },
  { id: '3', name: 'Analytics App' },
]

/**
 * Helper to create sample graph for each app
 * In production, this would come from a real backend
 */
function generateGraphForApp(appId: string): GraphData {
  // Different node configurations per app for variation
  const configs: Record<string, Partial<ServiceNode>[]> = {
    '1': [
      {
        id: '1',
        data: { name: 'Frontend', description: 'React UI', status: 'healthy', cpuLimit: 45 },
        position: { x: 0, y: 0 },
      },
      {
        id: '2',
        data: { name: 'API Gateway', description: 'REST API', status: 'healthy', cpuLimit: 62 },
        position: { x: 250, y: 0 },
      },
      {
        id: '3',
        data: { name: 'Database', description: 'PostgreSQL', status: 'healthy', cpuLimit: 78 },
        position: { x: 250, y: 150 },
      },
    ],
    '2': [
      {
        id: '1',
        data: { name: 'CRM Frontend', description: 'Web UI', status: 'degraded', cpuLimit: 55 },
        position: { x: 0, y: 0 },
      },
      {
        id: '2',
        data: { name: 'CRM Backend', description: 'Node.js', status: 'healthy', cpuLimit: 40 },
        position: { x: 250, y: 0 },
      },
      {
        id: '3',
        data: { name: 'Cache', description: 'Redis', status: 'healthy', cpuLimit: 30 },
        position: { x: 500, y: 0 },
      },
    ],
    '3': [
      {
        id: '1',
        data: { name: 'Data Collector', description: 'Pipeline', status: 'healthy', cpuLimit: 85 },
        position: { x: 0, y: 0 },
      },
      {
        id: '2',
        data: { name: 'Analytics Engine', description: 'Python', status: 'down', cpuLimit: 0 },
        position: { x: 250, y: 0 },
      },
      {
        id: '3',
        data: { name: 'Dashboard', description: 'Visualization', status: 'degraded', cpuLimit: 50 },
        position: { x: 500, y: 0 },
      },
    ],
  }

  const nodeConfigs = configs[appId] || configs['1']
  const nodes: ServiceNode[] = nodeConfigs.map((config, index) => ({
    id: config.id ?? `node-${index + 1}`,
    type: 'service',
    data: {
      name: config.data?.name ?? 'Service',
      description: config.data?.description,
      status: config.data?.status ?? 'healthy',
      cpuLimit: config.data?.cpuLimit ?? 50,
    },
    position: config.position ?? { x: 0, y: 0 },
  }))

  const edges: Edge[] = [
    { id: 'e1-2', source: '1', target: '2' },
    { id: 'e2-3', source: '2', target: '3' },
  ]

  return { nodes, edges }
}

/**
 * MSW handlers - intercept fetch calls and return mock data
 */
export const handlers = [
  /**
   * GET /api/apps
   * Return list of available apps
   * Simulates 500ms latency and 10% error rate
   */
  http.get('/api/apps', async () => {
    // Simulate network latency
    await delay(500)

    // Simulate random 10% error rate
    if (Math.random() < 0.1) {
      return HttpResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }

    return HttpResponse.json(MOCK_APPS)
  }),

  /**
   * GET /api/apps/:id/graph
   * Return graph data for a specific app
   * Simulates 500ms latency and 10% error rate
   */
  http.get('/api/apps/:id/graph', async ({ params }) => {
    const id = String(params.id)
    
    // Simulate network latency
    await delay(500)

    // Simulate random 10% error rate
    if (Math.random() < 0.1) {
      return HttpResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }

    const graphData = generateGraphForApp(id)
    return HttpResponse.json(graphData)
  }),
]
