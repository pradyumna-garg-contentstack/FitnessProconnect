import { getContentstackStack, CONTENT_TYPES } from '../config/contentstack'
import { Tag, ContentstackError, HomePageContent, Benefit, Trainer, BenefitSection, HeroSection, FindTrainerPage, ContentstackQuery, ContentstackResponse, HeaderContent, FooterContent, SessionBookingForm, TrainerAvailability, FitnessContent, FitnessContentPage, TrainerRecommendations } from '../types/contentstack'

class ContentstackService {
  private stack: any // Will be properly typed once we understand the actual SDK structure

  constructor() {
    this.stack = getContentstackStack()
  }

  /**
   * Helper method to create a properly typed query for a content type
   * @param contentType - The content type UID
   * @returns A query object with proper typing hints
   */
  private createQuery(contentType: string): any {
    return this.stack.ContentType(contentType).Query()
  }

  /**
   * Helper method to execute a query and transform results
   * @param query - The query to execute
   * @param transform - Optional transform function for entries
   * @returns Promise with transformed results
   */
  private async executeQuery<T>(
    query: any, 
    transform?: (entry: any) => T
  ): Promise<{ entries: T[], count: number }> {
    const response = await query.toJSON().find()
    
    // Handle different response formats from Contentstack SDK
    let entries: any[] = []
    let count: number = 0
    
    if (Array.isArray(response)) {
      if (response.length >= 2) {
        // Standard format: [entries, count, schema?]
        entries = response[0] || []
        count = response[1] || 0
      } else if (response.length === 1) {
        // Sometimes SDK returns just [entries] without count
        entries = response[0] || []
        count = entries.length // Fallback: use entries length as count
      }
    } else if (response && typeof response === 'object') {
      // Handle object response format
      entries = response.entries || response[0] || []
      count = response.count || response.total_count || entries.length
    }
    

    
    return {
      entries: transform ? entries.map(transform) : entries,
      count
    }
  }

  /**
   * Fetch tags from Contentstack
   * @param category - Optional category filter
   * @returns Promise<Tag[]>
   */
  async getTags(category?: Tag['category']): Promise<Tag[]> {
    try {
      const query = this.stack
        .ContentType(CONTENT_TYPES.TAG)
        .Query()
      // Add category filter if provided
      if (category) {
        query.where('category', category)
      }

      // Use .toJSON() before .find() - this is required by Contentstack SDK
      const response = await query.toJSON().find()
      
      // Contentstack response structure: [entries, count, schema]
      // We want the entries array (index 0)
      const entries = response[0] || []
      
      // Transform Contentstack entries to our Tag interface
      return entries.map((entry: any) => this.transformTag(entry))
    } catch (error) {
      console.error('Error fetching tags from Contentstack:', error)
      
      const contentstackError: ContentstackError = {
        message: 'Failed to fetch tags from Contentstack',
        details: error,
        status: error instanceof Error ? undefined : (error as any)?.status,
        code: error instanceof Error ? undefined : (error as any)?.code
      }
      
      throw new Error(contentstackError.message)
    }
  }

  /**
   * Fetch Home Page Content (Singleton)
   */
  async getHomePageContent(): Promise<HomePageContent> {
    try {
      const query = this.stack
        .ContentType('home_page')
        .Query()
        .includeReference(['hero_section', 'benefits_section.benefits', 'featured_trainers_section.featured_trainers', 'bottom_cta_section.ctas'])

      const response = await query.toJSON().find()
      const entries = response[0] || []
      
      if (entries.length === 0) {
        throw new Error('Home page content not found')
      }

      return this.transformHomePageContent(entries[0])
    } catch (error) {
      console.error('Error fetching home page content from Contentstack:', error)
      
      const contentstackError: ContentstackError = {
        message: 'Failed to fetch home page content from Contentstack',
        details: error,
        status: error instanceof Error ? undefined : (error as any)?.status,
        code: error instanceof Error ? undefined : (error as any)?.code
      }
      
      throw new Error(contentstackError.message)
    }
  }

  /**
   * Fetch Featured Trainers
   */
  async getFeaturedTrainers(): Promise<Trainer[]> {
    try {
      const query = this.stack
        .ContentType('trainer')
        .Query()
        .where('featured', true)
        .limit(6)

      const response = await query.toJSON().find()
      const entries = response[0] || []
      
      return entries.map((entry: any) => this.transformTrainer(entry))
    } catch (error) {
      console.error('Error fetching featured trainers from Contentstack:', error)
      
      const contentstackError: ContentstackError = {
        message: 'Failed to fetch featured trainers from Contentstack',
        details: error,
        status: error instanceof Error ? undefined : (error as any)?.status,
        code: error instanceof Error ? undefined : (error as any)?.code
      }
      
      throw new Error(contentstackError.message)
    }
  }

  /**
   * Fetch All Benefits
   */
  async getBenefits(): Promise<Benefit[]> {
    try {
      const query = this.stack
        .ContentType('benefit')
        .Query()

      const response = await query.toJSON().find()
      const entries = response[0] || []
      
      return entries.map((entry: any) => this.transformBenefit(entry))
    } catch (error) {
      console.error('Error fetching benefits from Contentstack:', error)
      
      const contentstackError: ContentstackError = {
        message: 'Failed to fetch benefits from Contentstack',
        details: error,
        status: error instanceof Error ? undefined : (error as any)?.status,
        code: error instanceof Error ? undefined : (error as any)?.code
      }
      
      throw new Error(contentstackError.message)
    }
  }

