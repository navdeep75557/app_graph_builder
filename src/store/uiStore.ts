import { create } from 'zustand'

/**
 * Zustand store for UI and app state management
 * 
 * Design rationale:
 * - Zustand chosen for lightweight, TypeScript-friendly state management
 * - Minimal store: only UI state, not API data (delegated to React Query)
 * - selectedAppId: tracks current app in right panel
 * - selectedNodeId: tracks which node is selected in the graph
 * - isMobilePanelOpen: controls mobile drawer visibility
 * - activeInspectorTab: persists active tab when switching between nodes
 */

interface UIStore {
  // App & Node Selection
  selectedAppId: string | null
  selectedNodeId: string | null
  setSelectedAppId: (id: string | null) => void
  setSelectedNodeId: (id: string | null) => void

  // Mobile UI
  isMobilePanelOpen: boolean
  setMobilePanelOpen: (open: boolean) => void

  // Inspector State
  activeInspectorTab: 'config' | 'runtime'
  setActiveInspectorTab: (tab: 'config' | 'runtime') => void
}

export const useUIStore = create<UIStore>((set) => ({
  selectedAppId: null,
  selectedNodeId: null,
  setSelectedAppId: (id: string | null) => set({ selectedAppId: id }),
  setSelectedNodeId: (id: string | null) => set({ selectedNodeId: id }),

  isMobilePanelOpen: false,
  setMobilePanelOpen: (open: boolean) => set({ isMobilePanelOpen: open }),

  activeInspectorTab: 'config',
  setActiveInspectorTab: (tab: 'config' | 'runtime') => set({ activeInspectorTab: tab }),
}))

/**
 * Selector hooks for better performance and type safety
 * Each selector allows components to subscribe only to relevant state
 */

export const useSelectedAppId = () => useUIStore((state) => state.selectedAppId)
export const useSetSelectedAppId = () => useUIStore((state) => state.setSelectedAppId)

export const useSelectedNodeId = () => useUIStore((state) => state.selectedNodeId)
export const useSetSelectedNodeId = () => useUIStore((state) => state.setSelectedNodeId)

export const useIsMobilePanelOpen = () => useUIStore((state) => state.isMobilePanelOpen)
export const useSetMobilePanelOpen = () => useUIStore((state) => state.setMobilePanelOpen)

export const useActiveInspectorTab = () => useUIStore((state) => state.activeInspectorTab)
export const useSetActiveInspectorTab = () => useUIStore((state) => state.setActiveInspectorTab)
