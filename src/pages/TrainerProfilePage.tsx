import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { contentstackService } from '../services/contentstack.service'
import { personalizeService } from '../services/personalize.service'
import { Trainer } from '../types/contentstack'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import BookSession from '../components/BookSession'
import { usePersonalize } from '../hooks/usePersonalize'
import { lyticsService } from '../services/lytics.service'

interface TrainerProfileState {
  trainer: Trainer | null
  loading: boolean
  error: string | null
  showBookingModal: boolean
  recommendedTrainers: Trainer[]
  loadingRecommendations: boolean
}

export const TrainerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [state, setState] = useState<TrainerProfileState>({
    trainer: null,
    loading: true,
    error: null,
    showBookingModal: false,
    recommendedTrainers: [],
    loadingRecommendations: false
  })

  // Initialize personalization
  const { trackCustomEvent } = usePersonalize({
    userAttributes: {
      page: 'trainer-profile',
      viewingTrainer: id
    }
  })

    // Load personalized trainer recommendations using proper entry variants
  const loadPersonalizedRecommendations = async (currentTrainer: Trainer) => {
    try {
      setState(prev => ({ ...prev, loadingRecommendations: true }))

      // Get variant aliases from Personalize SDK
      const variantAliases = personalizeService.getVariantAliases()
      console.log('🎯 Loading recommendations with variant aliases:', variantAliases)
      
      let recommendedTrainers: Trainer[] = []
      
      // Use the NEW trainer recommendations system with proper entry variants
      const recommendationsEntry = await contentstackService.getTrainerRecommendations(variantAliases)
      
      if (recommendationsEntry && recommendationsEntry.recommended_trainers.length > 0) {
        console.log('✅ Successfully loaded personalized recommendations from entry variants')
        console.log('📊 Recommendations entry:', recommendationsEntry.title)
        console.log('🎯 Target audience:', recommendationsEntry.target_audience)
        
        // Filter out the current trainer and take up to 3 recommendations
        recommendedTrainers = recommendationsEntry.recommended_trainers
          .filter(t => t.uid !== currentTrainer.uid)
          .slice(0, 3)
          
        console.log('✅ Final recommendations count:', recommendedTrainers.length)
      } else {
        console.log('⚠️ No personalized recommendations found, using fallback')
        
        // Fallback: Get all trainers (base entries)
        const allTrainers = await contentstackService.getTrainers({ limit: 10 })
        recommendedTrainers = allTrainers.entries
          .filter(t => t.uid !== currentTrainer.uid)
          .sort((a, b) => (b.rating || 0) - (a.rating || 0))
          .slice(0, 3)
        
        console.log('⚠️ Loaded fallback recommendations:', recommendedTrainers.length)
      }

      setState(prev => ({
        ...prev,
        recommendedTrainers,
        loadingRecommendations: false
      }))

      // Track recommendation view
      await trackCustomEvent('trainer_recommendations_viewed')
      
    } catch (error) {
      console.error('❌ Error loading recommendations:', error)
      setState(prev => ({ 
        ...prev, 
        loadingRecommendations: false,
        recommendedTrainers: [] // Clear recommendations on error
      }))
    }
  }

  useEffect(() => {
    const loadTrainer = async () => {
      if (!id) return

      try {
        setState(prev => ({ ...prev, loading: true, error: null }))
        
        // For now, we'll find the trainer from our mock data
        const trainersResponse = await contentstackService.getTrainers({
          content_type: 'trainer',
          environment: 'development',
          limit: 50
        })
        
        const trainer = trainersResponse.entries.find(t => t.uid === id)
        if (!trainer) {
          throw new Error('Trainer not found')
        }

        setState(prev => ({
          ...prev,
          trainer,
          loading: false
        }))

        // Track trainer profile view in Lytics
        lyticsService.trackTrainerInteraction(id, 'view', {
          trainerName: trainer.name,
          specialties: trainer.specialities,
          rating: trainer.rating,
          price: trainer.per_session_price
        })

        // Track trainer specialty interest for personalization
        if (trainer.specialities && trainer.specialities.length > 0) {
          await personalizeService.trackTrainerSpecialtyInterest(trainer.specialities[0])
        }



        // Load personalized recommendations
        loadPersonalizedRecommendations(trainer)
      } catch (error) {
        console.error('Error loading trainer:', error)
        setState(prev => ({
          ...prev,
          error: 'Trainer not found. Please try again.',
          loading: false
        }))
      }
    }

    loadTrainer()
  }, [id])

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Icon
        key={i}
        name={i < Math.floor(rating) ? 'star-filled' : 'star-outline'}
        className={`w-5 h-5 ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`}
      />
    ))
  }

  const handleBookSession = () => {
    setState(prev => ({ ...prev, showBookingModal: true }))
  }

  if (state.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading trainer profile...</p>
        </div>
      </div>
    )
  }

  if (state.error || !state.trainer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Icon name="alert-circle" className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{state.error}</p>
          <Button href="/find-trainer">Back to Find Trainer</Button>
        </div>
      </div>
    )
  }

  const { trainer } = state

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm text-gray-500">
            <Link to="/find-trainer" className="hover:text-blue-600">Find a Trainer</Link>
            <span>/</span>
            <span className="text-gray-900">{trainer.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Trainer Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-8">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Trainer Photo */}
                <div className="flex-shrink-0">
                  <img
                    src={trainer.profile_photo?.url || '/placeholder-trainer.jpg'}
                    alt={trainer.name}
                    className="w-48 h-48 rounded-full object-cover border-4 border-blue-100"
                  />
                </div>

                {/* Trainer Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900 mb-2">{trainer.name}</h1>
                      <p className="text-lg text-gray-600 mb-4">{trainer.professional_title}</p>

                      {/* Rating */}
                      <div className="flex items-center mb-6">
                        <div className="flex items-center mr-3">
                          {renderStars(trainer.rating)}
                        </div>
                        <span className="text-lg font-semibold text-gray-900">{trainer.rating}</span>
                        <span className="text-gray-500 ml-2">({trainer.review_count} reviews)</span>
                      </div>
                    </div>

                    {/* Social Media */}
                    <div className="flex items-center space-x-3">
                      {trainer.social_media?.instagram && (
                        <a href={`https://instagram.com/${trainer.social_media.instagram.replace('@', '')}`} 
                           target="_blank" rel="noopener noreferrer"
                           className="text-gray-400 hover:text-pink-500">
                          <Icon name="instagram" className="w-6 h-6" />
                        </a>
                      )}
                      {trainer.social_media?.facebook && (
                        <a href={trainer.social_media.facebook} 
                           target="_blank" rel="noopener noreferrer"
                           className="text-gray-400 hover:text-blue-600">
                          <Icon name="facebook" className="w-6 h-6" />
                        </a>
                      )}
                      {trainer.social_media?.website && (
                        <a href={trainer.social_media.website} 
                           target="_blank" rel="noopener noreferrer"
                           className="text-gray-400 hover:text-red-500">
                          <Icon name="globe" className="w-6 h-6" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="text-gray-700 leading-relaxed mb-6">
                    {trainer.bio}
                  </p>

                  {/* Experience */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Experience</h3>
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                      <div className="flex items-center mb-2">
                        <span className="font-semibold text-blue-800">
                          {trainer.experience_years} {trainer.experience_years === 1 ? 'year' : 'years'} of experience
                        </span>
                      </div>
                      {trainer.experience_description && (
                        <p className="text-blue-700 text-sm leading-relaxed">
                          {trainer.experience_description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Certifications & Specializations */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Certifications & Specializations</h3>
                    <div className="flex flex-wrap gap-2">
                      {trainer.certifications.map((cert, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full"
                        >
                          {cert}
                        </span>
                      ))}
                      {trainer.specialities.map((specialty, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Training Programs */}
            {trainer.programs_offered && trainer.programs_offered.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-8 mt-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Training Programs</h2>
                <div className="grid grid-cols-1 gap-6">
                  {trainer.programs_offered.map((program, index) => (
                    <div key={program._metadata?.uid || index} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      {program.program_image && (
                        <img
                          src={program.program_image.url}
                          alt={program.program_name}
                          className="w-full h-48 object-cover rounded-lg mb-4"
                        />
                      )}
                      <h3 className="text-xl font-semibold text-gray-900 mb-3">{program.program_name}</h3>
                      <p className="text-gray-600 mb-4 leading-relaxed">
                        {program.program_description}
                      </p>
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <span className="text-sm text-gray-500">Contact trainer for pricing details</span>
                        <Button size="sm" onClick={handleBookSession} className="bg-blue-600 hover:bg-blue-700 text-white">
                          Book Session
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Client Testimonials */}
            {/* <div className="bg-white rounded-lg shadow-sm p-8 mt-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Client Testimonials</h2>
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-6">
                  <div className="flex items-center mb-3">
                    <img
                      src="https://images.unsplash.com/photo-1494790108755-2616b332446c?w=40&h=40&fit=crop&crop=face"
                      alt="Sarah M."
                      className="w-10 h-10 rounded-full mr-3"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">Sarah M.</p>
                      <div className="flex items-center">
                        {renderStars(5)}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-700">
                    "Marcus transformed my approach to fitness. His expertise and motivation helped me achieve goals I never thought possible. Highly recommend!"
                  </p>
                </div>
                <div>
                  <div className="flex items-center mb-3">
                    <img
                      src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
                      alt="David L."
                      className="w-10 h-10 rounded-full mr-3"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">David L.</p>
                      <div className="flex items-center">
                        {renderStars(5)}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-700">
                    "Professional, knowledgeable, and results-driven. Marcus helped me build strength safely and effectively. Worth every penny!"
                  </p>
                </div>
              </div>
            </div> */}
          </div>

          {/* Right Column - Booking Panel & Recommendations */}
          <div className="lg:col-span-1 space-y-6">
            {/* Booking Panel */}
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-blue-600">${trainer.per_session_price}</div>
                <div className="text-gray-500">per session</div>
              </div>

              {/* Availability */}
              {/* <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Availability</h3>
                <div className="space-y-2 text-sm">
                  {Object.entries(trainer.availability).map(([day, times]) => (
                    <div key={day} className="flex justify-between">
                      <span className="capitalize font-medium">{day}</span>
                      <span className="text-gray-600">
                        {times && times.length > 0 ? `${times[0]} - ${times[times.length - 1]}` : 'Closed'}
                      </span>
                    </div>
                  ))}
                </div>
              </div> */}

              {/* Location */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Location</h3>
                <div className="flex items-center text-gray-600">
                  <Icon name="map-pin" className="w-4 h-4 mr-2" />
                  <span>{trainer.location.city}, {trainer.location.state}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleBookSession}
                >
                  Book Session
                </Button>
              </div>
            </div>

            {/* Personalized Recommendations */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                {(() => {
                  const variant = personalizeService.getTrainerRecommendationVariant()
                  
                  if (variant === '1') return 'More Yoga Specialists'
                  if (variant === '2') return 'More Strength Experts' 
                  if (variant === '3') return 'More Cardio/HIIT Specialists'
                  return 'You Might Also Like'
                })()}
              </h3>
              
              {state.loadingRecommendations ? (
                <div className="flex items-center justify-center py-6">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-sm text-gray-600">Loading...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {state.recommendedTrainers.slice(0, 2).map((recommendedTrainer) => (
                    <Link
                      key={recommendedTrainer.uid}
                      to={`/trainer/${recommendedTrainer.uid}`}
                      className="group block border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                      onClick={() => trackCustomEvent('recommended_trainer_clicked')}
                    >
                      <div className="flex items-center mb-3">
                        <img
                          src={recommendedTrainer.profile_photo?.url}
                          alt={recommendedTrainer.name}
                          className="w-12 h-12 rounded-full object-cover mr-3"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                            {recommendedTrainer.name}
                          </h4>
                          <p className="text-xs text-gray-500 truncate">{recommendedTrainer.professional_title}</p>
                        </div>
                      </div>
                      
                      {/* Rating & Price */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          {renderStars(recommendedTrainer.rating || 0)}
                          <span className="ml-1 text-xs text-gray-600">
                            ({recommendedTrainer.review_count || 0})
                          </span>
                        </div>
                        <div className="text-sm font-bold text-blue-600">
                          ${recommendedTrainer.per_session_price}
                        </div>
                      </div>
                      
                      {/* Specialties */}
                      {recommendedTrainer.specialities && recommendedTrainer.specialities.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {recommendedTrainer.specialities.slice(0, 2).map((specialty, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              {specialty}
                            </span>
                          ))}
                          {recommendedTrainer.specialities.length > 2 && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                              +{recommendedTrainer.specialities.length - 2}
                            </span>
                          )}
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              )}
              
              {!state.loadingRecommendations && state.recommendedTrainers.length === 0 && (
                <div className="text-center py-6 text-gray-500 text-sm">
                  No recommendations available.
                </div>
              )}
            </div>
          </div>
        </div>


      </div>

      {/* Book Session Modal */}
      {state.showBookingModal && (
        <BookSession
          trainer={trainer}
          isModal={true}
          onClose={() => setState(prev => ({ ...prev, showBookingModal: false }))}
          onBookingComplete={(bookingData) => {
            console.log('Booking completed:', bookingData)
            setState(prev => ({ ...prev, showBookingModal: false }))
            // TODO: Handle successful booking (e.g., redirect, show confirmation)
          }}
        />
      )}
    </div>
  )
}

export default TrainerProfilePage 