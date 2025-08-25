import React, { useState, useEffect } from 'react'
import { contentstackService } from '../services/contentstack.service'
import { HomePageContent, Benefit, Trainer, CTA, FitnessContent } from '../types/contentstack'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import { usePersonalize } from '../hooks/usePersonalize'

interface HomePageState {
  homePageContent: HomePageContent | null
  loading: boolean
  error: string | null
}

const HomePage: React.FC = () => {
  const [state, setState] = useState<HomePageState>({
    homePageContent: null,
    loading: true,
    error: null
  })

  // Initialize Personalize with user attributes
  const { 
    trackCustomEvent 
  } = usePersonalize({
    userAttributes: {
      page: 'home',
      userType: 'visitor'
      // Remove timestamp to prevent repeated calls
    }
  })

  useEffect(() => {
    const fetchContent = async () => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }))
        const content = await contentstackService.getHomePageContent()
        setState(prev => ({ ...prev, homePageContent: content, loading: false }))
        
        // Track page view event
        await trackCustomEvent('trainer_profile_view')
      } catch (error) {
        console.error('Error fetching homepage content:', error)
        setState(prev => ({ 
          ...prev, 
          loading: false, 
          error: 'Failed to load homepage content. Please try again later.' 
        }))
      }
    }

    fetchContent()
  }, [])

  if (state.loading) {
    return <LoadingState />
  }

  if (state.error) {
    return <ErrorState error={state.error} />
  }

  if (!state.homePageContent) {
    return <ErrorState error="No content available" />
  }

  const { homePageContent } = state
  
  // Use service helper methods to safely access array sections
  const heroSection = contentstackService.getHeroSection(homePageContent)
  const benefitsSection = contentstackService.getBenefitsSection(homePageContent)

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      {heroSection && (
        <HeroSection 
          heroData={heroSection}
          rating={heroSection.rating || 4.9}
          ratingText={heroSection.rating_text || "4.9/5 Rating"}
        />
      )}

      {/* Personalized Content Examples */}

      {/* Featured Trainers Section */}
      <FeaturedTrainersSection 
        title={homePageContent.featured_trainers_section[0].section_title}
        subtitle={homePageContent.featured_trainers_section[0].section_subtitle}
        trainers={homePageContent.featured_trainers_section[0].featured_trainers}
      />

      {/* Benefits Section */}
      {benefitsSection && (
        <BenefitsSection 
          title={benefitsSection.section_title}
          subtitle={benefitsSection.section_subtitle}
          benefits={benefitsSection.benefits}
        />
      )}

      {/* Fitness Content Preview Section */}
      <FitnessContentPreview />

      {/* Bottom CTA Section */}
      <BottomCTASection 
        title={homePageContent.bottom_cta_section[0].title}
        description={homePageContent.bottom_cta_section[0].description}
        ctas={homePageContent.bottom_cta_section[0].ctas}
      />
    </div>
  )
}

// Hero Section Component
const HeroSection: React.FC<{
  heroData: any
  rating: number
  ratingText: string
}> = ({ heroData }) => {
  return (
    <section className="relative  min-h-screen flex items-center bg-gray-50">
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Content Side */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                {heroData.title_line_1}{' '}
                <span className="text-blue-500">{heroData.title_line_2}</span>{' '}
                {heroData.title_line_3}
              </h1>
              <p className="text-lg md:text-xl text-gray-600 max-w-2xl">
                {heroData?.subtitle}
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                variant="primary" 
                size="lg"
                href={heroData?.primary_cta_url || "/find-trainer"}
                className="flex items-center"
              >
                {heroData?.primary_cta_text || "Find Your Trainer"}
                <Icon name="arrow-right" size="sm" className="ml-2" />
              </Button>
            </div>

          </div>

          {/* Image Side */}
          <div className="relative">
            <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden">
              {/* Placeholder for hero image - you'll replace this with actual Contentstack image */}
              <div className="aspect-[4/3] bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <img src={heroData?.hero_image?.url} alt={heroData?.hero_image?.title} className="w-full h-full object-cover" />
              </div>
            </div>
            
          </div>
        </div>
      </div>
    </section>
  )
}

// Benefits Section Component
const BenefitsSection: React.FC<{
  title: string
  subtitle?: string
  benefits: Benefit[]
}> = ({ title, subtitle, benefits }) => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {title}
          </h2>
          {subtitle && (
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => (
            <BenefitCard key={benefit.uid || index} benefit={benefit} />
          ))}
        </div>
      </div>
    </section>
  )
}

