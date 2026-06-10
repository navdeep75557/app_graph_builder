import { Providers } from '@/app/providers'
import { Dashboard } from '@/components/layout/Dashboard'
import '@/styles/index.css'

/**
 * Root App Component
 * 
 * Composition:
 * 1. Providers (React Query, Zustand, etc.)
 * 2. Dashboard (Main UI)
 * 
 * Interview tip: Explain this structure
 * - Clean separation between setup and UI
 * - Easy to add routes here (React Router)
 * - Providers wrap everything so hooks work everywhere
 */

export function App() {
  return (
    <Providers>
      <Dashboard />
    </Providers>
  )
}

export default App
