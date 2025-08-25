// Contentstack Content Types - Based on TRD Requirements
// These interfaces define the shape of content coming from Contentstack

export interface ContentstackAsset {
  uid: string
  url: string
  filename: string
  content_type: string
  file_size: string
  title: string
  description?: string
  created_at: string
  updated_at: string
}

export interface ContentstackEntry {
  uid: string
  title: string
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
}

// Tag Content Type - For categorization and filtering
export interface Tag extends ContentstackEntry {
  name: string
  category: 'specialty' | 'difficulty' | 'type' | 'location'
  description?: string
  color?: string
}

// Trainer Content Type - Core trainer information
export interface Trainer extends ContentstackEntry {
  name: string
  professional_title: string // e.g., "Certified Personal Trainer", "Yoga & Pilates Instructor"
  bio: string
  profile_photo: ContentstackAsset
  email: string
  phone?: string
  specialities: string[]
  certifications: string[]
  experience_years: number
  experience_description?: string
  rating: number
  review_count: number // Number of reviews for display like "(127 reviews)"
  per_session_price: number
  location: {
    city: string
    state: string
    zip_code?: string
    latitude?: number
    longitude?: number
    address?: string // Full street address for in-person sessions
  }
  availability: {
    monday?: string[]
    tuesday?: string[]
    wednesday?: string[]
    thursday?: string[]
    friday?: string[]
    saturday?: string[]
    sunday?: string[]
  }
  session_types: ('in-person' | 'virtual' | 'group')[]
  languages: string[]
  is_featured: boolean
  social_media?: {
    instagram?: string
    facebook?: string
    website?: string
  }
  programs_offered?: {
    program_name: string
    program_description: string
    program_image?: ContentstackAsset
    _metadata?: {
      uid: string
    }
  }[]
}

// Video Content Type - Fitness video content
export interface Video extends ContentstackEntry {
  name: string
  description: string
  thumbnail: ContentstackAsset
  video_url: string
  duration_minutes: number
  difficulty_level: 'beginner' | 'intermediate' | 'advanced'
  category: Tag[]
  instructor?: Trainer
  equipment_needed: string[]
  calories_burned_estimate?: number
  is_featured: boolean
  view_count?: number
}

// Article Content Type - Written fitness content
export interface Article extends ContentstackEntry {
  headline: string
  excerpt: string
  content: any // Rich Text Editor content
  featured_image: ContentstackAsset
  author: Trainer
  tags: Tag[]
  reading_time_minutes: number
  is_featured: boolean
  seo: {
    meta_title?: string
    meta_description?: string
    keywords?: string[]
  }
}

// Testimonial Content Type - User reviews and feedback
export interface Testimonial extends ContentstackEntry {
  client_name: string
  client_photo?: ContentstackAsset
  trainer: Trainer
  rating: number
  review_text: string
  session_type: 'in-person' | 'virtual' | 'group'
  training_duration_months?: number
  is_featured: boolean
  verified: boolean
}

// API Response types from Contentstack
export interface ContentstackResponse<T> {
  entries: T[]
  count: number
  skip: number
  limit: number
}

export interface ContentstackSingleResponse<T> {
  entry: T
}

// Query parameters for Contentstack API
export interface ContentstackQuery {
  content_type: string
  environment: string
  locale?: string
  include_count?: boolean
  skip?: number
  limit?: number
  order_by?: string
  where?: Record<string, any>
  include_fallback?: boolean
  include_embedded_items?: string[]
}

// CTA (Call-to-Action) Content Type
export interface CTA extends ContentstackEntry {
  text: string
  url: string
  style: 'primary' | 'secondary' | 'outline'
  external_link: boolean
}

// Benefit Content Type
export interface Benefit extends ContentstackEntry {
  title: string
  description: string
  icon?: string
  icon_image?: ContentstackAsset
}

// Hero Section Content Type (Singleton) - Updated to match actual Contentstack structure
export interface HeroSection extends ContentstackEntry {
  title: string
  subtitle: string
  hero_image?: ContentstackAsset
  primary_cta_text: string
  primary_cta_url: string
  secondary_cta_text?: string
  secondary_cta_url?: string
  rating?: number
  rating_text?: string
}

