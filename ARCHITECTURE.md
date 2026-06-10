# Architecture & Design Patterns

## System Architecture

### High-Level Data Flow

```
┌─────────────────────────────────────────────────────┐
│                   User Interface                     │
│  (Dashboard, Inspector, Canvas, TopBar, Sidebar)   │
└────────────────┬────────────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
        ▼                 ▼
    ┌────────┐      ┌──────────┐
    │ Zustand│      │ React    │
    │ Stores │      │ Query    │
    │(UI & │      │Cache &   │
    │Graph)│      │Sync      │
    └────────┘      └──────────┘
        │                 │
        └────────┬────────┘
                 │
                 ▼
        ┌────────────────┐
        │  API Layer     │
        │  (services/)   │
        └────────┬───────┘
                 │
        ┌────────▼────────┐
        │  MSW Mock API   │
        │  (or real API)  │
        └─────────────────┘
```

---

## Design Patterns Used

### 1. Custom Hooks Pattern

**Purpose:** Encapsulate complex logic and reuse across components.

**Example: useNodeUpdater**
```typescript
// Hides Zustand implementation details
// Provides type-safe mutation functions
export function useNodeUpdater() {
  const updateNodeData = useGraphStore((state) => state.updateNodeData)
  
  const updateNodeName = useCallback(
    (nodeId: string, name: string) => {
      updateNodeData(nodeId, { name })
    },
    [updateNodeData]
  )
  
  return { updateNodeName, ... }
}
```

**Benefits:**
- Components don't need to know about Zustand
- Mutation logic is centralized
- Easy to test in isolation
- Easy to refactor implementation

---

### 2. Selector Pattern (Zustand)

**Purpose:** Subscribe to specific state slices instead of entire store.

**Without selectors (causes unnecessary re-renders):**
```typescript
export function MyComponent() {
  const state = useUIStore()  // ❌ Re-renders on ANY state change
  return <div>{state.selectedAppId}</div>
}
```

**With selectors (optimal):**
```typescript
export function MyComponent() {
  const selectedAppId = useUIStore((state) => state.selectedAppId)  // ✅ Only re-renders when this changes
  return <div>{selectedAppId}</div>
}
```

---

### 3. Composition Pattern

**Purpose:** Build complex UIs from simple, focused components.

**Example: Dashboard composition**
```typescript
export const Dashboard: React.FC = () => {
  return (
    <div>
      <TopBar />                {/* Focused: just the top bar */}
      <div>
        <LeftSidebar />        {/* Focused: just nav icons */}
        <GraphCanvas />        {/* Focused: just the graph */}
        <RightPanel />         {/* Focused: just the right panel */}
      </div>
    </div>
  )
}
```

Each component is:
- Small (< 200 lines usually)
- Single responsibility
- Testable in isolation
- Reusable

---

### 4. Separation of Concerns

**API Layer:**
```typescript
// Pure fetch functions, no caching
export async function fetchApps(): Promise<App[]> {
  const response = await fetch('/api/apps')
  return response.json()
}
```

**Data Fetching Layer:**
```typescript
// React Query for caching, retry, refetch
export function useApps() {
  return useQuery({
    queryKey: queryKeys.lists(),
    queryFn: fetchApps,
    staleTime: 5 * 60 * 1000,
  })
}
```

**UI Layer:**
```typescript
// Components only render, don't fetch
export function AppsList() {
  const { data: apps } = useApps()
  return <div>{apps?.map(...)}</div>
}
```

---

### 5. Provider Pattern

**Purpose:** Set up application-wide services and dependencies.

```typescript
export function App() {
  return (
    <Providers>        {/* React Query client setup */}
      <Dashboard />    {/* Main UI */}
    </Providers>
  )
}
```

Benefits:
- Dependency injection
- Centralized configuration
- Easy to add/remove providers
- Clear initialization order

---

### 6. Feature-Based Organization

