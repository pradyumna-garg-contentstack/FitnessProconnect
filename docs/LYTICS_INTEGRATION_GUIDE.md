# Lytics Integration for Fitness Content Recommendations

## Overview

This guide explains how the Lytics integration enhances your fitness content recommendations by tracking user behavior and syncing with Contentstack Personalize.

## What Has Been Implemented

### 1. GDPR-Compliant Consent Management ✅

- **Consent Modal**: Automatically appears for new users after 2 seconds
- **User Control**: Users can accept or decline tracking
- **Persistent Storage**: Consent decision stored in `localStorage`
- **Lytics Integration**: Calls `jstag.optIn()` or `jstag.optOut()` based on user choice

**Files:**
- `src/components/ConsentModal.tsx`
- `src/App.tsx` (modal integration)
- `index.html` (updated Lytics tag)

### 2. Enhanced Event Tracking Service ✅

**Service:** `src/services/lytics.service.ts`

**Key Features:**
- Content view tracking with metadata (title, category, difficulty, author)
- Content engagement tracking (time spent, scroll depth, completion)
- Trainer interaction tracking (views, bookings, contact)
- Search behavior tracking
- Preference update tracking
- Custom event tracking

### 3. Content Interaction Tracking ✅

**Implemented in:**
- `FitnessArticlePage.tsx`: Tracks content views, engagement, scroll depth
- `FitnessContentPage.tsx`: Tracks searches, category filters, featured content clicks
- `TrainerProfilePage.tsx`: Tracks trainer profile views and specialty interests
- `BookSession.tsx`: Tracks session booking flow

### 4. Lytics + Personalize Integration ✅

**Hook:** `src/hooks/useLyticsPersonalize.tsx`

**Features:**
- Syncs user fitness profiles between Lytics and Personalize
- Updates user attributes in real-time based on content interactions
- Provides personalized content recommendations
- Manages user segmentation and targeting

## How It Works

### User Journey

1. **First Visit**
   - Consent modal appears after 2 seconds
   - User accepts/declines tracking
   - Lytics tracking enabled/disabled accordingly

2. **Content Interaction**
   - User views fitness articles → Track content views and engagement
   - User searches content → Track search queries and results
   - User filters by category/difficulty → Track preference patterns

3. **Trainer Discovery**
   - User views trainer profiles → Track trainer interactions
   - User books sessions → Track booking conversions
   - System learns trainer preferences

4. **Personalization**
   - Lytics builds user segments based on behavior
   - Contentstack Personalize uses segments for content variants
   - Users see personalized recommendations

### Data Flow

```
User Interaction → Lytics Service → {
  ├── Lytics (long-term segmentation)
  └── Contentstack Personalize (real-time variants)
} → Personalized Content
```

## Event Types Tracked

### Content Events
- `content_view`: When user views an article
- `content_engagement`: Time spent, scroll depth, completion
- `search_performed`: Search queries and results
- `category_filter_used`: Category selection
- `difficulty_filter_used`: Difficulty level selection

### Trainer Events
- `trainer_interaction`: Profile views, bookings, contact
- `session_booking`: Booking initiation, completion, cancellation

### Recommendation Events
- `recommendation_interaction`: When recommendations are shown/clicked

### Preference Events
- `preference_update`: When user updates fitness preferences

## User Attributes Tracked

### Lytics Attributes
```javascript
{
  _uid: 'user_id',
  email: 'user@email.com',
  fitness_level: 'beginner|intermediate|advanced',
  fitness_interests: 'yoga,strength,cardio',
  preferred_workouts: 'hiit,pilates,weight_training',
  fitness_goals: 'weight_loss,muscle_gain',
  platform: 'fitness_proconnect',
  user_type: 'fitness_enthusiast'
}
```

### Personalize Attributes
```javascript
{
  fitness_level: 'intermediate',
  primary_interest: 'yoga',
  workout_types: 'yoga,pilates,flexibility',
  last_content_category: 'Yoga & Flexibility',
  engagement_level: 'high',
  segment_type: 'specialized_intermediate'
}
```

## Recommendation Logic

### 1. Content Recommendations
- **Based on:** Content categories viewed, time spent, engagement level
- **Personalize Variants:** Show content matching user's interests and difficulty level
- **Lytics Segments:** Target users with similar behavior patterns