  /**
   * Fetch Find Trainer page content
   */
  async getFindTrainerPageContent(): Promise<FindTrainerPage> {
    try {
      const query = this.stack
        .ContentType('find_trainer_page')
        .Query()

      const response = await query.toJSON().find()
      const entry = response[0]?.[0]
      
      if (!entry) {
        throw new Error('Find trainer page content not found')
      }
      
      return this.transformFindTrainerPage(entry)
    } catch (error) {
      console.error('Error fetching find trainer page content from Contentstack:', error)
      console.log('Using fallback content for Find Trainer page')
      
      // Fallback content when Contentstack content type doesn't exist
      return {
        uid: 'fallback-find-trainer-page',
        title: 'Find a Trainer',
        page_title: 'Find a Trainer',
        meta_description: 'Connect with certified fitness professionals',
        hero_title: 'Find Your Perfect Trainer',
        hero_subtitle: 'Connect with certified fitness professionals who can help you achieve your goals',
        search_placeholder: 'Search by name, specialty, or location...',
        results_text: 'Showing {count} trainers',
        sort_options: [
          { label: 'Rating', value: 'rating' },
          { label: 'Price: Low to High', value: 'price_low' },
          { label: 'Price: High to Low', value: 'price_high' },
          { label: 'Experience', value: 'experience' }
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'system',
        updated_by: 'system',
        publish_details: {
          environment: 'development',
          locale: 'en-us',
          time: new Date().toISOString(),
          user: 'system'
        }
      }
    }
  }

  /**
   * Fetch Header content
   */
  async getHeaderContent(): Promise<HeaderContent> {
    try {
      const query = this.stack
        .ContentType('header')
        .Query()
        .includeReference(['ctas'])

      const response = await query.toJSON().find()
      const entry = response[0]?.[0]
      
      if (!entry) {
        throw new Error('Header content not found')
      }
      
      return this.transformHeaderContent(entry)
    } catch (error) {
      console.error('Error fetching header content from Contentstack:', error)
      console.log('Using fallback content for Header')
      
      // Fallback content when Contentstack content type doesn't exist
      return {
        uid: 'fallback-header',
        title: 'Header Content',
        site_title: 'Fitness ProConnect',
        logo_image: undefined,
        navigation_links: [
          { label: 'Home', url: '/', is_external: false, is_active: true },
          { label: 'Find a Trainer', url: '/find-trainer', is_external: false, is_active: true },
          { label: 'Fitness Content', url: '/fitness-content', is_external: false, is_active: true }
        ],
        cta_buttons: [
          { label: 'Get Started', url: '/find-trainer', style: 'primary', is_external: false }
        ],
        show_user_avatar: false,
        mobile_menu_enabled: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'system',
        updated_by: 'system',
        publish_details: {
          environment: 'development',
          locale: 'en-us',
          time: new Date().toISOString(),
          user: 'system'
        }
      }
    }
  }

  /**
   * Fetch Footer content
   */
  async getFooterContent(): Promise<FooterContent> {
    try {
      const query = this.stack
        .ContentType('footer_section')
        .Query()

      const response = await query.toJSON().find()
      const entry = response[0]?.[0]
      
      if (!entry) {
        throw new Error('Footer content not found')
      }
      
      return this.transformFooterContent(entry)
    } catch (error) {
      console.error('Error fetching footer content from Contentstack:', error)
      console.log('Using fallback content for Footer')
      
      // Fallback content when Contentstack content type doesn't exist
      return {
        uid: 'fallback-footer',
        title: 'Footer Content',
        footer_title: 'Fitness ProConnect',
        brand_tagline: 'Connecting fitness enthusiasts with professional trainers worldwide.',
        platform_links: [
          { label: 'Find a Trainer', url: '/find-trainer', is_external: false },
          { label: 'Fitness Content', url: '/fitness-content', is_external: false },
          { label: 'Help Center', url: '/help', is_external: false },
          { label: 'Contact Us', url: '/contact', is_external: false },
          { label: 'FAQ', url: '/faq', is_external: false },
          { label: 'Privacy Policy', url: '/privacy', is_external: false }
        ],
        copyright_text: '© 2024 Fitness ProConnect. All rights reserved.',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'system',
        updated_by: 'system',
        publish_details: {
          environment: 'development',
          locale: 'en-us',
          time: new Date().toISOString(),
          user: 'system'
        },
        quick_links: 'Quick Links',
        connect_with_fitness_proconnect: 'Connect with Fitness ProConnect',
        connect_address: 'Connect Address',
        connect_phone: 'Connect Phone'
      }
    }
  }

  /**
   * Fetch Session Booking Form content
   */
  async getSessionBookingFormContent(): Promise<SessionBookingForm> {
    try {
      const query = this.stack
        .ContentType('session_booking_form')
        .Query()

      const response = await query.toJSON().find()
      const entry = response[0]?.[0]
      
      if (!entry) {
        throw new Error('Session booking form content not found')
      }
      
      return this.transformSessionBookingForm(entry)
    } catch (error) {
      console.error('Error fetching session booking form content from Contentstack:', error)
      console.log('Using fallback content for Session Booking Form')
      
      // Fallback content when Contentstack content type doesn't exist
      return {
        uid: 'fallback-session-booking-form',
        title: 'Session Booking Form',
        _version: 1,
        form_title: 'Book a Session',
        form_subtitle: 'Complete the steps below to book your session',
        step_session_type: {
          step_label: 'Session Type',
          session_type_label: 'Choose Session Type',
          session_duration_label: 'Session Duration',
          session_duration_options: [
            { label: '30 minutes', value: 30 },
            { label: '60 minutes', value: 60 },
            { label: '90 minutes', value: 90 }
          ]
        },
        step_date_and_time: [{
          step_label: 'Date & Time'
        }],
        step_user_info: {
          step_label: 'Your Info',
          name_label: 'Full Name',
          email_label: 'Email',
          phone_label: 'Phone Number',
          fitness_experience_label: 'Fitness Experience',
          fitness_goals_label: 'Fitness Goals',
          additional_notes_label: 'Additional Notes',
          fitness_experience_options: [
            { option_name: 'Beginner' },
            { option_name: 'Intermediate' },
            { option_name: 'Advanced' }
          ]
        },
        step_summary: {
          step_label: 'Summary',
          trainer_label: 'Trainer',
          session_type_label: 'Session Type',
          date_and_type_lable: 'Date & Time',
          duration_label: 'Duration'
        },
        button_previous_text: 'Previous',
        button_continue_text: 'Continue',
        button_confirm_text: 'Confirm Booking',
        button_done_text: 'Done',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'system',
        updated_by: 'system',
        publish_details: {
          environment: 'development',
          locale: 'en-us',
          time: new Date().toISOString(),
          user: 'system'
        }
      }
    }
  }

  /**
   * Fetch Trainer Availability for a specific trainer
   */
  async getTrainerAvailability(trainerId: string): Promise<TrainerAvailability | null> {
    try {
      let query = this.stack
        .ContentType('trainer_availablity')
        .Query()
        .where('trainer.uid', trainerId)
        .includeReference(['trainer'])

      let response = await query.toJSON().find()
      let entries = response[0] || []
      if (entries.length === 0) {
        return null
      }
      
      return this.transformTrainerAvailability(entries[0])
    } catch (error) {
      console.error('Error fetching trainer availability from Contentstack:', error)
      console.error('Error details:', error)
      return null
    }
  }

  /**
   * Fetch trainer recommendations using proper entry variants
   * CORRECTED: Variants work on Entry objects, not Query objects
   */
  async getTrainerRecommendations(variantAliases?: string[]): Promise<TrainerRecommendations | null> {
    try {
      console.log('🎯 Fetching trainer recommendations with entry variants...')
      console.log('🎯 Variant aliases received:', variantAliases)
      
      // Step 1: First get the base trainer recommendations entry UID
      // We need to know which entry contains our variants
      const query = this.stack
        .ContentType(CONTENT_TYPES.TRAINER_RECOMMENDATIONS)
        .Query()
        .toJSON()
      
      const response = await query.find()
      const entries = Array.isArray(response) ? response[0] : response.entries || []
      
      if (!entries || entries.length === 0) {
        console.log('⚠️ No trainer recommendations entries found')
        return null
      }
      
      // Get the first entry UID (assuming singleton pattern for recommendations)
      const baseEntryUid = entries[0].uid
      console.log('✅ Found base entry UID:', baseEntryUid)
      
      // Step 2: Use Entry().variants() - the CORRECT way per documentation
      let entryQuery = this.stack
        .ContentType(CONTENT_TYPES.TRAINER_RECOMMENDATIONS)
        .Entry(baseEntryUid)
      
      // Apply variants if we have variant aliases
      if (variantAliases && variantAliases.length > 0) {
        console.log('✅ Applying variant aliases to entry:', variantAliases)
        
        // Use the correct method: Entry().variants(variant_aliases)
        if (variantAliases.length === 1) {
          // Single variant: .variants('variant_alias')
          entryQuery = entryQuery.variants(variantAliases[0])
        } else {
          // Multiple variants: .variants(['alias1', 'alias2'])
          entryQuery = entryQuery.variants(variantAliases)
        }
      }
      
      // Include referenced trainers
      entryQuery = entryQuery.includeReference('recommended_trainers')
      
      // Fetch the variant entry
      const variantEntry = await entryQuery.toJSON().fetch()
      
      if (!variantEntry) {
        console.log('⚠️ No variant entry found, falling back to base entry')
        
        // Fallback: Get base entry without variants
        const fallbackEntry = await this.stack
          .ContentType(CONTENT_TYPES.TRAINER_RECOMMENDATIONS)
          .Entry(baseEntryUid)
          .includeReference('recommended_trainers')
          .toJSON()
          .fetch()
          
        return fallbackEntry ? this.transformTrainerRecommendations(fallbackEntry) : null
      }
      
      console.log('✅ Successfully fetched variant entry:', variantEntry.title)
      console.log('📊 Number of recommended trainers:', variantEntry.recommended_trainers?.length || 0)
      console.log('🎯 Target audience:', variantEntry.target_audience)
      
      return this.transformTrainerRecommendations(variantEntry)
      
    } catch (error) {
      console.error('❌ Error fetching trainer recommendations:', error)
      console.error('❌ Error details:', error)
      return null
    }
  }

  /**
   * Transform Contentstack entry to TrainerRecommendations interface
   */
  private transformTrainerRecommendations(entry: any): TrainerRecommendations {
    return {
      uid: entry.uid,
      title: entry.title,
      subtitle: entry.subtitle,
      recommended_trainers: entry.recommended_trainers?.map((trainer: any) => this.transformTrainer(trainer)) || [],
      target_audience: entry.target_audience,
      priority: entry.priority,
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details
    }
  }

  /**
   * Fetch trainers with pagination and search support
   */
  async getTrainers(query?: Partial<ContentstackQuery>, searchQuery?: string, variantAliases?: string[]): Promise<ContentstackResponse<Trainer>> {
    try {
      let stackQuery = this.stack
        .ContentType('trainer')
        .Query()

      // Add variant aliases for personalized content delivery
      if (variantAliases && variantAliases.length > 0) {
    
        try {
          // Check if variants method exists
          if (typeof stackQuery.variants === 'function') {
            stackQuery.variants(variantAliases)
          } else {
            console.error('❌ .variants() method not available in Contentstack SDK')
            console.log('⚠️ Falling back to search-based filtering...')
            
            // Temporary fallback: For now, let's check the first variant alias
            const firstVariant = variantAliases[0]
            if (firstVariant && firstVariant.includes('_1')) {
              // Yoga variant - search for yoga trainers
              stackQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
            } else if (firstVariant && firstVariant.includes('_2')) {
              // Strength variant  
              stackQuery.where('specialities', { $in: ['Strength Training', 'strength'] })
            } else if (firstVariant && firstVariant.includes('_3')) {
              // Cardio variant
              stackQuery.where('specialities', { $in: ['Cardio', 'HIIT', 'cardio'] })
            }
          }
        } catch (error) {
          console.error('❌ Error adding variants to query:', error)
          console.log('⚠️ Continuing without variants...')
        }
      } else {

      }

      // // Apply query parameters if provided
      if (query?.limit) {
        stackQuery.limit(query.limit)
      }
      if (query?.skip) {
        stackQuery.skip(query.skip)
      }
      if (query?.order_by) {
        // Check if order is descending (starts with -)
        if (query.order_by.startsWith('-')) {
          const field = query.order_by.substring(1)
          stackQuery.descending(field)
        } else {
          stackQuery.ascending(query.order_by)
        }
      }
      if (query?.where) {
        stackQuery.where(query.where)
      }

      // Add search functionality using Contentstack where clauses
      if (searchQuery && searchQuery.trim()) {
        const searchTerm = searchQuery.trim()
        
        // Create individual queries for each field we want to search
        let titleQuery = this.stack.ContentType('trainer').Query().where('title', { $regex: searchTerm, $options: 'i' })
        let bioQuery = this.stack.ContentType('trainer').Query().where('bio', { $regex: searchTerm, $options: 'i' })
        let experienceQuery = this.stack.ContentType('trainer').Query().where('experience_description', { $regex: searchTerm, $options: 'i' })
        let specialitiesQuery = this.stack.ContentType('trainer').Query().where('specialities', { $regex: searchTerm, $options: 'i' })
        let cityQuery = this.stack.ContentType('trainer').Query().where('location.city', { $regex: searchTerm, $options: 'i' })
        
        // Apply variant aliases to search queries too
        if (variantAliases && variantAliases.length > 0) {
          try {
            if (typeof titleQuery.variants === 'function') {
              titleQuery = titleQuery.variants(variantAliases)
              bioQuery = bioQuery.variants(variantAliases)
              experienceQuery = experienceQuery.variants(variantAliases)
              specialitiesQuery = specialitiesQuery.variants(variantAliases)
              cityQuery = cityQuery.variants(variantAliases)
      
            } else {
                              console.log('⚠️ .variants() not available for search queries, using specialty filter')
              // Apply specialty filters to search queries as fallback
              const firstVariant = variantAliases[0]
              if (firstVariant && firstVariant.includes('_1')) {
                // Add yoga filter to all search queries
                titleQuery = titleQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
                bioQuery = bioQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
                experienceQuery = experienceQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
                specialitiesQuery = specialitiesQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
                cityQuery = cityQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
              }
            }
          } catch (error) {
            console.error('❌ DEBUG: Error applying variants to search queries:', error)
          }
        }
        
        // Combine all search queries with OR
        stackQuery = this.stack.ContentType('trainer').Query().or(titleQuery, bioQuery, experienceQuery, specialitiesQuery, cityQuery)
        
        // Apply other query parameters to the OR query
        if (query?.limit) {
          stackQuery = stackQuery.limit(query.limit)
        }
        if (query?.skip) {
          stackQuery = stackQuery.skip(query.skip)
        }
        if (query?.order_by) {
          if (query.order_by.startsWith('-')) {
            const field = query.order_by.substring(1)
            stackQuery = stackQuery.descending(field)
          } else {
            stackQuery = stackQuery.ascending(query.order_by)
          }
        }
        if (query?.where) {
          stackQuery = stackQuery.where(query.where)
        }
      }

      console.log('Stack query:', searchQuery, stackQuery)

      const response = await stackQuery.toJSON().find()
      const entries = response[0] || []
      
      // Contentstack response structure: [entries, count, schema]
      // To get total count, we need to make a separate query without limit/skip
      let totalCount = entries.length
      
      // If we're using pagination (limit/skip), get the actual total count
      if (query?.limit || query?.skip) {
        try {
          let countQuery = this.stack
            .ContentType('trainer')
            .Query()
          
          // Apply variant aliases to count query too
          if (variantAliases && variantAliases.length > 0) {
            try {
              if (typeof countQuery.variants === 'function') {
                countQuery = countQuery.variants(variantAliases)
        
              } else {
                                  console.log('⚠️ .variants() not available for count query, using specialty filter')
                const firstVariant = variantAliases[0]
                if (firstVariant && firstVariant.includes('_1')) {
                  countQuery = countQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
                } else if (firstVariant && firstVariant.includes('_2')) {
                  countQuery = countQuery.where('specialities', { $in: ['Strength Training', 'strength'] })
                } else if (firstVariant && firstVariant.includes('_3')) {
                  countQuery = countQuery.where('specialities', { $in: ['Cardio', 'HIIT', 'cardio'] })
                }
              }
            } catch (error) {
              console.error('❌ DEBUG: Error applying variants to count query:', error)
            }
          }
          
          // Apply same filters but without limit/skip for total count
          if (query?.order_by) {
            if (query.order_by.startsWith('-')) {
              const field = query.order_by.substring(1)
              countQuery.descending(field)
            } else {
              countQuery.ascending(query.order_by)
            }
          }
          if (query?.where) {
            countQuery.where(query.where)
          }
          
          // Apply same search logic to count query
          if (searchQuery && searchQuery.trim()) {
            const searchTerm = searchQuery.trim()
            
            // Create individual queries for each field we want to search
            let titleCountQuery = this.stack.ContentType('trainer').Query().where('title', { $regex: searchTerm, $options: 'i' })
            let bioCountQuery = this.stack.ContentType('trainer').Query().where('bio', { $regex: searchTerm, $options: 'i' })
            let experienceCountQuery = this.stack.ContentType('trainer').Query().where('experience_description', { $regex: searchTerm, $options: 'i' })
            let specialitiesCountQuery = this.stack.ContentType('trainer').Query().where('specialities', { $regex: searchTerm, $options: 'i' })
            
                        // Apply variant aliases to search count queries too
            if (variantAliases && variantAliases.length > 0) {
              try {
                if (typeof titleCountQuery.variants === 'function') {
                  titleCountQuery = titleCountQuery.variants(variantAliases)
                  bioCountQuery = bioCountQuery.variants(variantAliases)
                  experienceCountQuery = experienceCountQuery.variants(variantAliases)
                  specialitiesCountQuery = specialitiesCountQuery.variants(variantAliases)
          
                } else {
                                      console.log('⚠️ .variants() not available for search count queries')
                  const firstVariant = variantAliases[0]
                  if (firstVariant && firstVariant.includes('_1')) {
                    titleCountQuery = titleCountQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
                    bioCountQuery = bioCountQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
                    experienceCountQuery = experienceCountQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
                    specialitiesCountQuery = specialitiesCountQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
                  }
                }
              } catch (error) {
                console.error('❌ DEBUG: Error applying variants to search count queries:', error)
              }
            }
            let cityCountQuery = this.stack.ContentType('trainer').Query().where('location.city', { $regex: searchTerm, $options: 'i' })
            
            if (variantAliases && variantAliases.length > 0) {
              try {
                if (typeof cityCountQuery.variants === 'function') {
                  cityCountQuery = cityCountQuery.variants(variantAliases)
                } else {
                  const firstVariant = variantAliases[0]
                  if (firstVariant && firstVariant.includes('_1')) {
                    cityCountQuery = cityCountQuery.where('specialities', { $in: ['Yoga', 'yoga'] })
                  }
                }
              } catch (error) {
                console.error('❌ DEBUG: Error applying variants to city count query:', error)
              }
            }
            
            // Combine all search queries with OR for count
            countQuery = this.stack.ContentType('trainer').Query().or(titleCountQuery, bioCountQuery, experienceCountQuery, specialitiesCountQuery, cityCountQuery)
            
            // Apply other filters to count query
            if (query?.order_by) {
              if (query.order_by.startsWith('-')) {
                const field = query.order_by.substring(1)
                countQuery = countQuery.descending(field)
              } else {
                countQuery = countQuery.ascending(query.order_by)
              }
            }
            if (query?.where) {
              countQuery = countQuery.where(query.where)
            }
          }
          
          const countResponse = await countQuery.toJSON().find()
          totalCount = (countResponse[0] || []).length
          console.log('Total count:', totalCount)
        } catch (countError) {
          console.warn('Could not get total count, using entries length:', countError)
          totalCount = entries.length
        }
      }
      
      return {
        entries: entries.map((entry: any) => this.transformTrainer(entry)),
        count: totalCount,
        skip: query?.skip || 0,
        limit: query?.limit || 50
      }
    } catch (error) {
      console.error('Error fetching trainers from Contentstack:', error)
      console.log('Using fallback mock trainers data')
      
      // Fallback mock trainers when Contentstack content type doesn't exist
      let mockTrainers: Trainer[] = [
        {
          uid: 'mock-trainer-1',
          title: 'Marcus Johnson',
          name: 'Marcus Johnson',
          professional_title: 'Certified Personal Trainer',
          bio: 'Specializes in weight training and muscle building with 8+ years experience',
          profile_photo: {
            uid: 'mock-photo-1',
            url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop&crop=face',
            filename: 'marcus-trainer.jpg',
            content_type: 'image/jpeg',
            file_size: '150kb',
            title: 'Marcus Johnson Photo',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          email: 'marcus@fitnessproconnect.com',
          phone: '+1-555-0123',
          specialities: ['Weight Training', 'Muscle Building', 'Strength Training'],
          certifications: ['ACSM Certified Personal Trainer', 'NASM-CPT'],
          experience_years: 8,
          experience_description: 'Specializes in weight training and muscle building with 8+ years experience helping clients achieve their strength goals.',
          rating: 4.9,
          review_count: 127,
          per_session_price: 75,
          location: {
            city: 'San Francisco',
            state: 'CA',
            zip_code: '94102'
          },
          availability: {
            monday: ['9:00 AM', '6:00 PM'],
            tuesday: ['9:00 AM', '6:00 PM'],
            wednesday: ['9:00 AM', '6:00 PM'],
            thursday: ['9:00 AM', '6:00 PM'],
            friday: ['9:00 AM', '6:00 PM']
          },
          session_types: ['in-person', 'virtual'],
          languages: ['English', 'Spanish'],
          is_featured: true,
          social_media: {
            instagram: '@marcusfitness',
            website: 'www.marcuspt.com'
          },
          programs_offered: [
            {
              program_name: 'Strength Building Foundation',
              program_description: 'A comprehensive 12-week program designed to build foundational strength through compound movements and progressive overload. Perfect for beginners to intermediate lifters looking to establish proper form and build muscle mass.',
              _metadata: {
                uid: 'marcus-program-1'
              }
            },
            {
              program_name: 'Advanced Powerlifting Program',
              program_description: 'Intensive 16-week powerlifting focused program for experienced lifters. Includes periodization training for squat, bench press, and deadlift with competition preparation techniques.',
              _metadata: {
                uid: 'marcus-program-2'
              }
            }
          ],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          created_by: 'system',
          updated_by: 'system',
          publish_details: {
            environment: 'development',
            locale: 'en-us',
            time: new Date().toISOString(),
            user: 'system'
          }
        },
        {
          uid: 'mock-trainer-2',
          title: 'Sarah Mitchell',
          name: 'Sarah Mitchell',
          professional_title: 'Yoga & Pilates Instructor',
          bio: 'Expert in mindfulness and flexibility training with holistic approach',
          profile_photo: {
            uid: 'mock-photo-2',
            url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&crop=face',
            filename: 'sarah-trainer.jpg',
            content_type: 'image/jpeg',
            file_size: '140kb',
            title: 'Sarah Mitchell Photo',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          email: 'sarah@fitnessproconnect.com',
          phone: '+1-555-0124',
          specialities: ['Yoga', 'Pilates', 'Mindfulness', 'Flexibility'],
          certifications: ['RYT-500', 'Pilates Method Alliance'],
          experience_years: 6,
          experience_description: 'Expert in mindfulness and flexibility training with holistic approach. I\'ve been teaching yoga and Pilates for over 6 years, helping clients improve their flexibility, balance, and mental well-being.',
          rating: 4.8,
          review_count: 89,
          per_session_price: 60,
          location: {
            city: 'Los Angeles',
            state: 'CA',
            zip_code: '90210'
          },
          availability: {
            monday: ['7:00 AM', '7:00 PM'],
            tuesday: ['7:00 AM', '7:00 PM'],
            wednesday: ['7:00 AM', '7:00 PM'],
            thursday: ['7:00 AM', '7:00 PM'],
            friday: ['7:00 AM', '7:00 PM'],
            saturday: ['8:00 AM', '5:00 PM']
          },
          session_types: ['in-person', 'virtual'],
          languages: ['English'],
          is_featured: true,
          social_media: {
            instagram: '@sarahyoga',
            website: 'www.sarahmindfulness.com'
          },
          programs_offered: [
            {
              program_name: "Mindful Movement & Core Stability",
              program_description: "This program integrates foundational Pilates principles with mindful breathing and controlled movements to build core strength, enhance stability, and improve overall body awareness. Participants will learn proper alignment and engage deep core muscles, leading to better posture and reduced tension.",
              _metadata: {
                uid: "csce9cfc837641112e"
              }
            },
            {
              program_name: "Holistic Flexibility & Flow",
              program_description: "Designed to unlock your body's natural range of motion, this program combines gentle yoga asanas with sustained stretches to increase flexibility and release muscular tension. Emphasis is placed on linking breath with movement, fostering a deeper mind-body connection and promoting a sense of calm.",
              _metadata: {
                uid: "cs3dd82773d2d22ef5"
              }
            },
            {
              program_name: "Inner Peace & Balanced Body",
              program_description: "A comprehensive program focusing on cultivating mental well-being alongside physical balance and flexibility. Through a blend of restorative yoga, guided meditation, and gentle Pilates exercises, clients will learn techniques to reduce stress, improve concentration, and achieve a harmonious state of mind and body.",
              _metadata: {
                uid: "csecfc308512daa022"
              }
            }
          ],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          created_by: 'system',
          updated_by: 'system',
          publish_details: {
            environment: 'development',
            locale: 'en-us',
            time: new Date().toISOString(),
            user: 'system'
          }
        },
        {
          uid: 'mock-trainer-3',
          title: 'David Chen',
          name: 'David Chen',
          professional_title: 'HIIT & Cardio Specialist',
          bio: 'High-intensity training expert focused on rapid results and endurance',
          profile_photo: {
            uid: 'mock-photo-3',
            url: 'https://images.unsplash.com/photo-1566753323558-f4e0952af115?w=400&h=400&fit=crop&crop=face',
            filename: 'david-trainer.jpg',
            content_type: 'image/jpeg',
            file_size: '160kb',
            title: 'David Chen Photo',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          email: 'david@fitnessproconnect.com',
          phone: '+1-555-0125',
          specialities: ['HIIT', 'Cardio', 'Endurance Training', 'Weight Loss'],
          certifications: ['HIIT Certified', 'Cardio Specialist'],
          experience_years: 5,
          rating: 4.7,
          review_count: 156,
          per_session_price: 85,
          location: {
            city: 'New York',
            state: 'NY',
            zip_code: '10001'
          },
          availability: {
            monday: ['6:00 AM', '8:00 PM'],
            tuesday: ['6:00 AM', '8:00 PM'],
            wednesday: ['6:00 AM', '8:00 PM'],
            thursday: ['6:00 AM', '8:00 PM'],
            friday: ['6:00 AM', '8:00 PM'],
            saturday: ['7:00 AM', '6:00 PM']
          },
          session_types: ['in-person', 'virtual', 'group'],
          languages: ['English', 'Mandarin'],
          is_featured: false,
          social_media: {
            instagram: '@davidhiit'
          },
          programs_offered: [
            {
              program_name: 'High-Intensity Fat Burn',
              program_description: '8-week intensive HIIT program designed for maximum calorie burn and cardiovascular improvement. Combines bodyweight exercises with cardio intervals for optimal fat loss results.',
              _metadata: {
                uid: 'david-program-1'
              }
            },
            {
              program_name: 'Endurance Builder Challenge',
              program_description: '12-week endurance training program that progressively builds stamina and aerobic capacity through varied intensity training and performance tracking.',
              _metadata: {
                uid: 'david-program-2'
              }
            }
          ],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          created_by: 'system',
          updated_by: 'system',
          publish_details: {
            environment: 'development',
            locale: 'en-us',
            time: new Date().toISOString(),
            user: 'system'
          }
        },
        {
          uid: 'mock-trainer-4',
          title: 'Emma Rodriguez',
          name: 'Emma Rodriguez',
          professional_title: 'Nutrition & Wellness Coach',
          bio: 'Holistic health approach combining fitness with nutritional guidance',
          profile_photo: {
            uid: 'mock-photo-4',
            url: 'https://images.unsplash.com/photo-1494790108755-2616b332446c?w=400&h=400&fit=crop&crop=face',
            filename: 'emma-trainer.jpg',
            content_type: 'image/jpeg',
            file_size: '145kb',
            title: 'Emma Rodriguez Photo',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          email: 'emma@fitnessproconnect.com',
          phone: '+1-555-0126',
          specialities: ['Nutrition', 'Wellness Coaching', 'Lifestyle Change', 'Weight Management'],
          certifications: ['Certified Nutrition Coach', 'Wellness Specialist'],
          experience_years: 7,
          rating: 4.9,
          review_count: 203,
          per_session_price: 70,
          location: {
            city: 'Austin',
            state: 'TX',
            zip_code: '73301'
          },
          availability: {
            tuesday: ['10:00 AM', '6:00 PM'],
            wednesday: ['10:00 AM', '6:00 PM'],
            thursday: ['10:00 AM', '6:00 PM'],
            friday: ['10:00 AM', '6:00 PM'],
            saturday: ['9:00 AM', '4:00 PM']
          },
          session_types: ['virtual', 'in-person'],
          languages: ['English', 'Spanish'],
          is_featured: true,
          social_media: {
            instagram: '@emmawellness',
            website: 'www.emmanutrition.com'
          },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          created_by: 'system',
          updated_by: 'system',
          publish_details: {
            environment: 'development',
            locale: 'en-us',
            time: new Date().toISOString(),
            user: 'system'
          }
        }
      ]

      // Apply search filtering if specified
      if (searchQuery && searchQuery.trim()) {
        const searchTerm = searchQuery.toLowerCase().trim()
        mockTrainers = mockTrainers.filter(trainer => 
          trainer.name.toLowerCase().includes(searchTerm) ||
          trainer.bio.toLowerCase().includes(searchTerm) ||
          (trainer.experience_description && trainer.experience_description.toLowerCase().includes(searchTerm)) ||
          trainer.specialities.some(spec => spec.toLowerCase().includes(searchTerm)) ||
          trainer.location.city.toLowerCase().includes(searchTerm) ||
          trainer.location.state.toLowerCase().includes(searchTerm)
        )
      }

      // Apply sorting if specified
      if (query?.order_by) {
        const isDescending = query.order_by.startsWith('-')
        const field = isDescending ? query.order_by.substring(1) : query.order_by
        
        mockTrainers.sort((a, b) => {
          let aVal = (a as any)[field]
          let bVal = (b as any)[field]
          
          if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase()
            bVal = bVal.toLowerCase()
          }
          
          if (isDescending) {
            return bVal > aVal ? 1 : -1
          } else {
            return aVal > bVal ? 1 : -1
          }
        })
      }

      // Apply pagination to mock data
      const totalCount = mockTrainers.length
      const skip = query?.skip || 0
      const limit = query?.limit || 50
      const paginatedTrainers = mockTrainers.slice(skip, skip + limit)

      return {
        entries: paginatedTrainers,
        count: totalCount,
        skip: skip,
        limit: limit
      }
    }
  }

  /**
   * Transform Contentstack entry to our Tag interface
   * This handles any field mapping differences
   */
  private transformTag(entry: any): Tag {
    return {
      uid: entry.uid,
      title: entry.title,
      name: entry.name || entry.title, // Fallback to title if name not set
      category: entry.category,
      description: entry.description,
      color: entry.color,
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details || {
        environment: 'unknown',
        locale: 'en-us',
        time: entry.updated_at,
        user: entry.updated_by
      }
    }
  }

  /**
   * Helper methods to safely access array sections from Contentstack
   */
  getHeroSection(homePageContent: HomePageContent): HeroSection | null {
    return homePageContent.hero_section && homePageContent.hero_section.length > 0 
      ? homePageContent.hero_section[0] 
      : null
  }

  getBenefitsSection(homePageContent: HomePageContent): BenefitSection | null {
    return homePageContent.benefits_section && homePageContent.benefits_section.length > 0 
      ? homePageContent.benefits_section[0] 
      : null
  }

  /**
   * Transform functions for new content types
   */
  private transformHomePageContent(entry: any): HomePageContent {
    return {
      uid: entry.uid,
      title: entry.title,
      page_title: entry.page_title || entry.title,
      meta_description: entry.meta_description,
      hero_section: entry.hero_section || [],
      benefits_section: entry.benefits_section || [],
      featured_trainers_section: entry.featured_trainers_section || {
        section_title: 'Meet Our Expert Trainers',
        section_subtitle: 'Professional trainers ready to guide your fitness journey',
        featured_trainers: []
      },
      bottom_cta_section: entry.bottom_cta_section || {
        title: 'Ready to Transform Your Fitness Journey?',
        description: 'Join thousands of users who have already found their perfect trainer.',
        ctas: []
      },
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details || {
        environment: 'unknown',
        locale: 'en-us',
        time: entry.updated_at,
        user: entry.updated_by
      }
    }
  }

  private transformBenefit(entry: any): Benefit {
    return {
      uid: entry.uid,
      title: entry.title,
      description: entry.description,
      icon: entry.icon,
      icon_image: entry.icon_image,
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details || {
        environment: 'unknown',
        locale: 'en-us',
        time: entry.updated_at,
        user: entry.updated_by
      }
    }
  }

  private transformTrainer(entry: any): Trainer {
    return {
      uid: entry.uid,
      title: entry.title,
      name: entry.name,
      professional_title: entry.professional_title || entry.title || '',
      bio: entry.bio,
      profile_photo: entry.profile_photo || entry.profile_image,
      email: entry.email || '',
      phone: entry.phone,
      specialities: entry.specialities || [],
      certifications: entry.certifications || [],
      experience_years: entry.experience_years || 0,
      experience_description: entry.experience_description,
      rating: entry.rating || 0,
      review_count: entry.review_count || 0,
      per_session_price: entry.per_session_price || 0,
      location: entry.location || { city: '', state: '' },
      availability: entry.availability || {},
      session_types: entry.session_types || [],
      languages: entry.languages || ['English'],
      is_featured: entry.featured || false,
      social_media: entry.social_media,
      programs_offered: entry.programs_offered || [],
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details || {
        environment: 'unknown',
        locale: 'en-us',
        time: entry.updated_at,
        user: entry.updated_by
      }
    }
  }

  /**
   * Transform Contentstack entry to our FindTrainerPage interface
   */
  private transformFindTrainerPage(entry: any): FindTrainerPage {
    return {
      uid: entry.uid,
      title: entry.title,
      page_title: entry.page_title || entry.title,
      meta_description: entry.meta_description,
      hero_title: entry.hero_title,
      hero_subtitle: entry.hero_subtitle,
      search_placeholder: entry.search_placeholder,
      results_text: entry.results_text,
      sort_options: entry.sort_options ,
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details || {
        environment: 'unknown',
        locale: 'en-us',
        time: entry.updated_at,
        user: entry.updated_by
      }
    }
  }

  /**
   * Transform Contentstack entry to our HeaderContent interface
   */
  private transformHeaderContent(entry: any): HeaderContent {
    return {
      uid: entry.uid,
      title: entry.heading,
      site_title: entry.site_title || entry.heading || 'Fitness ProConnect',
      logo_image: entry.logo_image,
      navigation_links: entry.links || [
        { label: 'Home', url: '/', is_external: false, is_active: true },
        { label: 'Find a Trainer', url: '/find-trainer', is_external: false, is_active: true },
        { label: 'Fitness Content', url: '/fitness-content', is_external: false, is_active: true }
      ],
      cta_buttons: entry.ctas || [
        { label: 'Get Started', url: '/find-trainer', style: 'primary', is_external: false }
      ],
      show_user_avatar: entry.show_user_avatar || false,
      mobile_menu_enabled: entry.mobile_menu_enabled !== false, // Default to true
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details || {
        environment: 'unknown',
        locale: 'en-us',
        time: entry.updated_at,
        user: entry.updated_by
      }
    }
  }

  /**
   * Transform Contentstack entry to our FooterContent interface
   */
  private transformFooterContent(entry: any): FooterContent {
    return {
      uid: entry.uid,
      title: entry.title,
      footer_title: entry.footer_title || entry.title || 'Fitness ProConnect',
      brand_tagline: entry.brand_tagline || 'Connecting fitness enthusiasts with professional trainers worldwide.',
      platform_links: entry.platform_links || [
        { label: 'Find a Trainer', url: '/find-trainer', is_external: false },
        { label: 'Fitness Content', url: '/fitness-content', is_external: false },
        { label: 'Help Center', url: '/help', is_external: false }
      ],
      copyright_text: entry.copyright_text || '© 2024 Fitness ProConnect. All rights reserved.',
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details || {
        environment: 'unknown',
        locale: 'en-us',
        time: entry.updated_at,
        user: entry.updated_by
      },
      quick_links: entry.quick_links,
      connect_with_fitness_proconnect: entry.connect_with_fitness_proconnect,
      connect_address: entry.connect_address,
      connect_phone: entry.connect_phone
    }
  }

  /**
   * Transform Contentstack entry to our SessionBookingForm interface
   */
  private transformSessionBookingForm(entry: any): SessionBookingForm {
    return {
      uid: entry.uid,
      title: entry.title,
      _version: entry._version || 1,
      form_title: entry.form_title,
      form_subtitle: entry.form_subtitle,
      step_session_type: entry.step_session_type,
      step_date_and_time: entry.step_date_and_time,
      step_user_info: entry.step_user_info,
      step_summary: entry.step_summary,
      button_previous_text: entry.button_previous_text,
      button_continue_text: entry.button_continue_text,
      button_confirm_text: entry.button_confirm_text,
      button_done_text: entry.button_done_text,
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details || {
        environment: 'unknown',
        locale: 'en-us',
        time: entry.updated_at,
        user: entry.updated_by
      }
    }
  }

  /**
   * Transform Contentstack entry to our TrainerAvailability interface
   */
  private transformTrainerAvailability(entry: any): TrainerAvailability {
    return {
      uid: entry.uid,
      title: entry.title,
      trainer: entry.trainer || [],
      dates: entry.dates || [],
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details || {
        environment: 'unknown',
        locale: 'en-us',
        time: entry.updated_at,
        user: entry.updated_by
      }
    }
  }

  private transformFitnessContent(entry: any): FitnessContent {
    return {
      uid: entry.uid,
      title: entry.title,
      url: entry.url,
      meta_description: entry.meta_description,
      featured_image: entry.featured_image,
      author_trainer: entry.author_trainer || [],
      content_categories: entry.content_categories || [],
      fitness_specialties: entry.fitness_specialties || [],
      difficulty_level: entry.difficulty_level || 'All Levels',
      estimated_read_time: entry.estimated_read_time,
      summary_excerpt: entry.summary_excerpt || '',
      article_content: entry.article_content || '',
      key_takeaways: entry.key_takeaways || [],
      exercise_instructions: entry.exercise_instructions || [],
      nutrition_tips: entry.nutrition_tips || [],
      related_articles: entry.related_articles || [],
      cta_section: entry.cta_section,
      seo_keywords: entry.seo_keywords || [],
      publication_status: entry.publication_status || 'Draft',
      is_featured: entry.is_featured || false,
      is_premium: entry.is_premium || false,
      publish_date: entry.publish_date,
      content_views: entry.content_views || 0,
      content_rating: entry.content_rating || 0,
      created_at: entry.created_at,
      updated_at: entry.updated_at,
      created_by: entry.created_by,
      updated_by: entry.updated_by,
      publish_details: entry.publish_details || {
        environment: 'unknown',
        locale: 'en-us',
        time: entry.updated_at,
        user: entry.updated_by
      }
    }
  }

  // ===== FITNESS CONTENT METHODS =====

  /**
   * Get fitness content with pagination and filtering
   */
  async getFitnessContent(query?: Partial<ContentstackQuery>): Promise<any> {
    try {
      // Create base query for counting total entries (without limit/skip)
      const countQuery = this.createQuery('fitness_content')
        .where('publication_status', 'Published')

      // Create query for fetching entries (with limit/skip)
      const entriesQuery = this.createQuery('fitness_content')
        .includeReference(['author_trainer', 'related_articles'])
        .where('publication_status', 'Published')
        .descending('publish_date')

      // Apply where filters to both queries
      if (query?.where) {
        Object.keys(query.where).forEach(key => {
          countQuery.where(key, query.where![key])
          entriesQuery.where(key, query.where![key])
        })
      }

      // Apply pagination only to entries query
      if (query?.limit) {
        entriesQuery.limit(query.limit)
      }

      if (query?.skip) {
        entriesQuery.skip(query.skip)
      }

      // Execute both queries
      const [entriesResult, countResult] = await Promise.all([
        this.executeQuery(entriesQuery, this.transformFitnessContent.bind(this)),
        this.executeQuery(countQuery) // No transform needed for count
      ])
      

      
      return {
        entries: entriesResult.entries,
        count: countResult.count, // Use total count from separate query
        skip: query?.skip || 0,
        limit: query?.limit || 10
      }
    } catch (error) {
      console.error('Error fetching fitness content:', error)
      throw new Error('Failed to fetch fitness content')
    }
  }

  /**
   * Get fitness content by URL slug
   */
  async getFitnessContentBySlug(slug: string): Promise<FitnessContent> {
    try {
      const response = await this.stack.ContentType('fitness_content').Query()
        .includeReference(['author_trainer', 'related_articles'])
        .where('url', slug)
        .toJSON()
        .find()

      const entries = response[0] || []
      if (entries.length === 0) {
        throw new Error('Fitness content not found')
      }

      return this.transformFitnessContent(entries[0]) as FitnessContent
    } catch (error) {
      console.error('Error fetching fitness content by slug:', error)
      throw error instanceof Error ? error : new Error('Failed to fetch fitness content')
    }
  }

  /**
   * Get featured fitness content
   */
  async getFeaturedFitnessContent(): Promise<FitnessContent[]> {
    try {
      const response = await this.stack.ContentType('fitness_content').Query()
        .includeReference(['author_trainer'])
        .where('is_featured', true)
        .where('publication_status', 'Published')
        .descending('publish_date')
        .limit(6)
        .toJSON()
        .find()

      const entries = response[0] || []
      return entries.map((entry: any) => this.transformFitnessContent(entry))
    } catch (error) {
      console.error('Error fetching featured fitness content:', error)
      return []
    }
  }

  /**
   * Get fitness content by category
   */
  async getFitnessContentByCategory(category: string): Promise<FitnessContent[]> {
    try {
      const response = await this.stack.ContentType('fitness_content').Query()
        .includeReference(['author_trainer'])
        .where('content_categories', category)
        .where('publication_status', 'Published')
        .descending('publish_date')
        .toJSON()
        .find()

      const entries = response[0] || []
      return entries.map((entry: any) => this.transformFitnessContent(entry))
    } catch (error) {
      console.error('Error fetching fitness content by category:', error)
      return []
    }
  }

  /**
   * Get fitness content by trainer
   */
  async getFitnessContentByTrainer(trainerId: string): Promise<FitnessContent[]> {
    try {
      const response = await this.stack.ContentType('fitness_content').Query()
        .includeReference(['author_trainer'])
        .where('author_trainer', trainerId)
        .where('publication_status', 'Published')
        .descending('publish_date')
        .toJSON()
        .find()

      const entries = response[0] || []
      return entries.map((entry: any) => this.transformFitnessContent(entry))
    } catch (error) {
      console.error('Error fetching fitness content by trainer:', error)
      return []
    }
  }

  /**
   * Get fitness content page configuration
   */
  async getFitnessContentPage(): Promise<FitnessContentPage> {
    try {
      const response = await this.stack.ContentType('fitness_content_page').Query()
        .includeReference(['featured_content_section.featured_articles'])
        .toJSON()
        .find()

      const entries = response[0] || []
      if (entries.length === 0) {
        // Return default page structure if not found
        return {
          uid: 'default',
          title: 'Fitness Content',
          page_title: 'Expert Fitness Content & Articles',
          meta_description: 'Discover expert fitness advice, workout routines, and wellness tips from certified trainers.',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          created_by: 'system',
          updated_by: 'system',
          publish_details: {
            environment: 'development',
            locale: 'en-us',
            time: new Date().toISOString(),
            user: 'system'
          }
        }
      }

      return entries[0] as FitnessContentPage
    } catch (error) {
      console.error('Error fetching fitness content page:', error)
      throw new Error('Failed to fetch fitness content page')
    }
  }

  /**
   * Search fitness content
   */
  async searchFitnessContent(searchQuery: string): Promise<FitnessContent[]> {
    try {
      const response = await this.stack.ContentType('fitness_content').Query()
        .includeReference(['author_trainer'])
        .search(searchQuery)
        .where('publication_status', 'Published')
        .descending('content_rating')
        .limit(20)
        .toJSON()
        .find()

      const entries = response[0] || []
      return entries.map((entry: any) => this.transformFitnessContent(entry))
    } catch (error) {
      console.error('Error searching fitness content:', error)
      return []
    }
  }

  /**
   * Increment content views (for analytics)
   */
  async incrementContentViews(contentId: string): Promise<void> {
    try {
      // This would typically be handled by a serverless function or webhook
      // For now, we'll just log the view
      console.log(`Content view tracked: ${contentId}`)
      
      // In a real implementation, you might:
      // 1. Send to analytics service
      // 2. Update view count in Contentstack
      // 3. Store in separate analytics database
    } catch (error) {
      console.error('Error tracking content view:', error)
    }
  }

  /**
   * Rate fitness content
   */
  async rateFitnessContent(contentId: string, rating: number): Promise<void> {
    try {
      // This would typically be handled by a serverless function or webhook
      // For now, we'll just log the rating
      console.log(`Content rating tracked: ${contentId} - ${rating} stars`)
      
      // In a real implementation, you might:
      // 1. Store rating in database
      // 2. Calculate average rating
      // 3. Update content entry with new average
    } catch (error) {
      console.error('Error rating content:', error)
    }
  }
}

// Create and export singleton instance
export const contentstackService = new ContentstackService()

// For testing - allow injection of mock service
let mockService: ContentstackService | null = null

export function setMockContentstackService(service: ContentstackService) {
  mockService = service
}

export function getContentstackService(): ContentstackService {
  return mockService || contentstackService
} 