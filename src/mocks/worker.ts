import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

/**
 * Set up MSW for browser environment
 * This worker will intercept all fetch calls matching our handlers
 */
export const worker = setupWorker(...handlers)