**Old way (component-based):**
```
components/
├── AppsList.tsx
├── InspectorPanel.tsx
├── ConfigTab.tsx
├── RuntimeTab.tsx
└── GraphCanvas.tsx
```

**New way (feature-based):**
```
features/
├── apps/
│   └── AppsList.tsx
├── inspector/
│   ├── InspectorPanel.tsx
│   ├── ConfigTab.tsx
│   └── RuntimeTab.tsx
└── graph/
    └── GraphCanvas.tsx
```

**Benefits:**
- Related code lives together
- Easy to understand scope of features
- Easy to extract features later
- Clear dependencies between features

---

## State Management Strategy

### What Goes Where?

```
┌──────────────────────────────────────────────────────────┐
│                   Application State                      │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  UI State           │  Server State    │  Local State   │
│  (Zustand)          │  (React Query)   │  (Component)   │
│                     │                  │                 │
│  • selectedAppId    │  • Apps list     │  • Input focus │
│  • selectedNodeId   │  • Graph data    │  • Form input  │
│  • activeTab        │  • Loading state │  • Hover state │
│  • isMobilePanelOpen│  • Error state   │                 │
│                     │                  │                 │
└─────────────────────┴──────────────────┴──────────────────┘
```

**Decision tree:**

```
Question: Where should this state go?

1. Is it from a server API?
   → Yes: React Query (caching, auto-refetch, etc.)
   → No: Continue

2. Is it UI-related (selections, modals, tabs)?
   → Yes: Zustand UIStore
   → No: Continue

3. Is it graph-related (nodes, edges)?
   → Yes: Zustand graphStore
   → No: Continue

4. Is it only relevant to one component?
   → Yes: Component local state (useState)
   → No: Consider one of the above
```

---

## Performance Optimization Strategies

### 1. Memoization (React.memo)

```typescript
// Without memo: Re-renders if ANY prop changes
function Item({ name, onClick, data }) {
  return <div onClick={onClick}>{name}</div>
}

// With memo: Only re-renders if name or onClick reference changes
export const Item = React.memo(
  ({ name, onClick, data }) => <div onClick={onClick}>{name}</div>,
  (prevProps, nextProps) => {
    // Custom comparison: only compare name
    return prevProps.name === nextProps.name
  }
)
```

### 2. useCallback

```typescript
// Without useCallback: New function created every render
function Parent() {
  const handleClick = () => { /* ... */ }  // ❌ New function each render
  return <Child onClick={handleClick} />
}

// With useCallback: Function reference stable unless dependencies change
function Parent() {
  const handleClick = useCallback(() => { /* ... */ }, [])  // ✅ Same function reference
  return <Child onClick={handleClick} />
}
```

### 3. Zustand Selectors

```typescript
// Without selectors: Re-renders on any store change
const state = useUIStore()

// With selectors: Only re-renders on specific property change
const selectedAppId = useUIStore((state) => state.selectedAppId)
```

### 4. React Query Caching

```typescript
// Automatically prevents duplicate requests
useQuery({
  queryKey: ['apps'],
  queryFn: fetchApps,
  staleTime: 5 * 60 * 1000,  // Cache for 5 minutes
})
```

---

## Testing Strategy

### Unit Testing (Components)

```typescript
import { render, screen } from '@testing-library/react'
import { AppsList } from '@/features/apps/AppsList'
import { QueryClientProvider } from '@tanstack/react-query'

test('renders app buttons', () => {
  render(
    <QueryClientProvider client={queryClient}>
      <AppsList />
    </QueryClientProvider>
  )
  
  expect(screen.getByText('Ecommerce App')).toBeInTheDocument()
})
```

### Hook Testing

```typescript
import { renderHook, act } from '@testing-library/react'
import { useNodeUpdater } from '@/hooks/useNodeUpdater'

test('updates node name', () => {
  const { result } = renderHook(() => useNodeUpdater())
  
  act(() => {
    result.current.updateNodeName('node-1', 'New Name')
  })
  
  // Assert node was updated
})
```

