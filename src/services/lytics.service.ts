// Lytics Service for Enhanced Event Tracking
// This service handles user behavior tracking for content recommendations

export interface LyticsUser {
  userId?: string
  email?: string
  fitnessLevel?: 'beginner' | 'intermediate' | 'advanced'
  interests?: string[]
  preferredWorkoutTypes?: string[]
  goals?: string[]
}

export interface LyticsEvent {
  name: string
  properties?: Record<string, any>
}

export class LyticsService {
  private isEnabled: boolean = false

  constructor() {
    this.checkConsentStatus()
  }

  private checkConsentStatus() {
    const consent = localStorage.getItem('lytics_consent')
    this.isEnabled = consent === 'true'
  }

  /**
   * Check if Lytics is available and user has consented
   */
  isAvailable(): boolean {
    return (
      typeof window !== 'undefined' && 
      !!(window as any).jstag && 
      this.isEnabled
    )
  }

  /**
   * Identify user with comprehensive fitness profile for audience building
   */
  async identifyUser(user: LyticsUser): Promise<void> {
    if (!this.isAvailable()) {
      console.log('🔒 Lytics tracking disabled or unavailable')
      return
    }

    try {
      const jstag = (window as any).jstag
      
      // Comprehensive fitness profile for Lytics audience targeting
      const lyticsAttributes: Record<string, any> = {
        // Core identity
        _uid: user.userId,
        email: user.email,
        
        // Fitness profile for audience segmentation
        fitness_level: user.fitnessLevel,
        fitness_interests: user.interests?.join(','),
        preferred_workouts: user.preferredWorkoutTypes?.join(','),
        fitness_goals: user.goals?.join(','),
        
        // Primary categorization for audiences
        primary_interest: user.interests?.[0] || 'general_fitness',
        primary_goal: user.goals?.[0] || 'general_health',
        experience_level: user.fitnessLevel || 'beginner',
        
        // Workout preferences for targeting
        workout_style: this.getWorkoutStyle(user.preferredWorkoutTypes),
        fitness_focus: this.getFitnessFocus(user.goals),
        intensity_preference: this.getIntensityPreference(user.fitnessLevel),
        
        // Platform and engagement data
        platform: 'fitness_proconnect',
        user_type: 'fitness_enthusiast',
        signup_date: new Date().toISOString(),
        profile_completion: this.getProfileCompletion(user),
        
        // Journey stage
        journey_stage: 'onboarding',
        onboarding_completed: true,
        
        // Behavioral indicators
        likely_to_book: this.predictBookingLikelihood(user),
        content_preference: this.getContentPreference(user.interests),
        trainer_preference: this.getTrainerPreference(user.preferredWorkoutTypes)
      }

      // Remove undefined values
      Object.keys(lyticsAttributes).forEach(key => {
        if (lyticsAttributes[key] === undefined) {
          delete lyticsAttributes[key]
        }
      })

      jstag.identify(lyticsAttributes)
      
      // Send a user registration event for audience building
      jstag.send('user_registration', {
        fitness_level: user.fitnessLevel,
        primary_interest: user.interests?.[0],
        registration_source: 'web_app',
        profile_type: 'fitness_enthusiast'
      })

      console.log('👤 User identified in Lytics with rich profile:', lyticsAttributes)
    } catch (error) {
      console.error('Failed to identify user in Lytics:', error)
    }
  }

  // Helper methods for user profiling
  private getWorkoutStyle(workoutTypes?: string[]): string {
    if (!workoutTypes || workoutTypes.length === 0) return 'varied'
    const types = workoutTypes.map(t => t.toLowerCase())
    if (types.includes('yoga') || types.includes('pilates')) return 'mind_body'
    if (types.includes('hiit') || types.includes('cardio')) return 'high_intensity'
    if (types.includes('weight training') || types.includes('strength')) return 'strength_focused'
    return 'balanced'
  }