// Benefit Card Component
const BenefitCard: React.FC<{ benefit: Benefit }> = ({ benefit }) => {
  return (
    <div className="text-center p-8 rounded-xl hover:shadow-lg transition-shadow duration-300 border border-gray-200 ">
      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Icon 
          name={benefit.icon || 'check-circle'} 
          size="lg" 
          color="#3B82F6" 
        />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-4">
        {benefit.title}
      </h3>
      <p className="text-gray-600 leading-relaxed">
        {benefit.description}
      </p>
    </div>
  )
}

// Featured Trainers Section Component  
const FeaturedTrainersSection: React.FC<{
  title: string
  subtitle?: string
  trainers: Trainer[]
}> = ({ title, subtitle, trainers }) => {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {title}
          </h2>
          {subtitle && (
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {trainers.slice(0, 3).map((trainer, index) => (
            <TrainerCard key={trainer.uid || index} trainer={trainer} />
          ))}
        </div>
      </div>
    </section>
  )
}

// Trainer Card Component
const TrainerCard: React.FC<{ trainer: Trainer }> = ({ trainer }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Profile Image Placeholder */}
      <div className="aspect-square bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
        <img src={trainer.profile_photo?.url} alt={trainer.profile_photo?.title} className="w-full h-full object-cover" />
      </div>

      <div className="p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {trainer.name}
        </h3>
        <p className="text-blue-600 font-medium mb-3">
          {trainer.specialities.map((speciality) => speciality).join(', ') || 'Fitness Specialist'}
        </p>
        
        {/* Rating */}
        <div className="flex items-center space-x-2 mb-4">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <Icon 
                key={i} 
                name="star" 
                size="sm" 
                color={i < Math.floor(trainer.rating) ? "#FCD34D" : "#E5E7EB"} 
              />
            ))}
          </div>
          <span className="text-sm text-gray-600">
            {trainer.rating} ({trainer.experience_years}+ years)
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-6 line-clamp-3">
          {trainer.bio || "Certified personal trainer specializing in personalized fitness programs."}
        </p>

        <Button href={`/trainer/${trainer.uid}`} variant="primary" size="sm" className="w-full">
          View Profile
        </Button>
      </div>
    </div>
  )
}

// Bottom CTA Section Component
const BottomCTASection: React.FC<{
  title: string
  description?: string
  ctas: CTA[]
}> = ({ title, description, ctas }) => {
  return (
    <section className="py-20 bg-blue-600">
      <div className="container mx-auto px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            {title}
          </h2>
          {description && (
            <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
              {description}
            </p>
          )}
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {ctas.map((cta, index) => (
              <Button
                key={cta.uid || index}
                variant={cta.style}
                size="md"
                href={cta.url}
                external={cta.external_link}
                className={cta.style === 'outline' ? '!border-white !text-white !hover:bg-white !hover:text-blue-600' : ''}
              >
                {cta.text}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// Loading State Component
const LoadingState: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading...</h2>
        <p className="text-gray-600">Fetching your fitness content</p>
      </div>
    </div>
  )
}

// Error State Component  
const ErrorState: React.FC<{ error: string }> = ({ error }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md mx-auto px-6">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Oops! Something went wrong</h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <Button variant="primary" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    </div>
  )
}

// Fitness Content Preview Section Component
const FitnessContentPreview: React.FC = () => {
  const [featuredArticles, setFeaturedArticles] = useState<FitnessContent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadFeaturedContent = async () => {
      try {
        const articles = await contentstackService.getFeaturedFitnessContent()
        setFeaturedArticles(articles.slice(0, 3)) // Show only first 3
        setLoading(false)
      } catch (error) {
        console.error('Error loading featured articles:', error)
        setLoading(false)
      }
    }

    loadFeaturedContent()
  }, [])

  if (loading) {
    return (
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gray-50 rounded-lg">
                <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                <div className="p-6">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-full mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded w-24"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (featuredArticles.length === 0) {
    return null
  }

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Expert Fitness Content
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Get the latest fitness tips, workout guides, and wellness advice from our certified trainers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {featuredArticles.map((article) => (
            <div key={article.uid} className="bg-gray-50 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300">
              {article.featured_image && (
                <img
                  src={article.featured_image.url}
                  alt={article.title}
                  className="w-full h-48 object-cover"
                />
              )}
              <div className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                    {article.difficulty_level}
                  </span>
                  {article.content_categories?.[0] && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                      {article.content_categories[0]}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-2">
                  {article.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {article.summary_excerpt}
                </p>
                <Button 
                  href={`/fitness-content/${article.url}`} 
                  variant="outline" 
                  size="sm"
                >
                  Read More
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button href="/fitness-content" variant="primary" size="lg">
            Browse All Articles
            <Icon name="arrow-right" size="sm" className="ml-2" />
          </Button>
        </div>
      </div>
    </section>
  )
}

export default HomePage 