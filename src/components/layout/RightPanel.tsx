import React from 'react'
import { useIsMobilePanelOpen, useSetMobilePanelOpen, useSelectedNodeId } from '@/store/uiStore'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/Drawer'
import { InspectorPanel } from '@/features/inspector/InspectorPanel'
import { AppsList } from '@/features/apps/AppsList'

/**
 * Right Panel Mobile Drawer
 * 
 * On mobile: Drawer with Apps/Inspector
 * Drawer auto-opens when node selected
 * Can be manually toggled
 * 
 * Design rationale:
 * - Zustand store for drawer state (isMobilePanelOpen)
 * - Shows Inspector when node selected, Apps otherwise
 */

export const RightPanelDrawer: React.FC = React.memo(() => {
  const isOpen = useIsMobilePanelOpen()
  const setIsOpen = useSetMobilePanelOpen()
  const selectedNodeId = useSelectedNodeId()

  // Show inspector if node selected, otherwise apps
  const showInspector = !!selectedNodeId

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            {showInspector ? 'Node Inspector' : 'Apps'}
          </DrawerTitle>
        </DrawerHeader>
        <div className="px-4 pb-4 max-h-[70vh] overflow-y-auto">
          {showInspector ? <InspectorPanel /> : <AppsList />}
        </div>
      </DrawerContent>
    </Drawer>
  )
})

RightPanelDrawer.displayName = 'RightPanelDrawer'

/**
 * Right Panel Desktop Sidebar
 * 
 * On desktop: Static sidebar showing Apps and Inspector stacked
 */

export const RightPanelDesktop: React.FC = React.memo(() => {
  return (
    <div className="w-80 border-l border-border bg-background flex flex-col overflow-hidden">
      {/* Apps section - top */}
      <div className="flex-1 overflow-y-auto border-b border-border p-4">
        <AppsList />
      </div>

      {/* Inspector section - bottom */}
      <div className="flex-1 overflow-y-auto p-4">
        <InspectorPanel />
      </div>
    </div>
  )
})

RightPanelDesktop.displayName = 'RightPanelDesktop'

/**
 * Right Panel Responsive Wrapper
 * 
 * Shows drawer on mobile, sidebar on desktop
 */

export const RightPanel: React.FC = () => {
  return (
    <>
      {/* Mobile drawer - hidden on md+ */}
      <div className="md:hidden">
        <RightPanelDrawer />
      </div>

      {/* Desktop sidebar - hidden on mobile */}
      <div className="hidden md:flex">
        <RightPanelDesktop />
      </div>
    </>
  )
}

RightPanel.displayName = 'RightPanel'
