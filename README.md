# App Graph Builder

A production-quality React dashboard for viewing and editing application service graphs. The app uses ReactFlow for the canvas, TanStack Query for mock API data, Zustand for small UI state, TypeScript strict mode, TailwindCSS, shadcn-style UI primitives, and MSW for local API simulation.

## Setup Instructions

```bash
npm install
npm run dev
```

Useful project commands:

```bash
npm run build
npm run preview
npm run lint
npm run typecheck
```

The Vite dev server runs at `http://localhost:5173` by default.

## Architecture Overview

```text
src/
  app/          Application providers and future router boundary
  components/   Reusable layout and shadcn-style UI components
  features/     Feature implementations for graph, apps, and inspector
  hooks/        Query and ReactFlow mutation hooks
  store/        Minimal Zustand UI store and selectors
  services/     Fetch client functions
  mocks/        MSW handlers and browser worker
  types/        Shared TypeScript domain types
  utils/        Small cross-feature helpers
```

The main dashboard is assembled in `components/layout/Dashboard.tsx`. `GraphCanvas` owns the ReactFlow canvas interaction, `AppsList` owns app selection, and `InspectorPanel` owns selected-node editing.

## State Management Decisions

Zustand stores only UI state:

- `selectedAppId`
- `selectedNodeId`
- `isMobilePanelOpen`
- `activeInspectorTab`

ReactFlow owns nodes, edges, dragging, selection, keyboard delete, pan, and zoom. TanStack Query owns API data, loading, errors, caching, and app-specific graph refetching. This avoids duplicating graph or server state in Zustand.

## Why Zustand

Zustand is small, typed, and selector-friendly. It is ideal here because the shared client state is tiny and cross-cutting: layout components, the canvas, and the inspector all need to know app/node selection without prop drilling.

## Why TanStack Query

TanStack Query is used for server state because `/api/apps` and `/api/apps/:appId/graph` need caching, loading states, retry behavior, and automatic refetch when the selected app changes. The hooks `useApps()` and `useGraph(appId)` keep API concerns outside presentational components.

## Why ReactFlow

ReactFlow provides production-ready graph behavior: draggable nodes, selection, delete key support, pan, zoom, controls, minimap, fit view, and custom typed nodes. The app keeps ReactFlow as the source of truth for graph interaction and updates node data through `useReactFlow()`.

## Mock API

MSW intercepts these development endpoints:

- `GET /api/apps`
- `GET /api/apps/:id/graph`

Handlers simulate 500ms latency and a 10% random error rate so loading and error states are easy to demonstrate.

## Known Limitations

- Graph edits are local to the current ReactFlow session and are not saved to a backend.
- The Add Node action creates a simple standalone service node without an edge creation workflow.
- Authentication, permissions, and multi-user collaboration are outside the assignment scope.

## Future Improvements

- Persist graph edits through a real API.
- Add edge creation and validation rules.
- Add undo/redo for graph mutations.
- Add Vitest and Playwright coverage.
- Add graph import/export.
- Add React Query Devtools for interview demos.