// Benefit Section Content Type (for the array structure from Contentstack)
export interface BenefitSection extends ContentstackEntry {
  section_title: string
  section_subtitle?: string
  benefits: Benefit[]
}

// Featured Trainers Section Content Type (for the array structure from Contentstack)
export interface FeaturedTrainersSection extends ContentstackEntry {
  section_title: string
  section_subtitle?: string
  featured_trainers: Trainer[]
}

// Bottom CTA Section Content Type (for the array structure from Contentstack)
export interface BottomCTASection extends ContentstackEntry {
  title: string
  description?: string
  ctas: CTA[]
}

// Updated Home Page Content structure (matching actual Contentstack response)
export interface HomePageContent extends ContentstackEntry {
  page_title: string
  meta_description?: string
  hero_section: HeroSection[]  // Array because Contentstack returns it as array
  benefits_section: BenefitSection[]  // Array because Contentstack returns it as array
  featured_trainers_section: FeaturedTrainersSection[]  // Array because Contentstack returns it as array
  bottom_cta_section: BottomCTASection[]  // Array because Contentstack returns it as array
}

// Error types for Contentstack operations
export interface ContentstackError {
  message: string
  status?: number
  code?: string
  details?: any
}

// Find Trainer Page Content Type (Singleton)
export interface FindTrainerPage extends ContentstackEntry {
  page_title: string
  meta_description?: string
  hero_title: string
  hero_subtitle: string
  search_placeholder: string
  results_text: string // e.g., "Showing {count} trainers"
  sort_options: {
    label: string
    value: string
  }[]
}

// Header Content Type (Singleton) - For managing header navigation and CTAs
export interface HeaderContent extends ContentstackEntry {
  site_title: string
  logo_image?: ContentstackAsset
  navigation_links: {
    label: string
    url: string
    is_external?: boolean
    is_active?: boolean
  }[]
  cta_buttons: {
    label: string
    url: string
    style: 'primary' | 'outline'
    is_external?: boolean
  }[]
  show_user_avatar: boolean
  mobile_menu_enabled: boolean
}

// Footer Content Type (Singleton) - For managing footer content
export interface FooterContent extends ContentstackEntry {
  footer_title: string
  brand_tagline: string
  quick_links: string
  platform_links: {
    label: string
    url: string
    is_external?: boolean
  }[],
  connect_with_fitness_proconnect: string,
  connect_address: string,
  connect_phone: string,
  copyright_text: string
}

// Session Booking Content Type - For storing booking data and automation
export interface SessionBooking extends ContentstackEntry {
  booking_id: string
  trainer: Trainer
  client_info: {
    name: string
    email: string
    phone: string
    goals?: string
    experience?: string
  }
  session_details: {
    session_type: 'in-person' | 'virtual' | 'group'
    date: string
    time: string
    duration: number // in minutes
    price: number
    location?: string
  }
  booking_status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  payment_status: 'pending' | 'paid' | 'refunded'
  notes?: string
  calendar_invite_sent: boolean
  confirmation_email_sent: boolean
  reminder_sent: boolean
  created_by_automation?: boolean
}

// Calendar Event Content Type - For Contentstack automation integration
export interface CalendarEvent extends ContentstackEntry {
  event_id: string
  session_booking: SessionBooking
  event_title: string
  event_description: string
  start_datetime: string
  end_datetime: string
  location: string
  attendees: string[] // email addresses
  meeting_link?: string // for virtual sessions
  calendar_platform: 'google' | 'outlook' | 'ical'
  event_created: boolean
  invites_sent: boolean
}

// Email Template Content Type - For automated emails
export interface EmailTemplate extends ContentstackEntry {
  template_name: string
  template_type: 'booking_confirmation' | 'reminder' | 'cancellation' | 'welcome'
  subject_line: string
  email_body: any // Rich Text Editor content
  variables: string[] // e.g., ['{trainer_name}', '{client_name}', '{session_date}']
  sender_email: string
  sender_name: string
  is_active: boolean
}

