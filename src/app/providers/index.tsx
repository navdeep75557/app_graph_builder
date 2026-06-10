import React from 'react'
import { QueryProvider } from '@/app/providers/QueryProvider'

/**
 * Root Providers Component
 * 
 * Wraps entire app with all necessary providers in correct order:
 * 1. React Query (for server state)
 * 2. Zustand (optional but good practice to show hierarchy)
 * 
 * Design rationale:
 * - Centralized provider composition
 * - Easy to add more providers (Redux, Auth, Theme, etc.)
 * - Single point of entry for dependency setup
 */

interface ProvidersProps {
  children: React.ReactNode
}

export const Providers: React.FC<ProvidersProps> = ({ children }) => (
  <QueryProvider>
    {children}
  </QueryProvider>
)

Providers.displayName = 'Providers'