  private getFitnessFocus(goals?: string[]): string {
    if (!goals || goals.length === 0) return 'general_wellness'
    const goalString = goals.join(' ').toLowerCase()
    if (goalString.includes('weight loss')) return 'weight_management'
    if (goalString.includes('muscle') || goalString.includes('strength')) return 'muscle_building'
    if (goalString.includes('endurance') || goalString.includes('cardio')) return 'endurance_building'
    if (goalString.includes('flexibility') || goalString.includes('mobility')) return 'flexibility_mobility'
    return 'general_fitness'
  }

  private getIntensityPreference(fitnessLevel?: string): string {
    switch (fitnessLevel) {
      case 'beginner': return 'low_moderate'
      case 'intermediate': return 'moderate_high'
      case 'advanced': return 'high_very_high'
      default: return 'moderate'
    }
  }

  private getProfileCompletion(user: LyticsUser): number {
    let completion = 0
    if (user.userId) completion += 20
    if (user.email) completion += 20
    if (user.fitnessLevel) completion += 20
    if (user.interests && user.interests.length > 0) completion += 20
    if (user.goals && user.goals.length > 0) completion += 20
    return completion
  }

  private predictBookingLikelihood(user: LyticsUser): 'high' | 'medium' | 'low' {
    let score = 0
    if (user.fitnessLevel === 'intermediate' || user.fitnessLevel === 'advanced') score += 2
    if (user.goals && user.goals.length > 1) score += 2
    if (user.preferredWorkoutTypes && user.preferredWorkoutTypes.length > 0) score += 1
    
    if (score >= 4) return 'high'
    if (score >= 2) return 'medium'
    return 'low'
  }

  private getContentPreference(interests?: string[]): string {
    if (!interests || interests.length === 0) return 'general'
    const interest = interests[0].toLowerCase()
    if (interest.includes('nutrition')) return 'educational'
    if (interest.includes('workout') || interest.includes('exercise')) return 'instructional'
    if (interest.includes('motivation') || interest.includes('wellness')) return 'inspirational'
    return 'mixed'
  }

  private getTrainerPreference(workoutTypes?: string[]): string {
    if (!workoutTypes || workoutTypes.length === 0) return 'generalist'
    if (workoutTypes.length === 1) return 'specialist'
    return 'multi_specialty'
  }

  /**
   * Track content view events with rich metadata for audience building
   */
  async trackContentView(contentId: string, contentType: 'article' | 'video', metadata?: {
    title?: string
    category?: string
    difficulty?: string
    author?: string
    readTime?: number
    tags?: string[]
  }): Promise<void> {
    if (!this.isAvailable()) return

    try {
      const jstag = (window as any).jstag
      
      // Rich event for Lytics audience building
      jstag.send('content_view', {
        // Core identifiers
        content_id: contentId,
        content_type: contentType,
        content_title: metadata?.title,
        
        // Category and classification data for audiences
        content_category: metadata?.category,
        content_difficulty: metadata?.difficulty,
        content_author: metadata?.author,
        content_tags: metadata?.tags?.join(','),
        
        // Engagement indicators
        estimated_read_time: metadata?.readTime,
        view_source: 'web_app',
        
        // Behavioral data for segmentation
        user_intent: this.getUserIntent(metadata?.category, metadata?.difficulty),
        content_complexity: this.getContentComplexity(metadata?.difficulty, metadata?.readTime),
        
        // Timing data
        timestamp: new Date().toISOString(),
        session_id: this.getSessionId(),
        page_url: window.location.href,
        
        // User journey data
        action: 'view_content',
        step_in_journey: this.getJourneyStep()
      })

      // Also track as a page view for Lytics analytics
      jstag.pageView({
        page_type: 'content',
        content_category: metadata?.category,
        content_difficulty: metadata?.difficulty
      })

      console.log('📖 Content view tracked in Lytics:', contentId)
    } catch (error) {
      console.error('Failed to track content view:', error)
    }
  }

