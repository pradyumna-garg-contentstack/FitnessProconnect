import '@testing-library/jest-dom'
import { beforeEach } from 'vitest'

// Global test setup
beforeEach(() => {
  // Reset any mocks or state before each test
})

// Mock window.matchMedia for responsive tests
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
}) 