### Integration Testing

```typescript
test('selecting app loads graph', async () => {
  render(<Dashboard />)
  
  // User clicks app
  fireEvent.click(screen.getByText('Ecommerce App'))
  
  // Graph loads
  await waitFor(() => {
    expect(screen.getByText('Frontend')).toBeInTheDocument()
  })
})
```

---

## Error Handling

### API Errors
```typescript
const { data, error, isError } = useApps()

if (isError) {
  return <ErrorBoundary error={error} />
}
```

### Type Errors
```typescript
// TypeScript catches these at compile time
// No `any` types
interface ServiceNodeData {
  name: string
  cpuLimit: number
  // ❌ Missing `status` caught by TypeScript
}
```

### Runtime Errors
```typescript
try {
  const data = await fetchGraph(appId)
} catch (error) {
  console.error('Failed to fetch graph:', error)
  // Handle gracefully
}
```

---

## Scalability Considerations

### If Growing to 10,000+ LOC

1. **Add routing:** React Router
2. **Add state persistence:** LocalStorage persistence for Zustand
3. **Add authentication:** Auth provider
4. **Add form validation:** React Hook Form + Zod
5. **Add E2E tests:** Cypress
6. **Add analytics:** Mixpanel, Segment
7. **Monorepo:** Nx, Turborepo
8. **API versioning:** v1/, v2/ endpoints

### Modular Structure for Large Teams

```
apps/
├── graph-builder/    # Main app
└── admin/           # Admin dashboard

packages/
├── ui/              # Shared UI components
├── hooks/           # Shared hooks
├── api/             # API client library
└── types/           # Shared types
```

---

## Code Quality Standards

### TypeScript Strictness

```typescript
// Enabled in tsconfig.json
"strict": true,
"noImplicitAny": true,
"noUnusedLocals": true,
"noUnusedParameters": true,
"strictNullChecks": true,
```

### Linting Rules

```javascript
// .eslintrc.cjs
rules: {
  '@typescript-eslint/no-explicit-any': 'error',  // ❌ No any types
  'react-hooks/exhaustive-deps': 'warn',          // ⚠️ Hook deps
}
```

### Naming Conventions

- **Variables:** `camelCase`
- **Functions:** `camelCase`, prefix hooks with `use`
- **Types:** `PascalCase`
- **Constants:** `UPPER_SNAKE_CASE`
- **Components:** `PascalCase`

```typescript
// ✅ Correct
const userName = 'John'
const useApps = () => { /* ... */ }
type ServiceNode = { /* ... */ }
const API_URL = 'http://localhost:3000'
const AppsList = () => { /* ... */ }

// ❌ Wrong
const user_name = 'John'
const getApps = () => { /* ... */ }
type serviceNode = { /* ... */ }
const apiUrl = 'http://localhost:3000'
const appsList = () => { /* ... */ }
```

---

## Common Pitfalls to Avoid

### 1. Prop Drilling
❌ Bad: Passing props through many levels
✅ Good: Use Zustand or Context for shared state

### 2. Putting Server State in Zustand
❌ Bad: Storing API data in Zustand
✅ Good: Use React Query for API data

### 3. Forgetting useCallback Dependencies
❌ Bad: `useCallback(() => doSomething(id), [])`
✅ Good: `useCallback(() => doSomething(id), [id])`

### 4. Over-Memoizing
❌ Bad: Wrapping every component in React.memo
✅ Good: Only memoize expensive components

### 5. Mixed Concerns
❌ Bad: Component handles API calls, state, AND rendering
✅ Good: Separate into layers (component, hook, service)

---

## Interview Talking Points

When explaining your architecture:

> "We separate state into layers:
> - UI state (selections) lives in Zustand
> - Server state (API data) lives in React Query
> - Graph state (nodes/edges) is in a separate Zustand store
>
> This ensures changes to one layer don't unnecessarily affect others.
> Components stay focused on rendering."

---

**Build better, faster, together.** ✨
