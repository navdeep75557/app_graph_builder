import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

/**
 * Create a single QueryClient instance
 * This manages cache, refetching, and query state
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Retry failed requests 3 times
      retry: 3,
      // Cache fresh data for 5 minutes by default
      staleTime: 5 * 60 * 1000,
      // Keep data in cache for 10 minutes even if unused
      gcTime: 10 * 60 * 1000,
    },
  },
})

/**
 * React Query Provider
 * 
 * Design rationale:
 * - Centralized configuration for all queries
 * - Single QueryClient for entire app
 * - Reasonable defaults for caching and retry behavior
 */

interface QueryProviderProps {
  children: React.ReactNode
}

export const QueryProvider: React.FC<QueryProviderProps> = ({ children }) => (
  <QueryClientProvider client={queryClient}>
    {children}
  </QueryClientProvider>
)

QueryProvider.displayName = 'QueryProvider'
