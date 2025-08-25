// TypeScript definitions for Contentstack SDK
// This provides proper typing for the Contentstack SDK methods and responses

export interface ContentstackStack {
  ContentType(uid: string): ContentType
}

export interface ContentType {
  Query(): Query
  Entry(uid?: string): Entry
}

export interface Query {
  where(key: string, value: any): Query
  or(...queries: Query[]): Query
  and(...queries: Query[]): Query
  includeReference(fields: string | string[]): Query
  includeSchema(): Query
  includeContentType(): Query
  includeFallback(): Query
  includeEmbeddedItems(): Query
  orderBy(field: string): Query
  orderByAscending(field: string): Query
  orderByDescending(field: string): Query
  limit(limit: number): Query
  skip(skip: number): Query
  search(query: string): Query
  regex(field: string, expression: string, options?: string): Query
  tags(tags: string[]): Query
  language(language: string): Query
  environment(environment: string): Query
  toJSON(): Query
  find(): Promise<[any[], number, any?]>
  findOne(): Promise<any>
  count(): Promise<number>
}

export interface Entry {
  includeReference(fields: string | string[]): Entry
  includeSchema(): Entry
  includeContentType(): Entry
  includeFallback(): Entry
  includeEmbeddedItems(): Entry
  language(language: string): Entry
  environment(environment: string): Entry
  addParam(key: string, value: any): Entry
  fetch(): Promise<any>
  toJSON(): Entry
}

// Response interfaces that match Contentstack SDK patterns
export interface ContentstackSDKResponse<T = any> {
  entries?: T[]
  entry?: T
  count?: number
  content_type?: any
  schema?: any[]
}

// Asset interface for Contentstack assets
export interface ContentstackAsset {
  uid: string
  url: string
  title?: string
  filename?: string
  content_type?: string
  file_size?: number
  dimension?: {
    width: number
    height: number
  }
  description?: string
  created_at: string
  updated_at: string
}

// Reference field interface
export interface ContentstackReference {
  uid: string
  _content_type_uid: string
  [key: string]: any
}

// Common field types used in Contentstack entries
export interface ContentstackEntry {
  uid: string
  title?: string
  url?: string
  created_at: string
  updated_at: string
  created_by: string
  updated_by: string
  publish_details: {
    environment: string
    locale: string
    time: string
    user: string
  }
  ACL?: any
  _version?: number
  tags?: string[]
  locale?: string
}

// Error types for better error handling
export interface ContentstackSDKError {
  message: string
  error_code?: string | number
  error_message?: string
  errors?: Record<string, any>
  status?: number
}

// Cache policy enum
export enum CachePolicy {
  IGNORE_CACHE = 'ignore_cache',
  ONLY_NETWORK = 'only_network',
  CACHE_ELSE_NETWORK = 'cache_else_network',
  NETWORK_ELSE_CACHE = 'network_else_cache',
  CACHE_FIRST = 'cache_first'
}

// Region enum
export enum Region {
  US = 'us',
  EU = 'eu',
  AZURE_NA = 'azure-na',
  AZURE_EU = 'azure-eu'
}

// SDK configuration interface
export interface ContentstackConfig {
  api_key: string
  delivery_token: string
  environment: string
  region?: Region | string
  host?: string
  protocol?: 'http' | 'https'
  port?: number
  version?: string
  timeout?: number
  retryLimit?: number
  logHandler?: (level: string, data: any) => void
  plugins?: any[]
}

// Main Contentstack class interface
export interface ContentstackStatic {
  Stack(config: ContentstackConfig): ContentstackStack
  Utils: any
  CachePolicy: typeof CachePolicy
  Region: typeof Region
}

// Default export type for the contentstack package
declare const Contentstack: ContentstackStatic
export default Contentstack 