import React, { useState, useEffect, useRef } from 'react'
import { contentstackService } from '../services/contentstack.service'
import { Trainer, FindTrainerPage as FindTrainerPageContent } from '../types/contentstack'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import { useNavigate } from 'react-router-dom'

interface FindTrainerPageState {
  pageContent: FindTrainerPageContent | null
  trainers: Trainer[]
  loading: boolean
  searchLoading: boolean
  error: string | null
  sortBy: string
  searchQuery: string
  pagination: {
    currentPage: number
    totalCount: number
    limit: number
    totalPages: number
  }
}

export const FindTrainerPage: React.FC = () => {
  const navigate = useNavigate()
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<FindTrainerPageState>({
    pageContent: null,
    trainers: [],
    loading: true,
    searchLoading: false,
    error: null,
    sortBy: 'rating',
    searchQuery: '',
    pagination: {
      currentPage: 1,
      totalCount: 0,
      limit: 9,
      totalPages: 0
    }
  })

  useEffect(() => {
    loadPageData(state.pagination.currentPage, state.sortBy, state.searchQuery, true)
  }, [])

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (state.searchQuery !== undefined) {
        loadPageData(1, state.sortBy, state.searchQuery, false) // Reset to page 1 on search
      }
    }, 500) // 500ms delay

    return () => clearTimeout(timeoutId)
  }, [state.searchQuery])

  // Restore focus to search input after search completes
  useEffect(() => {
    if (!state.searchLoading && searchInputRef.current && document.activeElement !== searchInputRef.current) {
      // Only restore focus if the user was previously interacting with the search
      const shouldRestoreFocus = state.searchQuery.length > 0
      if (shouldRestoreFocus) {
        setTimeout(() => {
          searchInputRef.current?.focus()
        }, 100)
      }
    }
  }, [state.searchLoading])

  const loadPageData = async (page: number = 1, sortBy: string = 'rating', searchQuery: string = '', isInitialLoad: boolean = false) => {
    try {
      // Use different loading states for initial load vs. search/pagination
      if (isInitialLoad) {
        setState(prev => ({ ...prev, loading: true, error: null }))
      } else {
        setState(prev => ({ ...prev, searchLoading: true, error: null }))
      }
      
      const skip = (page - 1) * state.pagination.limit
      const orderBy = sortBy === 'rating' ? '-rating' : 
                     sortBy === 'price_low' ? 'per_session_price' :
                     sortBy === 'price_high' ? '-per_session_price' :
                     sortBy === 'experience' ? '-experience_years' : '-rating'
      
      // Build query parameters for Contentstack
      const queryParams: any = {
        content_type: 'trainer',
        environment: 'development',
        limit: state.pagination.limit,
        skip: skip,
        order_by: orderBy
      }
      
      let pageContent = state.pageContent
      let trainersResponse
      
      // Only fetch page content on initial load
      if (isInitialLoad || !state.pageContent) {
        const [pageContentResponse, trainersResponseData] = await Promise.all([
          contentstackService.getFindTrainerPageContent(),
          contentstackService.getTrainers(queryParams, searchQuery)
        ])
        pageContent = pageContentResponse
        trainersResponse = trainersResponseData
        console.log('Trainers response:', trainersResponse)
      } else {
        trainersResponse = await contentstackService.getTrainers(queryParams, searchQuery)
      }

      // Search and pagination are now handled server-side by Contentstack
      console.log('Trainers response:', trainersResponse)
      
      const totalPages = Math.ceil(trainersResponse.count / state.pagination.limit)

      setState(prev => ({
        ...prev,
        pageContent,
        trainers: trainersResponse.entries,
        loading: isInitialLoad ? false : prev.loading,
        searchLoading: false,
        pagination: {
          ...prev.pagination,
          currentPage: page,
          totalCount: trainersResponse.count,
          totalPages: totalPages
        }
      }))
    } catch (error) {
      console.error('Error loading Find Trainer page:', error)
      setState(prev => ({
        ...prev,
        error: 'Failed to load trainers. Please try again.',
        loading: isInitialLoad ? false : prev.loading,
        searchLoading: false
      }))
    }
  }

  const handleSortChange = (value: string) => {
    setState(prev => ({ ...prev, sortBy: value }))
    // Reset to page 1 when sorting changes and reload data
    loadPageData(1, value, state.searchQuery, false)
  }

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= state.pagination.totalPages) {
      loadPageData(page, state.sortBy, state.searchQuery, false)
    }
  }

  const handlePrevPage = () => {
    if (state.pagination.currentPage > 1) {
      handlePageChange(state.pagination.currentPage - 1)
    }
  }

  const handleNextPage = () => {
    if (state.pagination.currentPage < state.pagination.totalPages) {
      handlePageChange(state.pagination.currentPage + 1)
    }
  }

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setState(prev => ({ ...prev, searchQuery: value }))
  }

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    loadPageData(1, state.sortBy, state.searchQuery, false)
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Icon
        key={i}
        name={i < Math.floor(rating) ? 'star-filled' : 'star-outline'}
        className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`}
      />
    ))
  }

  if (state.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading trainers...</p>
        </div>
      </div>
    )
  }

  if (state.error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Icon name="alert-circle" className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{state.error}</p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </div>
    )
  }

  const { pageContent, trainers } = state

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {pageContent?.hero_title || 'Find Your Perfect Trainer'}
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {pageContent?.hero_subtitle || 'Connect with certified fitness professionals who can help you achieve your goals'}
            </p>
          </div>

          {/* Search Bar */}
          <div className="mt-8 max-w-2xl mx-auto">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Icon name="search" className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                ref={searchInputRef}
                type="text"
                value={state.searchQuery}
                onChange={handleSearchChange}
                placeholder={pageContent?.search_placeholder || 'Search by name, specialty, or location...'}
                className="w-full pl-10 pr-32 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={state.searchLoading}
              />
              {state.searchLoading && (
                <div className="absolute left-10 top-1/2 transform -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                </div>
              )}
              {state.searchQuery && (
                <button
                  type="button"
                  onClick={() => setState(prev => ({ ...prev, searchQuery: '' }))}
                  className="absolute right-24 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                >
                  <Icon name="x" className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
              >
                Search
              </button>
            </form>
            {state.searchQuery && (
              <div className="mt-2 text-sm text-gray-600">
                Searching for: <span className="font-medium">"{state.searchQuery}"</span>
                {state.pagination.totalCount === 0 && !state.loading && (
                  <span className="text-red-600 ml-2">- No results found</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results Header */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">
            {!state.loading && trainers.length > 0 ? (
              `Showing ${((state.pagination.currentPage - 1) * state.pagination.limit) + 1}-${Math.min(state.pagination.currentPage * state.pagination.limit, state.pagination.totalCount)} of ${state.pagination.totalCount} trainers`
            ) : !state.loading && trainers.length === 0 ? (
              'No trainers found'
            ) : (
              `Loading trainers...`
            )}
          </p>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Sort by:</span>
            <select
              value={state.sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              disabled={state.searchLoading}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {pageContent?.sort_options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
          </div>
        </div>

        {/* Trainers Grid */}
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative ${state.searchLoading ? 'opacity-60 pointer-events-none' : ''} transition-opacity duration-200`}>
          {state.searchLoading && (
            <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p className="text-sm text-gray-600">Searching...</p>
              </div>
            </div>
          )}
          {trainers.map((trainer) => (
            <div onClick={() => navigate(`/trainer/${trainer.uid}`)} key={trainer.uid} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              {/* Trainer Image */}
              <div className="aspect-w-3 aspect-h-2">
                <img
                  src={trainer.profile_photo?.url || '/placeholder-trainer.jpg'}
                  alt={trainer.name}
                  className="w-full h-48 object-cover"
                />
              </div>

              {/* Trainer Info */}
              <div className="p-6">
                <div className="flex items-center mb-2">
                  <img
                    src={trainer.profile_photo?.url || '/placeholder-trainer.jpg'}
                    alt={trainer.name}
                    className="w-12 h-12 rounded-full object-cover mr-3"
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">{trainer.name}</h3>
                    <p className="text-sm text-gray-600">{trainer.professional_title}</p>
                    {/* Location */}
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <Icon name="map-pin" className="w-3 h-3 mr-1" />
                      <span>{trainer.location.city}, {trainer.location.state}</span>
                    </div>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-center mb-3">
                  <div className="flex items-center mr-2">
                    {renderStars(trainer.rating)}
                  </div>
                  <span className="text-sm font-medium text-gray-900">{trainer.rating}</span>
                  <span className="text-sm text-gray-500 ml-1">({trainer.review_count} reviews)</span>
                </div>

                {/* Specialties */}
                {trainer.specialities && trainer.specialities.length > 0 && (
                  <div className="mb-3">
                    <div className="flex flex-wrap gap-1">
                      {trainer.specialities.slice(0, 3).map((specialty, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {specialty}
                        </span>
                      ))}
                      {trainer.specialities.length > 3 && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                          +{trainer.specialities.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Description */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {trainer.bio}
                </p>

                {/* Price and Connect */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-gray-900">${trainer.per_session_price}</span>
                    <span className="text-gray-500">/session</span>
                  </div>
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                    href={`/trainer/${trainer.uid}`}
                  >
                    View profile
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {state.pagination.totalPages > 1 && (
          <div className="flex justify-center mt-8">
            <nav className="flex items-center space-x-1">
              <Button 
                variant="outline" 
                className="p-2"
                onClick={handlePrevPage}
                disabled={state.pagination.currentPage === 1 || state.searchLoading}
              >
                <Icon name="chevron-left" className="w-4 h-4" />
              </Button>
              
              {/* Page Numbers */}
              {Array.from({ length: Math.min(5, state.pagination.totalPages) }, (_, i) => {
                let pageNum;
                if (state.pagination.totalPages <= 5) {
                  pageNum = i + 1;
                } else if (state.pagination.currentPage <= 3) {
                  pageNum = i + 1;
                } else if (state.pagination.currentPage >= state.pagination.totalPages - 2) {
                  pageNum = state.pagination.totalPages - 4 + i;
                } else {
                  pageNum = state.pagination.currentPage - 2 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    className={state.pagination.currentPage === pageNum 
                      ? "bg-blue-600 text-white px-4 py-2" 
                      : "px-4 py-2"}
                    variant={state.pagination.currentPage === pageNum ? "primary" : "outline"}
                    onClick={() => handlePageChange(pageNum)}
                    disabled={state.searchLoading}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              
              <Button 
                variant="outline" 
                className="p-2"
                onClick={handleNextPage}
                disabled={state.pagination.currentPage === state.pagination.totalPages || state.searchLoading}
              >
                <Icon name="chevron-right" className="w-4 h-4" />
              </Button>
            </nav>
          </div>
        )}
      </div>
    </div>
  )
}

export default FindTrainerPage 