import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { contentstackService } from '../services/contentstack.service'
import { lyticsService } from '../services/lytics.service'
import { FitnessContent } from '../types/contentstack'
import Icon from '../components/ui/Icon'

interface FitnessContentState {
  articles: FitnessContent[]
  featuredArticles: FitnessContent[]
  loading: boolean
  error: string | null
  searchQuery: string
  selectedCategory: string
  selectedDifficulty: string
  currentPage: number
  totalPages: number
  limit: number
}

const FitnessContentPage: React.FC = () => {
  const [state, setState] = useState<FitnessContentState>({
    articles: [],
    featuredArticles: [],
    loading: true,
    error: null,
    searchQuery: '',
    selectedCategory: '',
    selectedDifficulty: '',
    currentPage: 1,
    totalPages: 1,
    limit: 9
  })

  const categories = [
    'All Categories',
    'Nutrition',
    'Workout Routines', 
    'Weight Loss',
    'Muscle Building',
    'Cardio',
    'Strength Training',
    'Yoga & Flexibility',
    'Mental Health',
    'Recovery & Rest',
    'Beginner Tips',
    'Advanced Techniques',
    'Equipment Reviews'
  ]

  const difficultyLevels = [
    'All Levels',
    'Beginner',
    'Intermediate', 
    'Advanced'
  ]

  useEffect(() => {
    loadContent()
  }, [state.currentPage, state.selectedCategory, state.selectedDifficulty])

  const loadContent = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))
      
      // Build query filters
      const filters: any = {}
      if (state.selectedCategory && state.selectedCategory !== 'All Categories') {
        filters.content_categories = state.selectedCategory
      }
      if (state.selectedDifficulty && state.selectedDifficulty !== 'All Levels') {
        filters.difficulty_level = state.selectedDifficulty
      }

      // Load articles from Contentstack
      const response = await contentstackService.getFitnessContent({
        skip: (state.currentPage - 1) * state.limit,
        limit: state.limit,
        where: Object.keys(filters).length > 0 ? filters : undefined
      })

      // Load featured articles if on first page
      let featured: FitnessContent[] = []
      if (state.currentPage === 1 && !state.searchQuery && !state.selectedCategory && !state.selectedDifficulty) {
        featured = await contentstackService.getFeaturedFitnessContent()
      }



      setState(prev => ({
        ...prev,
        articles: response.entries,
        featuredArticles: featured,
        totalPages: Math.ceil(response.count / state.limit),
        loading: false
      }))
    } catch (error) {
      console.error('Error loading fitness content:', error)
      setState(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to load fitness content'
      }))
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (state.searchQuery.trim()) {
      searchContent(state.searchQuery.trim())
    } else {
      loadContent()
    }
  }

  const searchContent = async (query: string) => {
    try {
      setState(prev => ({ ...prev, loading: true }))
      const results = await contentstackService.searchFitnessContent(query)
      
      // Track search in Lytics
      lyticsService.trackSearch(query, state.selectedCategory || undefined, {
        count: results.length,
        contentTypes: ['article']
      })


      
      setState(prev => ({
        ...prev,
        articles: results,
        featuredArticles: [],
        totalPages: Math.ceil(results.length / state.limit),
        currentPage: 1,
        loading: false
      }))
    } catch (error) {
      console.error('Error searching content:', error)
      setState(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to search content'
      }))
    }
  }

  const handleCategoryChange = (category: string) => {
    setState(prev => ({
      ...prev,
      selectedCategory: category,
      currentPage: 1
    }))

    // Track category filter usage
    if (category !== 'All Categories') {
      lyticsService.trackCustomEvent('category_filter_used', {
        category: category,
        source: 'fitness_content_page'
      })
    }
  }

  const handleDifficultyChange = (difficulty: string) => {
    setState(prev => ({
      ...prev,
      selectedDifficulty: difficulty,
      currentPage: 1
    }))

    // Track difficulty filter usage
    if (difficulty !== 'All Levels') {
      lyticsService.trackCustomEvent('difficulty_filter_used', {
        difficulty: difficulty,
        source: 'fitness_content_page'
      })
    }
  }

  const handlePageChange = (page: number) => {
    setState(prev => ({ ...prev, currentPage: page }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

  if (state.loading && state.articles.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-md">
                  <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                  <div className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Fitness Content & Articles
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl">
            Expert fitness advice, workout guides, and wellness tips from certified trainers. 
            Discover content tailored to your fitness level and goals.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={state.searchQuery}
                  onChange={(e) => setState(prev => ({ ...prev, searchQuery: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Icon name="search" className="w-4 h-4 mr-2" />
                Search
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={state.selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty Level
              </label>
              <select
                value={state.selectedDifficulty}
                onChange={(e) => handleDifficultyChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {difficultyLevels.map(level => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Featured Articles */}
        {state.featuredArticles.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Articles</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {state.featuredArticles.slice(0, 2).map((article, index) => (
                <Link
                  key={article.uid}
                  to={`/fitness-content/${article.url}`}
                  onClick={() => lyticsService.trackRecommendation(article.uid, 'clicked', {
                    recommendationType: 'personalized',
                    position: index,
                    source: 'fitness_content_page'
                  })}
                  className="group bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {article.featured_image && (
                    <div className="aspect-w-16 aspect-h-9">
                      <img
                        src={article.featured_image.url}
                        alt={article.title}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                        {article.difficulty_level}
                      </span>
                      <span className="text-gray-500 text-sm">
                        {article.estimated_read_time || getReadingTime(article.article_content)} min read
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600">
                      {article.title}
                    </h3>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {article.summary_excerpt}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        {article.author_trainer?.[0] && (
                          <span className="text-sm text-gray-500">
                            By {article.author_trainer[0].name}
                          </span>
                        )}
                      </div>
                      {article.publish_date && (
                        <span className="text-sm text-gray-500">
                          {formatDate(article.publish_date)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Articles Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {state.searchQuery ? 'Search Results' : 'All Articles'}
          </h2>
          
          {state.error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-600">{state.error}</p>
            </div>
          )}

          {state.articles.length === 0 && !state.loading ? (
            <div className="text-center py-12">
              <Icon name="search" className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No articles found</h3>
              <p className="text-gray-600">
                Try adjusting your search criteria or browse all categories.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {state.articles.map((article) => (
                <Link
                  key={article.uid}
                  to={`/fitness-content/${article.url}`}
                  className="group bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {article.featured_image && (
                    <div className="aspect-w-16 aspect-h-9">
                      <img
                        src={article.featured_image.url}
                        alt={article.title}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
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
                      <span className="text-gray-500 text-sm">
                        {article.estimated_read_time || getReadingTime(article.article_content)} min read
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-blue-600">
                      {article.title}
                    </h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">
                      {article.summary_excerpt}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        {article.author_trainer?.[0] && (
                          <span className="text-sm text-gray-500">
                            By {article.author_trainer[0].name}
                          </span>
                        )}
                      </div>
                      {article.publish_date && (
                        <span className="text-sm text-gray-500">
                          {formatDate(article.publish_date)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>



        {/* Pagination */}
        {state.totalPages > 1 && (
          <div className="flex justify-center">
            <nav className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(state.currentPage - 1)}
                disabled={state.currentPage === 1}
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              {[...Array(state.totalPages)].map((_, i) => {
                const page = i + 1
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      state.currentPage === page
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {page}
                  </button>
                )
              })}
              
              <button
                onClick={() => handlePageChange(state.currentPage + 1)}
                disabled={state.currentPage === state.totalPages}
                className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  )
}

export default FitnessContentPage 