# Getting Started with Fitness ProConnect - TDD Development

## 🚀 Quick Start

This project follows **Test-Driven Development (TDD)** principles and integrates with **Contentstack** as the headless CMS.

### Prerequisites

- Node.js 18+ installed
- Contentstack account and stack set up
- Basic understanding of React, TypeScript, and TDD

### Initial Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   VITE_CONTENTSTACK_API_KEY=your_stack_api_key
   VITE_CONTENTSTACK_DELIVERY_TOKEN=your_delivery_token
   VITE_CONTENTSTACK_ENVIRONMENT=development
   VITE_CONTENTSTACK_REGION=US
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Run Tests**
   ```bash
   npm test
   ```

## 🧪 TDD Workflow

### Red → Green → Refactor Cycle

1. **RED**: Write failing tests first
2. **GREEN**: Write minimal code to pass tests
3. **REFACTOR**: Improve code while keeping tests green

### Current Development Priority

**✅ Phase 1: Home Page Component**
- Hero section with call-to-action
- Featured content preview
- Platform benefits
- Navigation integration

**📋 Phase 2: Find Trainers Page**
- Search functionality
- Filter system
- Trainer grid display
- Contentstack integration

### Starting TDD Development

1. **Open test file**: `src/pages/__tests__/HomePage.test.tsx`
2. **Uncomment first test** (remove `.skip`)
3. **Run test to see it fail** (`npm test`)
4. **Create HomePage component** to make test pass
5. **Refactor and improve**
6. **Move to next test**

Example:
```typescript
// In HomePage.test.tsx - Remove .skip from this test:
it('renders main heading "Fitness ProConnect"', () => {
  render(<HomePage />)
  expect(screen.getByRole('heading', { name: /fitness proconnect/i, level: 1 })).toBeInTheDocument()
})
```

## 🌐 Contentstack Integration

### Content Types Available

- **Trainer**: Profile information, specialties, pricing
- **Video**: Fitness content, difficulty levels, categories  
- **Article**: Written content, featured images, tags
- **Testimonial**: User reviews and ratings
- **Tag**: Categories for filtering content

### Service Layer

All Contentstack interactions go through the service layer:
```typescript
import { contentstackService } from '../services/contentstack.service'

// Get featured trainers
const trainers = await contentstackService.getFeaturedTrainers()

// Get home page content
const homeContent = await contentstackService.getHomePageContent()
```

### Testing Strategy

- **Mock API responses** for predictable testing
- **Test loading states** and error handling
- **Verify content rendering** and user interactions
- **Test filtering and search** functionality

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/              # Page-level components
│   └── __tests__/      # Page component tests
├── services/           # API integration layer
│   └── __tests__/      # Service tests
├── types/              # TypeScript type definitions
├── config/             # Configuration files
├── test/               # Test utilities and setup
└── App.tsx             # Main application component
```

## 🎯 Testing Guidelines

### What to Test

- **User interactions**: Button clicks, form inputs, navigation
- **Content rendering**: Text display, image loading, lists
- **Error states**: Network failures, empty content, loading states
- **Responsive behavior**: Mobile/desktop layouts
- **Contentstack integration**: API calls, content transformation

### What NOT to Test

- Implementation details (internal state)
- Third-party library internals
- CSS styles (unless critical for functionality)

### Test Organization

```typescript
describe('ComponentName', () => {
  describe('feature group', () => {
    it('should do specific thing when condition', () => {
      // Arrange - Set up test data
      // Act - Perform user action
      // Assert - Verify expected outcome
    })
  })
})
```

## 🛠️ Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm test             # Run tests in watch mode
npm test -- --run    # Run tests once
npm run type-check   # TypeScript type checking
npm run lint         # ESLint checking
```

## 📚 Resources

- [TDD Plan](./TDD_PLAN.md) - Comprehensive development roadmap
- [Contentstack Docs](https://www.contentstack.com/docs/) - CMS documentation
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) - Testing utilities
- [Vitest](https://vitest.dev/) - Testing framework

## 🤝 Development Process

1. **Check TODO list** in TDD_PLAN.md for current priorities
2. **Write tests first** based on user requirements
3. **Implement minimal functionality** to pass tests
4. **Refactor for quality** while keeping tests green
5. **Update TODO status** as features are completed
6. **Commit frequently** with descriptive messages

## 🚀 Ready to Start!

Your next step: **Uncomment the first test in `HomePage.test.tsx` and watch it fail!**

This is the beginning of your TDD journey for Fitness ProConnect. 🏋️‍♀️ 