  /**
   * Track content engagement (time spent, scroll depth, etc.)
   */
  async trackContentEngagement(contentId: string, engagement: {
    timeSpent?: number // seconds
    scrollDepth?: number // percentage (0-100)
    completed?: boolean
    rating?: number // 1-5 stars
  }): Promise<void> {
    if (!this.isAvailable()) return

    try {
      const jstag = (window as any).jstag
      
      jstag.send('content_engagement', {
        content_id: contentId,
        time_spent: engagement.timeSpent,
        scroll_depth: engagement.scrollDepth,
        completed: engagement.completed,
        rating: engagement.rating,
        timestamp: new Date().toISOString()
      })

      console.log('📊 Content engagement tracked:', contentId, engagement)
    } catch (error) {
      console.error('Failed to track content engagement:', error)
    }
  }

  /**
   * Track trainer profile views and interactions with rich audience data
   */
  async trackTrainerInteraction(trainerId: string, action: 'view' | 'contact' | 'book_session', metadata?: {
    trainerName?: string
    specialties?: string[]
    rating?: number
    price?: number
  }): Promise<void> {
    if (!this.isAvailable()) return

    try {
      const jstag = (window as any).jstag
      
      jstag.send('trainer_interaction', {
        // Core trainer data
        trainer_id: trainerId,
        trainer_name: metadata?.trainerName,
        trainer_specialties: metadata?.specialties?.join(','),
        trainer_rating: metadata?.rating,
        trainer_price: metadata?.price,
        
        // Action and intent data for audience building
        action: action,
        interaction_type: this.getInteractionType(action),
        user_intent: this.getTrainerIntent(action),
        
        // Price and value segmentation
        price_range: this.getPriceRange(metadata?.price),
        quality_tier: this.getQualityTier(metadata?.rating),
        
        // Specialty-based audience data
        primary_specialty: metadata?.specialties?.[0],
        specialty_category: this.getSpecialtyCategory(metadata?.specialties?.[0]),
        
        // User journey and behavior
        step_in_journey: action === 'view' ? 'research' : action === 'contact' ? 'consideration' : 'conversion',
        session_id: this.getSessionId(),
        page_url: window.location.href,
        timestamp: new Date().toISOString(),
        
        // Conversion tracking
        is_conversion_event: action === 'book_session',
        conversion_value: action === 'book_session' ? metadata?.price : 0
      })

      // Track specialized events for better audience segmentation
      if (action === 'view') {
        jstag.send('trainer_discovery', {
          trainer_specialty: metadata?.specialties?.[0],
          specialty_category: this.getSpecialtyCategory(metadata?.specialties?.[0]),
          discovery_intent: 'browse_trainers'
        })
      } else if (action === 'book_session') {
        jstag.send('booking_conversion', {
          trainer_specialty: metadata?.specialties?.[0],
          booking_value: metadata?.price,
          conversion_type: 'session_booking'
        })
      }

      console.log('🏋️ Trainer interaction tracked in Lytics:', trainerId, action)
    } catch (error) {
      console.error('Failed to track trainer interaction:', error)
    }
  }

  /**
   * Track search behavior
   */
  async trackSearch(query: string, category?: string, results?: {
    count: number
    contentTypes?: string[]
  }): Promise<void> {
    if (!this.isAvailable()) return

    try {
      const jstag = (window as any).jstag
      
      jstag.send('search_performed', {
        search_query: query,
        search_category: category,
        results_count: results?.count,
        result_types: results?.contentTypes?.join(','),
        timestamp: new Date().toISOString()
      })

      console.log('🔍 Search tracked:', query)
    } catch (error) {
      console.error('Failed to track search:', error)
    }
  }

