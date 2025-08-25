# Contentstack SDK Types and Usage Guide

This document provides guidance on using the Contentstack SDK with TypeScript in the Fitness ProConnect application.

## Overview

We've added custom TypeScript definitions for the Contentstack SDK to improve type safety and developer experience. The SDK follows a specific pattern for querying content.

## Basic SDK Pattern

### Query Structure
```typescript
const response = await this.stack.ContentType('content_type_uid').Query()
  .includeReference(['field1', 'field2'])
  .where('field', 'value')
  .orderByDescending('publish_date')
  .limit(10)
  .skip(0)
  .toJSON()
  .find()

// Response structure: [entries[], count, schema?]
const entries = response[0] || []
const count = response[1] || 0
```

### Helper Methods in ContentstackService

We've created helper methods to standardize SDK usage:

#### `createQuery(contentType: string)`
Creates a properly configured query for a content type.

```typescript
const query = this.createQuery('fitness_content')
  .includeReference(['author_trainer'])
  .where('publication_status', 'Published')
```

#### `executeQuery<T>(query, transform?)`
Executes a query and optionally transforms the results.

```typescript
const result = await this.executeQuery(
  query, 
  this.transformFitnessContent.bind(this)
)
// Returns: { entries: T[], count: number }
```

## Content Type Patterns

### Fitness Content
- **Content Type UID**: `fitness_content`
- **Transform Method**: `transformFitnessContent()`
- **Reference Fields**: `author_trainer`, `related_articles`

### Trainer
- **Content Type UID**: `trainer`
- **Transform Method**: `transformTrainer()`
- **Reference Fields**: Various (context-dependent)

## Method Naming Conventions

### Correct SDK Method Names
- ✅ `ContentType()` (capitalized)
- ✅ `Query()` (capitalized)
- ✅ `toJSON().find()` (for arrays)
- ✅ `fetch()` (for single entries)

### Common Mistakes
- ❌ `contentType()` (lowercase)
- ❌ `query()` (lowercase)
- ❌ `find()` without `toJSON()`

## Error Handling

Always wrap SDK calls in try-catch blocks:

```typescript
async getFitnessContent(): Promise<FitnessContent[]> {
  try {
    const query = this.createQuery('fitness_content')
    const result = await this.executeQuery(query, this.transformFitnessContent.bind(this))
    return result.entries
  } catch (error) {
    console.error('Error fetching fitness content:', error)
    throw new Error('Failed to fetch fitness content')
  }
}
```

## Transform Methods

Each content type should have a corresponding transform method that:
1. Maps SDK response fields to our TypeScript interfaces
2. Provides default values for optional fields
3. Ensures consistent data structure

Example:
```typescript
private transformFitnessContent(entry: any): FitnessContent {
  return {
    uid: entry.uid,
    title: entry.title,
    url: entry.url,
    // ... map all required fields
    content_categories: entry.content_categories || [],
    is_featured: entry.is_featured || false,
    // ... provide defaults for optional fields
  }
}
```

## Type Safety Best Practices

1. **Use Helper Methods**: Prefer `createQuery()` and `executeQuery()` over direct SDK calls
2. **Transform Results**: Always transform SDK responses using dedicated transform methods
3. **Handle Nulls**: SDK responses can be null/undefined, always provide fallbacks
4. **Document Field Mappings**: Comment any field name mappings between SDK and our interfaces

## Testing with Types

When mocking the Contentstack service for tests:

```typescript
const mockContentstackService = {
  getFitnessContent: vi.fn().mockResolvedValue({
    entries: [/* mock FitnessContent objects */],
    count: 1,
    skip: 0,
    limit: 10
  })
}
```

## Future Improvements

1. **Generate Types**: Consider generating TypeScript types from Contentstack schema
2. **SDK Version Updates**: Monitor Contentstack SDK updates for type improvements
3. **Custom SDK Wrapper**: Create a typed wrapper around the Contentstack SDK
4. **Validation**: Add runtime validation for SDK responses

## Troubleshooting

### Common TypeScript Errors

1. **"Property X does not exist"**: Check if the method name is correctly capitalized
2. **"Type 'any' is not assignable"**: Ensure transform methods are applied to SDK responses
3. **"Cannot find name Y"**: Import types from `../types/contentstack-sdk`

### Runtime Errors

1. **"contentType is not a function"**: Use `ContentType()` (capitalized)
2. **"query is not a function"**: Use `Query()` (capitalized)
3. **"Cannot read properties of undefined"**: Check response array structure `[entries, count]` 