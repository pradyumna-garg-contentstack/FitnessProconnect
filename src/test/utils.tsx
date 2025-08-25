import { render, RenderOptions } from '@testing-library/react'
import { ReactElement } from 'react'

// Custom render function that includes providers if needed
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => {
  // Add any providers here (Router, Theme, Context, etc.)
  return render(ui, options)
}

// Re-export everything from testing library
export * from '@testing-library/react'

// Override render method
export { customRender as render } 