  /**
   * Track fitness preference changes
   */
  async trackPreferenceUpdate(preferences: {
    fitnessLevel?: string
    interests?: string[]
    goals?: string[]
  }): Promise<void> {
    if (!this.isAvailable()) return

    try {
      const jstag = (window as any).jstag
      
      jstag.send('preference_update', {
        new_fitness_level: preferences.fitnessLevel,
        new_interests: preferences.interests?.join(','),
        new_goals: preferences.goals?.join(','),
        timestamp: new Date().toISOString()
      })

      console.log('⚙️ Preferences updated:', preferences)
    } catch (error) {
      console.error('Failed to track preference update:', error)
    }
  }

  /**
   * Track session booking events
   */
  async trackSessionBooking(trainerId: string, sessionType: string, outcome: 'initiated' | 'completed' | 'cancelled'): Promise<void> {
    if (!this.isAvailable()) return

    try {
      const jstag = (window as any).jstag
      
      jstag.send('session_booking', {
        trainer_id: trainerId,
        session_type: sessionType,
        booking_outcome: outcome,
        timestamp: new Date().toISOString()
      })

      console.log('📅 Session booking tracked:', trainerId, outcome)
    } catch (error) {
      console.error('Failed to track session booking:', error)
    }
  }

  /**
   * Track content recommendations shown and clicked
   */
  async trackRecommendation(contentId: string, action: 'shown' | 'clicked', context?: {
    recommendationType?: 'personalized' | 'popular' | 'related'
    position?: number
    source?: string
  }): Promise<void> {
    if (!this.isAvailable()) return

    try {
      const jstag = (window as any).jstag
      
      jstag.send('recommendation_interaction', {
        content_id: contentId,
        action: action,
        recommendation_type: context?.recommendationType,
        position: context?.position,
        source: context?.source,
        timestamp: new Date().toISOString()
      })

      console.log('🎯 Recommendation tracked:', contentId, action)
    } catch (error) {
      console.error('Failed to track recommendation:', error)
    }
  }

  /**
   * Send custom event
   */
  async trackCustomEvent(eventName: string, properties?: Record<string, any>): Promise<void> {
    if (!this.isAvailable()) return

    try {
      const jstag = (window as any).jstag
      
      jstag.send(eventName, {
        ...properties,
        timestamp: new Date().toISOString()
      })

      console.log('📡 Custom event tracked:', eventName)
    } catch (error) {
      console.error('Failed to track custom event:', error)
    }
  }

  /**
   * Get user segment information (if available)
   */
  getUserSegments(): string[] {
    if (!this.isAvailable()) return []

    try {
      const jstag = (window as any).jstag
      
      // This would return segments from Lytics if available
      // The actual implementation depends on your Lytics setup
      return jstag.getSegments?.() || []
    } catch (error) {
      console.error('Failed to get user segments:', error)
      return []
    }
  }

  /**
   * Force data sync to Lytics
   */
  async syncData(): Promise<void> {
    if (!this.isAvailable()) return

    try {
      const jstag = (window as any).jstag
      jstag.send('sync_request', {
        timestamp: new Date().toISOString()
      })
      console.log('🔄 Data sync requested')
    } catch (error) {
      console.error('Failed to sync data:', error)
    }
  }

