import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Utility to merge Tailwind CSS class names safely
 * Prevents conflicting Tailwind classes from being applied
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

/**
 * Maps status enum to display color classes
 */
export function getStatusColor(status: 'healthy' | 'degraded' | 'down'): string {
  const colors: Record<string, string> = {
    healthy: 'bg-green-100 text-green-800 border-green-300',
    degraded: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    down: 'bg-red-100 text-red-800 border-red-300',
  }
  return colors[status] || colors.degraded
}

/**
 * Maps status to display label
 */
export function getStatusLabel(status: 'healthy' | 'degraded' | 'down'): string {
  const labels: Record<string, string> = {
    healthy: 'Healthy',
    degraded: 'Degraded',
    down: 'Down',
  }
  return labels[status]
}
