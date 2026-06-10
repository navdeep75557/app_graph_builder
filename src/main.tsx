/// <reference types="vite/client" />
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App'

/**
 * Main entry point
 * 
 * Initialize MSW for development (mocks API calls)
 * Render React app into root element
 */

// Initialize MSW in development
if (import.meta.env.DEV) {
  const { worker } = await import('@/mocks/worker')
  await worker.start({
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
    onUnhandledRequest: 'bypass',
  })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