  /**
   * Generate test data to accelerate field creation in Lytics
   * This helps Lytics understand the event schema faster
   */
  generateTestData(): void {
    if (!this.isAvailable()) return
    
    console.log('🧪 Generating test data for Lytics field creation...')
    
    // Simulate various user interactions to create field mappings
    const testEvents = [
      () => this.trackContentView('test_article_yoga', 'article', {
        title: 'Beginner Yoga Guide',
        category: 'Yoga & Flexibility', 
        difficulty: 'Beginner',
        author: 'Sarah Coach',
        readTime: 5
      }),
      () => this.trackContentView('test_article_strength', 'article', {
        title: 'Strength Training Basics',
        category: 'Strength Training',
        difficulty: 'Intermediate',
        author: 'Mike Trainer',
        readTime: 8
      }),
      () => this.trackTrainerInteraction('test_trainer_yoga', 'view', {
        trainerName: 'Sarah Smith',
        specialties: ['Yoga', 'Pilates'],
        rating: 4.8,
        price: 75
      }),
      () => this.trackTrainerInteraction('test_trainer_strength', 'book_session', {
        trainerName: 'Mike Johnson', 
        specialties: ['Strength Training', 'CrossFit'],
        rating: 4.9,
        price: 85
      }),
      () => this.trackSessionBooking('test_trainer_yoga', 'yoga_session', 'initiated'),
      () => this.trackSessionBooking('test_trainer_strength', 'strength_session', 'completed'),
      () => this.trackSearch('yoga poses for beginners', 'Yoga & Flexibility'),
      () => this.trackSearch('home workout equipment', 'Strength Training'),
      () => this.trackRecommendation('test_article_yoga', 'clicked', {
        recommendationType: 'related',
        position: 1
      })
    ]
    
    // Stagger the events to simulate real user behavior
    testEvents.forEach((eventFn, index) => {
      setTimeout(eventFn, (index + 1) * 1500)
    })
    
    console.log(`🎯 Generated ${testEvents.length} test events to accelerate Lytics field mapping`)
  }

  // Helper methods for audience segmentation

  private getUserIntent(category?: string, difficulty?: string): string {
    if (difficulty === 'Beginner') return 'learning'
    if (difficulty === 'Advanced') return 'expertise'
    if (category?.toLowerCase().includes('weight loss')) return 'weight_loss'
    if (category?.toLowerCase().includes('muscle')) return 'muscle_building'
    if (category?.toLowerCase().includes('yoga')) return 'flexibility'
    return 'general_fitness'
  }

  private getContentComplexity(difficulty?: string, readTime?: number): string {
    if (difficulty === 'Beginner' || (readTime && readTime < 3)) return 'simple'
    if (difficulty === 'Advanced' || (readTime && readTime > 10)) return 'complex'
    return 'moderate'
  }

  private getInteractionType(action: string): string {
    switch (action) {
      case 'view': return 'engagement'
      case 'contact': return 'lead_generation'
      case 'book_session': return 'conversion'
      default: return 'engagement'
    }
  }

  private getTrainerIntent(action: string): string {
    switch (action) {
      case 'view': return 'research_trainers'
      case 'contact': return 'connect_with_trainer'
      case 'book_session': return 'book_fitness_session'
      default: return 'explore_fitness'
    }
  }

  private getPriceRange(price?: number): string {
    if (!price) return 'unknown'
    if (price < 50) return 'budget'
    if (price < 100) return 'mid_range'
    return 'premium'
  }

  private getQualityTier(rating?: number): string {
    if (!rating) return 'unknown'
    if (rating >= 4.8) return 'premium'
    if (rating >= 4.5) return 'high_quality'
    if (rating >= 4.0) return 'good_quality'
    return 'standard'
  }

  private getSpecialtyCategory(specialty?: string): string {
    if (!specialty) return 'general'
    const s = specialty.toLowerCase()
    if (s.includes('yoga') || s.includes('pilates') || s.includes('flexibility')) return 'mind_body'
    if (s.includes('weight') || s.includes('strength') || s.includes('muscle')) return 'strength_training'
    if (s.includes('cardio') || s.includes('hiit') || s.includes('endurance')) return 'cardio_fitness'
    if (s.includes('nutrition') || s.includes('wellness')) return 'holistic_health'
    return 'general_fitness'
  }

  private getJourneyStep(): string {
    const path = window.location.pathname
    if (path === '/') return 'awareness'
    if (path.includes('/fitness-content')) return 'education'
    if (path.includes('/find-trainer')) return 'consideration'
    if (path.includes('/trainer/')) return 'evaluation'
    return 'exploration'
  }

  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('lytics_session_id')
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
      sessionStorage.setItem('lytics_session_id', sessionId)
    }
    return sessionId
  }
}

// Export singleton instance
export const lyticsService = new LyticsService()

// Make service available globally for testing
if (typeof window !== 'undefined') {
  (window as any).lyticsService = lyticsService
}