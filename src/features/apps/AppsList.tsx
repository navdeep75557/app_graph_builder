import React from 'react'
import { useApps } from '@/hooks/useAPI'
import { useSelectedAppId, useSetSelectedAppId } from '@/store/uiStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { App } from '@/types'

/**
 * Apps List Component
 * 
 * Displays available apps fetched from API via React Query.
 * Selecting an app:
 * 1. Updates selectedAppId in Zustand
 * 2. useGraphSync hook detects change
 * 3. Graph query is fetched automatically
 * 4. Canvas updates with new graph
 * 
 * Design rationale:
 * - React Query for API state (loading, error, data)
 * - Zustand for selection state
 * - Separation of concerns: this component only handles UI display
 */

export const AppsList: React.FC = React.memo(() => {
  const { data: apps, isLoading, error } = useApps()
  const selectedAppId = useSelectedAppId()
  const setSelectedAppId = useSetSelectedAppId()

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardHeader>
          <CardTitle className="text-red-900">Error</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-red-800">Failed to load apps</p>
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Apps</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Apps</CardTitle>
        <CardDescription>Select an app to view its graph</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {apps?.map((app: App) => (
          <Button
            key={app.id}
            onClick={() => setSelectedAppId(app.id)}
            variant={selectedAppId === app.id ? 'default' : 'outline'}
            className="w-full justify-start"
          >
            {app.name}
          </Button>
        ))}
      </CardContent>
    </Card>
  )
})

AppsList.displayName = 'AppsList'
