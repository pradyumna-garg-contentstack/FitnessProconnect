import PersonalizeSDK from '@contentstack/personalize-edge-sdk'
import { personalizeConfig } from '../config/personalize'

export interface PersonalizeUser {
  uid?: string
  attributes?: Record<string, any>
}

export interface PersonalizeVariant {
  experienceShortUid: string
  variantShortUid: string | null
  experienceTitle?: string
  variantTitle?: string
}

export interface PersonalizeManifest {
  variants: PersonalizeVariant[]
  userUid: string
}

export interface PersonalizeEvent {
  type: 'IMPRESSION' | 'EVENT'
  experienceShortUid?: string
  variantShortUid?: string
  eventKey?: string
}

export class PersonalizeService {
  private sdk: any = null
  private initialized: boolean = false
  private initPromise: Promise<void> | null = null

  constructor() {
    // Initialize SDK when service is created
    this.initializeSDK()
  }

  private async initializeSDK() {
    if (this.initPromise) {
      return this.initPromise
    }

    this.initPromise = this.doInit()
    return this.initPromise
  }

  private async doInit() {
    try {
      if (!personalizeConfig.projectUid) {
        console.warn('Personalize Project UID not configured')
        return
      }



      // Initialize the official SDK
      this.sdk = await PersonalizeSDK.init(personalizeConfig.projectUid)

      this.initialized = true
      console.log('Personalize SDK initialized successfully')
      

      
    } catch (error) {
      console.error('Failed to initialize Personalize SDK:', error)
    }
  }

  private async ensureInitialized() {
    if (!this.initialized) {
      await this.initializeSDK()
    }
  }

  /**
   * Get the current user UID using official SDK
   */
  getUserUid(): string | null {
    if (!this.sdk) return null
    return this.sdk.getUserId()
  }

  /**
   * Set user attributes using official SDK
   */
  async setUserAttributes(attributes: Record<string, any>): Promise<void> {
    try {
      await this.ensureInitialized()
      if (!this.sdk) {
        console.warn('Personalize SDK not initialized')
        return
      }

      await this.sdk.set(attributes)
      console.log('User attributes set successfully:', attributes)
      

    } catch (error) {
      console.error('Failed to set user attributes:', error)
    }
  }

  /**
   * Get active variants using official SDK
   */
  async getManifest(): Promise<PersonalizeManifest | null> {
    try {
      await this.ensureInitialized()
      if (!this.sdk) {
        console.warn('Personalize SDK not initialized')
        return null
      }

      const variants = this.sdk.getVariants()
      const userUid = this.sdk.getUserId()

      // Convert variants object to our format
      const variantsArray = Object.entries(variants).map(([experienceShortUid, variantShortUid]) => ({
        experienceShortUid,
        variantShortUid: variantShortUid as string
      }))

      const manifest: PersonalizeManifest = {
        variants: variantsArray,
        userUid: userUid || ''
      }

      console.log('Manifest retrieved successfully:', manifest)
      return manifest
    } catch (error) {
      console.error('Failed to get manifest:', error)
      return null
    }
  }

  /**
   * Track an event using official SDK
   */
  async trackEvent(event: PersonalizeEvent): Promise<void> {
    try {
      await this.ensureInitialized()
      if (!this.sdk) {
        console.warn('Personalize SDK not initialized - skipping event tracking')
        return
      }

      if (event.type === 'EVENT' && event.eventKey) {
        // Track custom event
        await this.sdk.triggerEvent(event.eventKey)
        console.log('Custom event tracked:', event.eventKey)
      } else if (event.type === 'IMPRESSION' && event.experienceShortUid && event.variantShortUid) {
        // Track impression using triggerImpressions
        await this.sdk.triggerImpressions({
          aliases: [`cs_personalize_${event.experienceShortUid}_${event.variantShortUid}`]
        })
        console.log('Impression tracked:', event)
      }
    } catch (error) {
      console.error('Failed to track event:', error)
    }
  }

  /**
   * Track impression for a variant
   */
  async trackImpression(experienceShortUid: string, variantShortUid: string): Promise<void> {
    await this.trackEvent({
      type: 'IMPRESSION',
      experienceShortUid,
      variantShortUid
    })
  }

  /**
   * Track custom event (like trainer specialty clicked)
   */
  async trackCustomEvent(eventKey: string): Promise<void> {
    await this.trackEvent({
      type: 'EVENT',
      eventKey
    })
  }

  /**
   * Get variant for a specific experience using official SDK
   */
  getVariantForExperience(experienceShortUid: string): PersonalizeVariant | null {
    if (!this.sdk) return null
    
    const variantShortUid = this.sdk.getActiveVariant(experienceShortUid)
    if (variantShortUid === null || variantShortUid === undefined) return null

    return {
      experienceShortUid,
      variantShortUid
    }
  }

  /**
   * Check if user should see a specific variant using official SDK
   */
  shouldShowVariant(experienceShortUid: string, variantShortUid: string): boolean {
    if (!this.sdk) return false
    
    const activeVariant = this.sdk.getActiveVariant(experienceShortUid)
    return activeVariant === variantShortUid
  }

  /**
   * Initialize personalization for a page
   */
  async initializePage(userAttributes?: Record<string, any>): Promise<PersonalizeManifest | null> {
    try {
      await this.ensureInitialized()
      
      // Set user attributes if provided
      if (userAttributes) {
        await this.setUserAttributes(userAttributes)
      }

      // Get manifest
      const manifest = await this.getManifest()

      return manifest
    } catch (error) {
      console.error('Failed to initialize page personalization:', error)
      return null
    }
  }

  /**
   * Set user ID using official SDK (for when user logs in)
   */
  async setUserId(userId: string, preserveAttributes: boolean = true): Promise<void> {
    try {
      await this.ensureInitialized()
      if (!this.sdk) {
        console.warn('Personalize SDK not initialized')
        return
      }

      await this.sdk.setUserId(userId, { preserveUserAttributes: preserveAttributes })
      console.log('User ID set successfully:', userId)
    } catch (error) {
      console.error('Failed to set user ID:', error)
    }
  }

  /**
   * Track trainer specialty interest (for trainer recommendations)
   */
  async trackTrainerSpecialtyInterest(specialty: string): Promise<void> {
    await this.setUserAttributes({
      lastViewedSpecialty: specialty,
      interestIn: specialty.toLowerCase()
    })
    
    // Give Personalize time to process the attributes and re-evaluate audiences
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Force refresh the manifest
    
    // Track custom event
    await this.trackCustomEvent('trainer_specialty_viewed')
  }

  /**
   * Get personalized trainer recommendations experience
   */
  getTrainerRecommendationVariant(): string | null {
    if (!this.sdk) return null
    return this.sdk.getActiveVariant('2')
  }



  /**
   * Get variant aliases for personalized content delivery
   */
  getVariantAliases(): string[] {
    if (!this.sdk) return []
    return this.sdk.getVariantAliases()
  }
}

// Export singleton instance
export const personalizeService = new PersonalizeService() 