// Notification Settings Content Type - For automation configuration
export interface NotificationSettings extends ContentstackEntry {
  setting_name: string
  notification_type: 'email' | 'sms' | 'calendar'
  trigger_event: 'booking_created' | 'session_reminder' | 'session_completed' | 'payment_received'
  timing: {
    send_immediately?: boolean
    delay_hours?: number
    send_before_hours?: number // e.g., 24 hours before session
  }
  template: EmailTemplate
  is_enabled: boolean
}

// Session Booking Form Content Type - For dynamic form labels and options
export interface SessionBookingForm extends ContentstackEntry {
  /** Version */
  _version: number;
  /** Form title */
  form_title?: string;
  /** Form subtitle */
  form_subtitle?: string;
  /** Step session type */
  step_session_type?: {
    /** step label */
    step_label?: string;
    /** session type label */
    session_type_label?: string;
    /** Session duration label */
    session_duration_label?: string;
    /** Session Duration options */
    session_duration_options?: {
      /** Label */
      label?: string;
      /** Value */
      value?: number | null;
    }[];
  };
  /** Step date and time */
  step_date_and_time?: {
    /** step label */
    step_label?: string;
    /** Date */
    date?: string | null;
  }[];
  /** Step user info */
  step_user_info?: {
    /** step label */
    step_label?: string;
    /** Name label */
    name_label?: string;
    /** Email label */
    email_label?: string;
    /** Phone label */
    phone_label?: string;
    /** Fitness experience label */
    fitness_experience_label?: string;
    /** Fitness goals label */
    fitness_goals_label?: string;
    /** Additional notes label */
    additional_notes_label?: string;
    /** Fitness experience options */
    fitness_experience_options?: {
      /** Option name */
      option_name?: string;
    }[];
  };
  /** Step summary */
  step_summary?: {
    /** Step label */
    step_label?: string;
    /** Trainer label */
    trainer_label?: string;
    /** Session type label */
    session_type_label?: string;
    /** Date and type lable */
    date_and_type_lable?: string;
    /** Duration label */
    duration_label?: string;
  };
  /** Button Previous text */
  button_previous_text?: string;
  /** button continue text */
  button_continue_text?: string;
  /** Button confirm text */
  button_confirm_text?: string;
  /** Button done text */
  button_done_text?: string;
}

// Trainer Availability Content Type - For dynamic trainer scheduling
export interface TrainerAvailability extends ContentstackEntry {
  /** Trainer reference */
  trainer: {
    uid: string;
    _content_type_uid: string;
  }[];
  /** Available dates and times */
  dates: {
    /** Date and time in ISO format */
    date: string;
    /** Metadata */
    _metadata: {
      uid: string;
    };
  }[];
}

// Service layer types
export interface ContentstackService {
  getFeaturedTrainers(): Promise<Trainer[]>
  getTrainers(query?: Partial<ContentstackQuery>, searchQuery?: string, variantAliases?: string[]): Promise<ContentstackResponse<Trainer>>
  getTrainerById(uid: string): Promise<Trainer>
  
  // Trainer Recommendations Methods - Using proper entry variants
  getTrainerRecommendations(variantAliases?: string[]): Promise<TrainerRecommendations | null>
  getFeaturedVideos(): Promise<Video[]>
  getVideos(query?: Partial<ContentstackQuery>): Promise<ContentstackResponse<Video>>
  getArticles(query?: Partial<ContentstackQuery>): Promise<ContentstackResponse<Article>>
  getTestimonials(query?: Partial<ContentstackQuery>): Promise<ContentstackResponse<Testimonial>>
  getTags(category?: Tag['category']): Promise<Tag[]>
  getHomePageContent(): Promise<HomePageContent>
  getFindTrainerPageContent(): Promise<FindTrainerPage>
  getHeaderContent(): Promise<HeaderContent>
  getFooterContent(): Promise<FooterContent>
  getSessionBookingFormContent(): Promise<SessionBookingForm>
  getTrainerAvailability(trainerId: string): Promise<TrainerAvailability | null>
  
