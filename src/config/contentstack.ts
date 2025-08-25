// Contentstack Configuration
// This file handles the initialization and configuration of Contentstack SDK

import Contentstack, { Stack } from 'contentstack'

// Environment variables for Contentstack
// These should be set in your .env file
export interface ContentstackConfig {
  apiKey: string
  deliveryToken: string
  environment: string
  region?: 'US' | 'EU'
}

// Default configuration - should be overridden by environment variables
const defaultConfig: ContentstackConfig = {
  apiKey: import.meta.env.VITE_CONTENTSTACK_API_KEY || '',
  deliveryToken: import.meta.env.VITE_CONTENTSTACK_DELIVERY_TOKEN || '',
  environment: import.meta.env.VITE_CONTENTSTACK_ENVIRONMENT || 'development',
  region: (import.meta.env.VITE_CONTENTSTACK_REGION as 'US' | 'EU') || 'US'
}

// Validation function to ensure all required config is present
export function validateContentstackConfig(config: ContentstackConfig): void {
  const missingFields: string[] = []
  
  if (!config.apiKey) missingFields.push('apiKey')
  if (!config.deliveryToken) missingFields.push('deliveryToken')
  if (!config.environment) missingFields.push('environment')
  
  if (missingFields.length > 0) {
    throw new Error(
      `Missing required Contentstack configuration: ${missingFields.join(', ')}. ` +
      'Please check your environment variables.'
    )
  }
}

// Initialize Contentstack Stack
export function createContentstackStack(config: ContentstackConfig = defaultConfig) {
  validateContentstackConfig(config)
  
  const stackConfig = {
    api_key: config.apiKey,
    delivery_token: config.deliveryToken,
    environment: config.environment,
    region: config.region === 'EU' ? Contentstack.Region.EU : Contentstack.Region.US
  }
  
  return Contentstack.Stack(stackConfig)
}

// Singleton instance for use throughout the app
let stackInstance: Stack | null = null

export function getContentstackStack(): Stack {
  if (!stackInstance) {
    stackInstance = createContentstackStack()
  }
  return stackInstance
}

// For testing - allows injection of mock stack
export function setContentstackStack(mockStack: any) {
  stackInstance = mockStack
}

// Reset stack instance (useful for testing)
export function resetContentstackStack() {
  stackInstance = null
}

// Content type UIDs - should match your Contentstack content types
export const CONTENT_TYPES = {
  TRAINER: 'trainer',
  VIDEO: 'video', 
  ARTICLE: 'article',
  TESTIMONIAL: 'testimonial',
  TAG: 'tag',
  HOME_PAGE: 'home_page',
  HERO_SECTION: 'hero_section',
  BENEFIT: 'benefit',
  CTA: 'cta',
  TRAINER_RECOMMENDATIONS: 'trainer_recommendations'
} as const

// Common query configurations
export const QUERY_DEFAULTS = {
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
  DEFAULT_LOCALE: 'en-us'
} as const 