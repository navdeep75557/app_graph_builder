import React from 'react'
import { Button } from '@/components/ui/Button'
import { Layout, Layers, GitBranch, Settings } from 'lucide-react'
import { useSetSelectedAppId } from '@/store/uiStore'

/**
 * Left Sidebar Component
 * 
 * Static navigation with icons:
 * - Dashboard
 * - Apps
 * - Graph
 * - Settings
 * 
 * Currently placeholder - in full app would route between views
 */

export const LeftSidebar: React.FC = React.memo(() => {
  const setSelectedAppId = useSetSelectedAppId()

  const navigationItems = [
    { icon: Layout, label: 'Dashboard', id: 'dashboard' },
    { icon: Layers, label: 'Apps', id: 'apps' },
    { icon: GitBranch, label: 'Graph', id: 'graph' },
    { icon: Settings, label: 'Settings', id: 'settings' },
  ]

  return (
    <div className="w-16 border-r border-border bg-secondary/30 flex flex-col items-center py-4 gap-4">
      {navigationItems.map((item) => {
        const Icon = item.icon
        return (
          <Button
            key={item.id}
            variant="ghost"
            size="icon"
            title={item.label}
            className="h-10 w-10"
            onClick={() => {
              // Placeholder navigation
              if (item.id === 'apps') {
                setSelectedAppId(null)
              }
            }}
          >
            <Icon className="w-5 h-5" />
          </Button>
        )
      })}
    </div>
  )
})

LeftSidebar.displayName = 'LeftSidebar'
