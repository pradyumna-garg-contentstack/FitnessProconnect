// Hook to sync Lytics and Contentstack Personalize for better recommendations
import { useEffect, useState } from 'react'
import { lyticsService, LyticsUser } from '../services/lytics.service'
import { personalizeService } from '../services/personalize.service'

interface LyticsPersonalizeState {
  isLoading: boolean
  error: string | null
  userSegments: string[]
  personalizationActive: boolean
}

export interface FitnessProfile {
  userId?: string
  email?: string
  fitnessLevel?: 'beginner' | 'intermediate' | 'advanced'
  interests?: string[]
  goals?: string[]
  preferredWorkoutTypes?: string[]
  // Additional attributes for better targeting
  ageRange?: '18-25' | '26-35' | '36-45' | '46-55' | '55+'
  experienceLevel?: 'new_to_fitness' | 'returning' | 'experienced' | 'expert'
  workoutFrequency?: 'daily' | 'few_times_week' | 'weekly' | 'occasionally'
  primaryGoal?: 'weight_loss' | 'muscle_gain' | 'endurance' | 'flexibility' | 'general_health'
}

export const useLyticsPersonalize = (initialProfile?: FitnessProfile) => {
  const [state, setState] = useState<LyticsPersonalizeState>({
    isLoading: false,
    error: null,
    userSegments: [],
    personalizationActive: false
  })

  // Initialize user profile and sync services
  const initializeUserProfile = async (profile: FitnessProfile) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      // Map fitness profile to Lytics format
      const lyticsUser: LyticsUser = {
        userId: profile.userId,
        email: profile.email,
        fitnessLevel: profile.fitnessLevel,
        interests: profile.interests,
        preferredWorkoutTypes: profile.preferredWorkoutTypes,
        goals: profile.goals
      }

      // 1. Identify user in Lytics with comprehensive fitness profile
      await lyticsService.identifyUser(lyticsUser)

      // 2. Set attributes in Contentstack Personalize for variant targeting
      const personalizeAttributes = {
        fitness_level: profile.fitnessLevel,
        primary_interest: profile.interests?.[0] || 'general',
        workout_types: profile.preferredWorkoutTypes?.join(','),
        fitness_goals: profile.goals?.join(','),
        age_range: profile.ageRange,
        experience_level: profile.experienceLevel,
        workout_frequency: profile.workoutFrequency,
        primary_goal: profile.primaryGoal,
        // Additional targeting attributes
        segment_type: getSegmentType(profile),
        recommendation_context: 'fitness_content'
      }

      await personalizeService.setUserAttributes(personalizeAttributes)

      // 3. Force sync to ensure data consistency
      await lyticsService.syncData()

      // 4. Get user segments from Lytics
      const segments = lyticsService.getUserSegments()

      setState(prev => ({
        ...prev,
        isLoading: false,
        userSegments: segments,
        personalizationActive: true
      }))

      console.log('✅ Lytics + Personalize initialization complete')
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to initialize personalization'
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }))
      console.error('❌ Failed to initialize Lytics + Personalize:', error)
    }
  }

  // Update user preferences and sync both services
  const updateFitnessPreferences = async (preferences: Partial<FitnessProfile>) => {
    try {
      // Track preference update in Lytics
      await lyticsService.trackPreferenceUpdate({
        fitnessLevel: preferences.fitnessLevel,
        interests: preferences.interests,
        goals: preferences.goals
      })

      // Update Personalize attributes for real-time variant targeting
      const updatedAttributes: Record<string, any> = {}
      
      if (preferences.fitnessLevel) updatedAttributes.fitness_level = preferences.fitnessLevel
      if (preferences.interests) updatedAttributes.primary_interest = preferences.interests[0]
      if (preferences.preferredWorkoutTypes) updatedAttributes.workout_types = preferences.preferredWorkoutTypes.join(',')
      if (preferences.goals) updatedAttributes.fitness_goals = preferences.goals.join(',')
      if (preferences.primaryGoal) updatedAttributes.primary_goal = preferences.primaryGoal

      // Add segment type based on updated preferences
      updatedAttributes.segment_type = getSegmentType(preferences as FitnessProfile)
      updatedAttributes.last_preference_update = new Date().toISOString()

      await personalizeService.setUserAttributes(updatedAttributes)

      console.log('✅ Fitness preferences updated in both services')
      
    } catch (error) {
      console.error('❌ Failed to update fitness preferences:', error)
      throw error
    }
  }

  // Track content interaction and update user profile
  const trackContentInteraction = async (contentId: string, interaction: {
    category?: string
    difficulty?: string
    timeSpent?: number
    completed?: boolean
    rating?: number
  }) => {
    try {
      // Track in Lytics for long-term segmentation
      await lyticsService.trackContentEngagement(contentId, {
        timeSpent: interaction.timeSpent,
        completed: interaction.completed,
        rating: interaction.rating
      })

      // Update Personalize for immediate variant impact
      const attributes: Record<string, any> = {
        last_content_category: interaction.category,
        last_content_difficulty: interaction.difficulty,
        engagement_level: getEngagementLevel(interaction.timeSpent, interaction.completed),
        last_interaction_time: new Date().toISOString()
      }

      // Boost category interest for better recommendations
      if (interaction.category) {
        attributes[`interest_${interaction.category.toLowerCase()}`] = true
      }

      await personalizeService.setUserAttributes(attributes)

      console.log('📊 Content interaction tracked and synced')
      
    } catch (error) {
      console.error('❌ Failed to track content interaction:', error)
    }
  }

  // Get personalized content recommendations
  const getPersonalizedRecommendations = async () => {
    try {
      // Get active variants from Personalize
      const manifest = await personalizeService.getManifest()
      
      if (!manifest) {
        console.log('⚠️ No personalization manifest available')
        return null
      }

      // Extract variant aliases for content filtering
      const variantAliases = personalizeService.getVariantAliases()
      
      return {
        variants: manifest.variants,
        variantAliases,
        userSegments: state.userSegments
      }
      
    } catch (error) {
      console.error('❌ Failed to get personalized recommendations:', error)
      return null
    }
  }

  // Initialize on mount with initial profile
  useEffect(() => {
    if (initialProfile) {
      initializeUserProfile(initialProfile)
    }
  }, []) // Only run once on mount

  return {
    ...state,
    initializeUserProfile,
    updateFitnessPreferences,
    trackContentInteraction,
    getPersonalizedRecommendations
  }
}

// Helper function to determine user segment type
function getSegmentType(profile: FitnessProfile): string {
  if (!profile.fitnessLevel) return 'general'
  
  const level = profile.fitnessLevel
  const hasSpecificGoals = profile.goals && profile.goals.length > 0
  const hasPreferences = profile.preferredWorkoutTypes && profile.preferredWorkoutTypes.length > 0

  if (level === 'beginner') {
    return hasSpecificGoals ? 'focused_beginner' : 'exploring_beginner'
  } else if (level === 'intermediate') {
    return hasPreferences ? 'specialized_intermediate' : 'general_intermediate'
  } else if (level === 'advanced') {
    return 'expert_user'
  }

  return 'general'
}

// Helper function to calculate engagement level
function getEngagementLevel(timeSpent?: number, completed?: boolean): 'low' | 'medium' | 'high' {
  if (!timeSpent) return 'low'
  
  if (completed && timeSpent > 300) return 'high' // 5+ minutes and completed
  if (timeSpent > 180) return 'medium' // 3+ minutes
  if (timeSpent > 60) return 'medium' // 1+ minute
  
  return 'low'
}