import React, { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { contentstackService } from '../services/contentstack.service'
import { lyticsService } from '../services/lytics.service'
import { personalizeService } from '../services/personalize.service'
import { FitnessContent } from '../types/contentstack'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'

interface FitnessArticleState {
  article: FitnessContent | null
  relatedArticles: FitnessContent[]
  loading: boolean
  error: string | null
}

const FitnessArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const [state, setState] = useState<FitnessArticleState>({
    article: null,
    relatedArticles: [],
    loading: true,
    error: null
  })

  // Tracking refs
  const startTime = useRef<number>(Date.now())
  const maxScrollDepth = useRef<number>(0)
  const hasTrackedView = useRef<boolean>(false)

  useEffect(() => {
    if (slug) {
      loadArticle(slug)
    }
  }, [slug])

  // Track scroll depth and time spent
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const scrollDepth = Math.round((scrollTop / docHeight) * 100)
      
      if (scrollDepth > maxScrollDepth.current) {
        maxScrollDepth.current = scrollDepth
      }
    }

    const handleBeforeUnload = () => {
      if (state.article && hasTrackedView.current) {
        const timeSpent = Math.round((Date.now() - startTime.current) / 1000)
        
        // Track engagement on page leave
        lyticsService.trackContentEngagement(state.article.uid, {
          timeSpent,
          scrollDepth: maxScrollDepth.current,
          completed: maxScrollDepth.current >= 80
        })
      }
    }

    window.addEventListener('scroll', handleScroll)
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      handleBeforeUnload() // Track on component unmount too
    }
  }, [state.article])

  // Track initial content view
  useEffect(() => {
    if (state.article && !hasTrackedView.current) {
      hasTrackedView.current = true
      
      // Track content view in Lytics
      lyticsService.trackContentView(state.article.uid, 'article', {
        title: state.article.title,
        category: state.article.content_categories?.[0],
        difficulty: state.article.difficulty_level,
        author: state.article.author_trainer?.[0]?.name,
        readTime: state.article.estimated_read_time || getReadingTime(state.article.article_content),
        tags: state.article.content_categories
      })

      // Update user preferences in Personalize based on content interaction
      if (state.article.content_categories && state.article.content_categories.length > 0) {
        personalizeService.setUserAttributes({
          lastViewedCategory: state.article.content_categories[0],
          lastViewedDifficulty: state.article.difficulty_level,
          contentInteractionTime: new Date().toISOString()
        })
      }
    }
  }, [state.article])

  const loadArticle = async (articleSlug: string) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))
      
      // Load the main article
      const article = await contentstackService.getFitnessContentBySlug(articleSlug)
      
      // Load related articles (by category)
      let related: FitnessContent[] = []
      if (article.content_categories && article.content_categories.length > 0) {
        const response = await contentstackService.getFitnessContentByCategory(article.content_categories[0])
        related = response.filter(a => a.uid !== article.uid).slice(0, 3)
      }

      // Increment view count
      try {
        await contentstackService.incrementContentViews(article.uid)
      } catch (viewError) {
        console.warn('Failed to increment view count:', viewError)
      }

      setState(prev => ({
        ...prev,
        article,
        relatedArticles: related,
        loading: false
      }))
    } catch (error) {
      console.error('Error loading article:', error)
      setState(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to load article'
      }))
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getReadingTime = (content: string) => {
    const wordsPerMinute = 200
    const wordCount = content.replace(/<[^>]*>/g, '').split(/\s+/).length
    return Math.ceil(wordCount / wordsPerMinute)
  }

  const handleTrainerBooking = (trainerId: string) => {
    // Track trainer interaction
    if (state.article?.author_trainer?.[0]) {
      const trainer = state.article.author_trainer[0]
      lyticsService.trackTrainerInteraction(trainerId, 'book_session', {
        trainerName: trainer.name,
        specialties: trainer.specialities,
        rating: trainer.rating,
        price: trainer.per_session_price
      })
    }
    
    // Navigate to trainer profile
    window.location.href = `/trainer/${trainerId}`
  }

  const handleTrainerProfileView = (trainerId: string) => {
    // Track trainer profile view
    if (state.article?.author_trainer?.[0]) {
      const trainer = state.article.author_trainer[0]
      lyticsService.trackTrainerInteraction(trainerId, 'view', {
        trainerName: trainer.name,
        specialties: trainer.specialities,
        rating: trainer.rating,
        price: trainer.per_session_price
      })
    }
  }

  const handleRelatedArticleClick = (article: FitnessContent, position: number) => {
    // Track recommendation click
    lyticsService.trackRecommendation(article.uid, 'clicked', {
      recommendationType: 'related',
      position: position,
      source: 'article_page'
    })
  }

  if (state.loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="h-64 bg-gray-200 rounded mb-8"></div>
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (state.error || !state.article) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Icon name="alert" className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Article Not Found</h1>
          <p className="text-gray-600 mb-6">
            {state.error || 'The article you\'re looking for doesn\'t exist.'}
          </p>
          <Button href="/fitness-content" variant="primary">
            Browse All Articles
          </Button>
        </div>
      </div>
    )
  }

  const { article } = state

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center space-x-2 text-sm">
            <Link to="/" className="text-gray-500 hover:text-gray-700">Home</Link>
            <Icon name="chevron-right" className="w-4 h-4 text-gray-400" />
            <Link to="/fitness-content" className="text-gray-500 hover:text-gray-700">Fitness Content</Link>
            <Icon name="chevron-right" className="w-4 h-4 text-gray-400" />
            <span className="text-gray-900 truncate">{article.title}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <article>
          {/* Article Header */}
          <header className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                {article.difficulty_level}
              </span>
              {article.content_categories?.[0] && (
                <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm font-medium rounded-full">
                  {article.content_categories[0]}
                </span>
              )}
              {article.is_premium && (
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
                  Premium
                </span>
              )}
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
              {article.title}
            </h1>

            <p className="text-xl text-gray-600 mb-6 leading-relaxed">
              {article.summary_excerpt}
            </p>

            <div className="flex items-center justify-between border-t border-b border-gray-200 py-4">
              <div className="flex items-center space-x-4">
                {article.author_trainer?.[0] && (
                  <div className="flex items-center">
                                         {article.author_trainer[0].profile_photo && (
                       <img
                         src={article.author_trainer[0].profile_photo.url}
                         alt={article.author_trainer[0].name}
                         className="w-10 h-10 rounded-full mr-3"
                       />
                     )}
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {article.author_trainer[0].name}
                      </p>
                      <p className="text-sm text-gray-500">
                        Certified Trainer
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                {article.publish_date && (
                  <span>{formatDate(article.publish_date)}</span>
                )}
                <span>
                  {article.estimated_read_time || getReadingTime(article.article_content)} min read
                </span>
                {article.content_views && (
                  <span>{article.content_views.toLocaleString()} views</span>
                )}
              </div>
            </div>
          </header>

          {/* Featured Image */}
          {article.featured_image && (
            <div className="mb-8">
              <img
                src={article.featured_image.url}
                alt={article.title}
                className="w-full h-64 md:h-96 object-cover rounded-lg shadow-lg"
              />
            </div>
          )}

          {/* Article Content */}
          <div className="prose prose-lg max-w-none mb-8">
            <div
              className="text-gray-800 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: article.article_content }}
            />
          </div>

          {/* Key Takeaways */}
          {article.key_takeaways && article.key_takeaways.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-bold text-blue-900 mb-4">Key Takeaways</h3>
              <ul className="space-y-2">
                {article.key_takeaways.map((takeaway, index) => (
                  <li key={index} className="flex items-start">
                    <Icon name="check" className="w-5 h-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-blue-800">{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Exercise Instructions */}
          {article.exercise_instructions && article.exercise_instructions.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Exercise Instructions</h3>
              <div className="space-y-6">
                {article.exercise_instructions.map((exercise, index) => (
                  <div key={index} className="border-l-4 border-blue-500 pl-4">
                    <h4 className="font-semibold text-gray-900 mb-2">{exercise.exercise_name}</h4>
                    <p className="text-gray-700 mb-3">{exercise.instructions}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      {exercise.sets && <span><strong>Sets:</strong> {exercise.sets}</span>}
                      {exercise.reps && <span><strong>Reps:</strong> {exercise.reps}</span>}
                      {exercise.duration && <span><strong>Duration:</strong> {exercise.duration}</span>}
                      {exercise.rest_period && <span><strong>Rest:</strong> {exercise.rest_period}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Nutrition Tips */}
          {article.nutrition_tips && article.nutrition_tips.length > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-bold text-green-900 mb-4">Nutrition Tips</h3>
              <div className="space-y-4">
                {article.nutrition_tips.map((tip, index) => (
                  <div key={index}>
                    <h4 className="font-semibold text-green-900 mb-2">{tip.tip_title}</h4>
                    <p className="text-green-800">{tip.tip_content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA Section */}
          {article.cta_section && (
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-8 text-white mb-8">
              <h3 className="text-2xl font-bold mb-4">{article.cta_section.cta_title}</h3>
              <p className="text-blue-100 mb-6">{article.cta_section.cta_description}</p>
              <Button
                href={`/trainer/${article.author_trainer[0].uid}`}
                variant="secondary"
                className="bg-white text-blue-600 hover:bg-gray-100"
              >
                Meet {article.author_trainer[0].name}
              </Button>
            </div>
          )}

          {/* Author Bio & Book Session */}
          {article.author_trainer?.[0] && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">About the Author</h3>
              <div className="flex items-start space-x-4">
                                 {article.author_trainer[0].profile_photo && (
                   <img
                     src={article.author_trainer[0].profile_photo.url}
                     alt={article.author_trainer[0].name}
                     className="w-16 h-16 rounded-full"
                   />
                 )}
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 mb-2">
                    {article.author_trainer[0].name}
                  </h4>
                  <p className="text-gray-600 mb-4">
                    {article.author_trainer[0].bio || 'Certified fitness trainer specializing in personalized training programs.'}
                  </p>
                  <div className="flex items-center space-x-4">
                    <Button
                      href={`/trainer/${article.author_trainer[0].uid}`}
                      variant="primary"
                      size="sm"
                      onClick={() => handleTrainerProfileView(article.author_trainer![0].uid)}
                    >
                      View Profile
                    </Button>
                    <Button
                      onClick={() => handleTrainerBooking(article.author_trainer![0].uid)}
                      variant="outline"
                      size="sm"
                    >
                      Book a Session
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </article>

        {/* Related Articles */}
        {state.relatedArticles.length > 0 && (
          <div className="border-t border-gray-200 pt-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {state.relatedArticles.map((relatedArticle, index) => (
                <Link
                  key={relatedArticle.uid}
                  to={`/fitness-content/${relatedArticle.url}`}
                  onClick={() => handleRelatedArticleClick(relatedArticle, index)}
                  className="group bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {relatedArticle.featured_image && (
                    <img
                      src={relatedArticle.featured_image.url}
                      alt={relatedArticle.title}
                      className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <div className="p-4">
                    <h4 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 line-clamp-2">
                      {relatedArticle.title}
                    </h4>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {relatedArticle.summary_excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Back to Articles */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <Button href="/fitness-content" variant="outline">
            <Icon name="arrow-left" className="w-4 h-4 mr-2" />
            Back to All Articles
          </Button>
        </div>
      </div>
    </div>
  )
}

export default FitnessArticlePage 