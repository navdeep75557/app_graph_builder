# Getting Started - App Graph Builder

## First Time Setup

### 1. Install Dependencies
```bash
npm install
```

This installs:
- **React 19** - UI framework
- **Vite** - Build tool & dev server
- **TypeScript** - Type safety
- **@xyflow/react** - Graph visualization
- **TanStack Query** - Server state management
- **Zustand** - Client state management
- **shadcn/ui** - UI components
- **MSW** - Mock API for development
- **Tailwind CSS** - Styling

### 2. Start Development Server
```bash
npm run dev
```

The app opens at `http://localhost:5173` and automatically reloads on file changes.

### 3. Verify It Works

You should see:
- **Top Bar** with "App Graph Builder" logo
- **Left Sidebar** with navigation icons
- **Center Canvas** with a graph visualization (wait for mock API to load)
- **Right Panel** with "Apps" list and "Inspector" panel
- **3 sample apps** in the right panel

Click an app to load its graph. Then click a node in the canvas to see it highlighted and show node details in the Inspector.

---

## Project Structure Overview

### Key Directories

#### `/src/types`
Central type definitions. Single source of truth for interfaces:
- `ServiceNodeData` - Node data model
- `App` - Application type
- `GraphData` - Graph structure

**Interview point:** "Why have a separate types file? — Ensures consistency across the entire app. If you change the node structure, TypeScript catches breaking changes everywhere."

#### `/src/store`
**Zustand stores** for state management:
- `uiStore.ts` - UI state (selections, mobile drawer)
- `graphStore.ts` - Graph state (nodes, edges)

**Interview point:** "Why split into two stores? — Separation of concerns. UI state changes frequently (selections), while graph state is more stable. Changes to one don't trigger unnecessary re-renders of the other."

#### `/src/hooks`
Custom React hooks that encapsulate logic:
- `useAPI.ts` - React Query hooks for fetching
- `useNodeUpdater.ts` - Graph mutations
- `useGraphSync.ts` - Sync data between Query and Zustand

**Interview point:** "Custom hooks are crucial for code reuse and clarity. Each hook has one responsibility and hides implementation details from components."

#### `/src/features`
Feature-specific components grouped by domain:
- `/graph` - Canvas and node components
- `/apps` - Apps list
- `/inspector` - Node inspector panel

**Interview point:** "Feature-based organization scales better than putting everything in one components folder. Easy to find related code and extract features later."

#### `/src/components/layout`
Structural layout components:
- `Dashboard.tsx` - Main layout wrapper
- `TopBar.tsx` - Header with controls
- `LeftSidebar.tsx` - Navigation icons
- `RightPanel.tsx` - Apps + Inspector (desktop/mobile responsive)

#### `/src/services`
API layer:
- `api.ts` - Fetch functions (no caching logic here)

**Interview point:** "Services are pure functions. Caching logic lives in React Query hooks, not here. This keeps the API layer simple and testable."

#### `/src/mocks`
MSW mock API:
- `handlers.ts` - API route handlers
- `worker.ts` - MSW initialization

**Interview point:** "MSW lets us develop without a backend. It's production-ready too—easy to disable in production while keeping the same code."

---

## Common Development Tasks

### Adding a New UI Component

1. Create a file in `/src/components/ui/MyComponent.tsx`
2. Follow shadcn/ui patterns (copy existing components)
3. Use TypeScript interfaces for props
4. Add to `/src/components/ui/index.ts` exports

Example:
```typescript
// src/components/ui/Alert.tsx
import React from 'react'
import { cn } from '@/utils'

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'destructive'
}

export const Alert: React.FC<AlertProps> = ({ variant = 'default', ...props }) => (
  <div className={cn(
    'rounded-lg border p-4',
    variant === 'destructive' && 'bg-red-50 border-red-200'
  )} {...props} />
)
```

### Adding a New API Endpoint

1. Add handler to `/src/mocks/handlers.ts`:
```typescript
http.post('/api/apps/:id/update', async ({ params, request }) => {
  const body = await request.json()
  // Process and respond
  return HttpResponse.json({ success: true })
})
```

2. Add fetch function to `/src/services/api.ts`:
```typescript
export async function updateApp(id: string, data: Partial<App>) {
  const response = await fetch(`/api/apps/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return response.json()
}
```

3. Add React Query hook to `/src/hooks/useAPI.ts`:
```typescript
export function useUpdateApp() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (params: { id: string; data: Partial<App> }) =>
      updateApp(params.id, params.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.lists() })
    },
  })
}
```

### Updating Node Data

Use the `useNodeUpdater()` hook:

```typescript
const { updateNodeName, updateNodeCpuLimit } = useNodeUpdater()

// Update name
updateNodeName('node-1', 'New Name')

