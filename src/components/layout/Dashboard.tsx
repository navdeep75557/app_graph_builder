import React from 'react'
import { TopBar } from '@/components/layout/TopBar'
import { LeftSidebar } from '@/components/layout/LeftSidebar'
import { RightPanel } from '@/components/layout/RightPanel'
import { MobilePanelTrigger } from '@/components/layout/MobilePanelTrigger'
import { GraphCanvas } from '@/features/graph/GraphCanvas'
import { ReactFlowProvider } from '@xyflow/react'

/**
 * Main Dashboard Layout
 * 
 * Responsive layout structure:
 * 
 * Desktop:
 * ┌─────────────────────────────────────────────┐
 * │            TopBar                           │
 * ├──┬─────────────────────────────┬────────────┤
 * │  │                             │            │
 * │  │      GraphCanvas            │ RightPanel │
 * │  │      (ReactFlow)            │ (Sidebar)  │
 * │  │                             │            │
 * └──┴─────────────────────────────┴────────────┘
 * LeftSidebar
 * 
 * Mobile:
 * ┌──────────────────────────────┐
 * │    TopBar                    │
 * ├──┬──────────────────────────┤
 * │  │                          │
 * │  │  GraphCanvas             │
 * │  │  (ReactFlow)             │
 * │  │  [Drawer for Apps/Panel] │
 * │  │                          │
 * └──┴──────────────────────────┘
 * LeftSidebar
 * 
 * Interview tip: Explain why we use ReactFlowProvider wrapper
 * - Provides ReactFlow context to all children
 * - Required for hooks like useReactFlow, useOnSelectionChange
 */

export const Dashboard: React.FC = () => {
  return (
    <ReactFlowProvider>
      <div className="h-screen flex flex-col bg-background">
        {/* Auto-open mobile drawer on node select */}
        <MobilePanelTrigger />

        {/* Top navigation bar */}
        <TopBar />

        {/* Main content area with sidebar and canvas */}
        <div className="flex-1 flex min-h-0">
          {/* Left navigation sidebar */}
          <LeftSidebar />

          {/* Center: ReactFlow canvas */}
          <div className="flex-1 min-w-0">
            <GraphCanvas />
          </div>

          {/* Right panel: Apps + Inspector (desktop) or Drawer (mobile) */}
          <RightPanel />
        </div>
      </div>
    </ReactFlowProvider>
  )
}

Dashboard.displayName = 'Dashboard'
