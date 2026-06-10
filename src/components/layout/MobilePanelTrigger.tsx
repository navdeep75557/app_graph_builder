import React, { useEffect } from 'react'
import { useSelectedNodeId, useSetMobilePanelOpen } from '@/store/uiStore'

/**
 * Mobile Panel Trigger Component
 * 
 * Auto-opens drawer when node selected on mobile
 * Runs as a side effect, not rendered
 */

export const MobilePanelTrigger: React.FC = () => {
  const selectedNodeId = useSelectedNodeId()
  const setMobilePanelOpen = useSetMobilePanelOpen()

  useEffect(() => {
    // Auto-open drawer on mobile when node selected
    if (selectedNodeId) {
      // Only on mobile (could add window.innerWidth check if needed)
      setMobilePanelOpen(true)
    }
  }, [selectedNodeId, setMobilePanelOpen])

  return null
}

MobilePanelTrigger.displayName = 'MobilePanelTrigger'