// Update CPU
updateNodeCpuLimit('node-1', 85)
```

### Debugging State

**Check UI state:**
```javascript
// Browser console
import { useUIStore } from '@/store/uiStore'
useUIStore.getState()
// Returns: { selectedAppId: '1', selectedNodeId: 'node-2', ... }
```

**Check graph state:**
```javascript
import { useGraphStore } from '@/store/graphStore'
useGraphStore.getState()
// Returns: { nodes: [...], edges: [...], ... }
```

**Check React Query:**
```javascript
// Install React Query DevTools (optional)
npm install @tanstack/react-query-devtools
```

Then in `src/main.tsx`:
```typescript
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

// In JSX
<QueryClientProvider client={queryClient}>
  <App />
  <ReactQueryDevtools initialIsOpen={false} />
</QueryClientProvider>
```

---

## Code Quality Commands

```bash
# Type check (catches TypeScript errors)
npm run typecheck

# Lint (checks code style, catches bugs)
npm run lint

# Fix linting issues
npm run lint -- --fix

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Understanding the Data Flow

### Scenario: User selects an app

```
1. User clicks "Ecommerce App" button
   ↓
2. AppsList component calls setSelectedAppId('1')
   ↓
3. useUIStore updates selectedAppId state
   ↓
4. useGraphSync hook detects selectedAppId changed
   ↓
5. useGraph('1') hook makes React Query request
   ↓
6. MSW intercepts fetch to /api/apps/1/graph
   ↓
7. Returns mock graph data (nodes + edges)
   ↓
8. useGraphSync syncs data to useGraphStore
   ↓
9. GraphCanvas reads nodes/edges from useGraphStore
   ↓
10. React re-renders with new graph
```

### Scenario: User edits node name

```
1. User types in ConfigTab input
   ↓
2. onChange handler calls updateNodeName()
   ↓
3. updateNodeName uses useNodeUpdater hook
   ↓
4. useNodeUpdater calls graphStore.updateNodeData()
   ↓
5. Zustand updates the node in state
   ↓
6. ServiceNodeComponent re-renders with new name
   ↓
7. Inspector also re-renders (subscribes to selectedNode)
```

**Key insight:** Notice how data flows from user input → Zustand → component re-render. No API calls needed—this is optimistic local state update.

---

## Performance Tips

### Check Component Renders
React DevTools Chrome extension shows which components are re-rendering and why. Install it and look for unnecessary renders.

### Memoization
Only memoize expensive components. Don't over-optimize:

```typescript
// ✅ Good: Expensive component with memo
export const GraphCanvas = React.memo(() => {
  // Complex ReactFlow rendering
})

// ❌ Bad: Simple component over-optimized
export const Badge = React.memo(({ text }) => <span>{text}</span>)
```

### Selector Functions
Use Zustand selectors to subscribe to only what you need:

```typescript
// ❌ All state changes cause re-render
const state = useUIStore()

// ✅ Only selectedAppId changes cause re-render
const selectedAppId = useUIStore((state) => state.selectedAppId)
```

---

## Troubleshooting

### "Cannot find module '@/utils'"
Check `tsconfig.json` has correct `paths` configuration. It should map `@/*` to `src/*`.

### MSW not intercepting API calls
- Check browser console for MSW startup messages
- Ensure MSW handler matches the exact fetch URL
- Verify `worker.start()` is called in `main.tsx`

### Graph not loading
- Check right panel: Did you select an app?
- Open browser DevTools → Network tab
- Should see request to `/api/apps/1/graph`
- Check for errors in Console tab

### TypeScript errors on build
Run `npm run typecheck` to see all errors at once instead of per-file.

---

## Next Steps to Learn

1. **Read the code top-to-bottom:**
   - Start: `src/App.tsx`
   - Then: `src/components/layout/Dashboard.tsx`
   - Then: `src/hooks/useAPI.ts`
   - Then: `src/store/uiStore.ts`

2. **Make a small change:**
   - Change app names in `src/mocks/handlers.ts`
   - Add a new status option (e.g., 'warning')
   - Change colors in `src/utils/index.ts`

3. **Add a feature:**
   - New node property (e.g., `version: string`)
   - New inspector tab
   - New API endpoint

4. **Read the tests** (if added):
   - Understand how components are tested
   - How to mock hooks
   - How to assert state changes

---

## Interview Preparation

When explaining this code in an interview, be ready to discuss:

1. **Architecture decisions:**
   - "Why Zustand instead of Context API?"
   - "Why React Query for this?"
   - "How does state separate between UI and server?"

2. **Data flow:**
   - "Walk me through selecting an app"
   - "How does editing a node update the UI?"
   - "What causes a re-render?"

3. **Performance:**
   - "Why is this component memoized?"
   - "What would happen if we removed this useCallback?"
   - "How do selectors prevent re-renders?"

4. **TypeScript:**
   - "Why have ServiceNodeData type?"
   - "What does 'strict: true' catch?"
   - "Why ServiceNode vs just Node?"

5. **Testing mindset:**
   - "How would you test this component?"
   - "How would you test this custom hook?"
   - "How would you mock React Query?"

Be specific, reference actual code, and show you understand the "why" not just the "what."

---

Happy coding! 🚀