  // Fitness Content Methods
  getFitnessContent(query?: Partial<ContentstackQuery>): Promise<any>
  getFitnessContentBySlug(slug: string): Promise<FitnessContent>
  getFeaturedFitnessContent(): Promise<FitnessContent[]>
  getFitnessContentByCategory(category: string): Promise<FitnessContent[]>
  getFitnessContentByTrainer(trainerId: string): Promise<FitnessContent[]>
  getFitnessContentPage(): Promise<FitnessContentPage>
  searchFitnessContent(searchQuery: string): Promise<FitnessContent[]>
  incrementContentViews(contentId: string): Promise<void>
  rateFitnessContent(contentId: string, rating: number): Promise<void>
  
  // Session Booking Methods
  createSessionBooking(bookingData: Omit<SessionBooking, keyof ContentstackEntry>): Promise<SessionBooking>
  getSessionBookings(query?: Partial<ContentstackQuery>): Promise<ContentstackResponse<SessionBooking>>
  updateSessionBooking(uid: string, updates: Partial<SessionBooking>): Promise<SessionBooking>
  
  // Calendar and Email Automation
  createCalendarEvent(eventData: Omit<CalendarEvent, keyof ContentstackEntry>): Promise<CalendarEvent>
  sendBookingConfirmation(booking: SessionBooking): Promise<boolean>
  sendSessionReminder(booking: SessionBooking): Promise<boolean>
}

// Fitness Content Types
export interface ExerciseInstruction {
  exercise_name: string
  instructions: string
  sets?: number
  reps?: string
  duration?: string
  rest_period?: string
  exercise_media?: {
    url: string
    filename: string
    title?: string
  }
}

export interface NutritionTip {
  tip_title: string
  tip_content: string
}

export interface CTASection {
  cta_title?: string
  cta_description?: string
  cta_button_text?: string
  cta_button_url?: string
}

export interface FitnessContent extends ContentstackEntry {
  title: string
  url: string
  meta_description?: string
  featured_image?: {
    url: string
    filename: string
    title?: string
  }
  author_trainer: Trainer[]
  content_categories: string[]
  fitness_specialties?: string[]
  difficulty_level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels'
  estimated_read_time?: number
  summary_excerpt: string
  article_content: string
  key_takeaways?: string[]
  exercise_instructions?: ExerciseInstruction[]
  nutrition_tips?: NutritionTip[]
  related_articles?: FitnessContent[]
  cta_section?: CTASection
  seo_keywords?: string[]
  publication_status: 'Draft' | 'Review' | 'Published' | 'Archived'
  is_featured?: boolean
  is_premium?: boolean
  publish_date?: string
  content_views?: number
  content_rating?: number
}

// Fitness Content Page (for UI)
export interface FitnessContentPage extends ContentstackEntry {
  page_title: string
  meta_description?: string
  hero_section?: {
    title: string
    subtitle?: string
    background_image?: {
      url: string
      filename: string
    }
  }
  featured_content_section?: {
    section_title: string
    section_subtitle?: string
    featured_articles: FitnessContent[]
  }
  categories_section?: {
    section_title: string
    section_subtitle?: string
    categories: Array<{
      name: string
      description?: string
      icon?: string
      color?: string
    }>
  }
}

// Trainer Recommendations Content Type - For personalized trainer recommendations
// This entry will have variants, each showing different trainers based on user's journey/interests
export interface TrainerRecommendations extends ContentstackEntry {
  title: string
  subtitle?: string
  recommended_trainers: Trainer[]
  target_audience?: string // e.g., "yoga_enthusiasts", "strength_training", "cardio_focused"
  priority?: number
}

// Loading and error states
export interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: ContentstackError | null
}

export type TrainersState = AsyncState<Trainer[]>
export type VideosState = AsyncState<Video[]>
export type ArticlesState = AsyncState<Article[]>
export type HomePageState = AsyncState<HomePageContent> 