### 2. Trainer Recommendations
- **Based on:** Trainer specialties viewed, booking history, session preferences
- **Personalize Variants:** Show trainers matching user's workout preferences
- **Lytics Segments:** Target users with similar trainer interaction patterns

## Configuration

### Environment Variables Required

```env
# Contentstack
VITE_CONTENTSTACK_API_KEY=your_api_key
VITE_CONTENTSTACK_DELIVERY_TOKEN=your_delivery_token
VITE_CONTENTSTACK_ENVIRONMENT=your_environment

# Contentstack Personalize
VITE_PERSONALIZE_PROJECT_UID=your_project_uid

# Contentstack Automation (for bookings)
VITE_CS_AH_HTTP_KEY=your_automation_key
```

### Lytics Configuration

Update `index.html` with your Lytics account ID:
```javascript
jstag.init({
  src: 'https://c.lytics.io/api/tag/YOUR_ACCOUNT_ID/latest.min.js'
});
```

## Usage Examples

### Initialize User Profile
```typescript
import { useLyticsPersonalize } from '../hooks/useLyticsPersonalize'

const { initializeUserProfile } = useLyticsPersonalize()

// When user completes onboarding
await initializeUserProfile({
  userId: 'user123',
  email: 'user@example.com',
  fitnessLevel: 'intermediate',
  interests: ['yoga', 'strength'],
  goals: ['flexibility', 'muscle_gain'],
  preferredWorkoutTypes: ['yoga', 'weight_training']
})
```

### Track Content Interaction
```typescript
import { lyticsService } from '../services/lytics.service'

// Track article view
await lyticsService.trackContentView('article_123', 'article', {
  title: 'Yoga for Beginners',
  category: 'Yoga & Flexibility',
  difficulty: 'Beginner',
  author: 'Sarah Mitchell',
  readTime: 5
})

// Track engagement
await lyticsService.trackContentEngagement('article_123', {
  timeSpent: 180, // 3 minutes
  scrollDepth: 85, // 85% scrolled
  completed: true
})
```

### Update Preferences
```typescript
const { updateFitnessPreferences } = useLyticsPersonalize()

// When user updates profile
await updateFitnessPreferences({
  fitnessLevel: 'advanced',
  interests: ['strength', 'hiit'],
  primaryGoal: 'muscle_gain'
})
```

## Analytics & Insights

### Key Metrics Tracked
1. **Content Engagement**: Time spent, completion rates, popular categories
2. **Search Behavior**: Search terms, result interactions, filter usage
3. **Trainer Preferences**: Most viewed specialties, booking patterns
4. **User Segmentation**: Beginner vs advanced, yoga enthusiasts vs strength trainers

### Lytics Dashboard Access
- View user segments and behavior patterns
- Track conversion funnels (content view → trainer booking)
- Monitor recommendation effectiveness

## Next Steps

### 1. Set Up Lytics Audiences
Create audiences in Lytics based on:
- Fitness level (beginner, intermediate, advanced)
- Primary interests (yoga, strength, cardio, etc.)
- Engagement level (high, medium, low)
- Booking behavior (active bookers, browsers, etc.)

### 2. Configure Contentstack Experiences
Create personalization experiences in Contentstack:
- **Beginner-focused content** for new users
- **Advanced techniques** for experienced users
- **Specialty-specific trainers** based on interests

### 3. A/B Testing
- Test different recommendation algorithms
- Compare personalized vs non-personalized experiences
- Optimize conversion rates

### 4. Enhanced Tracking
- Add video engagement tracking
- Track workout completion rates
- Monitor user progression over time

## Troubleshooting

### Common Issues

1. **Consent Modal Not Appearing**
   - Check localStorage for existing consent
   - Verify modal timing (2-second delay)

2. **Events Not Tracking**
   - Verify user has given consent
   - Check browser console for errors
   - Ensure Lytics tag is loaded

3. **Personalization Not Working**
   - Check Personalize project configuration
   - Verify user attributes are being set
   - Ensure experiences are published

### Debug Mode
Enable debug logging:
```javascript
// In browser console
localStorage.setItem('lytics_debug', 'true')
```

## Security & Privacy

- All tracking respects user consent choices
- User data is processed according to GDPR guidelines
- Sensitive information (emails, personal details) is handled securely
- Users can opt out at any time through account settings