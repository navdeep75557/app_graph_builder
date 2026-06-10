import { useQuery } from '@tanstack/react-query'
import { fetchApps, fetchGraph } from '@/services/api'

/**
 * Query key constants for React Query
 * Helps with cache invalidation and debugging
 */
export const queryKeys = {
  all: ['apps'] as const,
  lists: () => [...queryKeys.all, 'list'] as const,
  graphs: () => [...queryKeys.all, 'graphs'] as const,
  graph: (appId: string) => [...queryKeys.graphs(), appId] as const,
}

/**
 * Fetch all available apps
 * 
 * Design rationale:
 * - React Query chosen for server state management
 * - Handles caching, refetching, loading/error states
 * - Automatic retry on failure (default 3 retries)
 * - Stale time set to 5 minutes (apps don't change frequently)
 */
export function useApps() {
  return useQuery({
    queryKey: queryKeys.lists(),
    queryFn: fetchApps,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 3,
  })
}

/**
 * Fetch graph data for a specific app
 * 
 * @param appId - App ID to fetch graph for
 * @returns Query result with nodes and edges
 * 
 * Design rationale:
 * - Automatically enabled/disabled based on appId presence
 * - Cache invalidation when appId changes
 * - Shorter stale time than apps (graph can change more frequently)
 */
export function useGraph(appId: string | null) {
  return useQuery({
    queryKey: appId ? queryKeys.graph(appId) : [],
    queryFn: () => appId ? fetchGraph(appId) : Promise.reject(new Error('No app selected')),
    enabled: appId !== null,
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 2,
  })
}
