import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from './test/utils'
import App from './App'
import { contentstackService } from './services/contentstack.service'

// Mock the Contentstack service
vi.mock('./services/contentstack.service', () => ({
  contentstackService: {
    getHomePageContent: vi.fn(),
    getHeroSection: vi.fn(),
    getBenefitsSection: vi.fn(),
    getHeaderContent: vi.fn(),
    getFooterContent: vi.fn()
  }
}))

const mockHomePageContent = {
  uid: 'home_page_1',
  title: 'Home Page',
  page_title: 'Fitness ProConnect - Connect with Professional Trainers',
  meta_description: 'Find qualified fitness trainers and achieve your goals',
  hero_section: [{
    uid: 'hero_1',
    title: 'Connect with Professional Fitness Trainers',
    title_line_1: 'Connect with',
    title_line_2: 'Professional Fitness',
    title_line_3: 'Trainers',
    subtitle: 'Discover qualified trainers, access premium fitness content, and transform your fitness journey with personalized guidance from industry experts.',
    rating: 4.9,
    rating_text: '4.9/5 Rating',
    primary_cta_text: 'Find Your Trainer',
    primary_cta_url: '/find-trainer',
    secondary_cta_text: 'Browse Content',
    secondary_cta_url: '/fitness-content',
    created_at: '2024-01-01',
    updated_at: '2024-01-01',
    created_by: 'system',
    updated_by: 'system',
    publish_details: { environment: 'development', locale: 'en-us', time: '2024-01-01', user: 'system' }
  }],
  benefits_section: [{
    uid: 'benefit_section_1',
    title: 'Why Choose Fitness ProConnect?',
    section_title: 'Why Choose Fitness ProConnect?',
    section_subtitle: 'Everything you need to achieve your fitness goals in one platform',
    benefits: [
      {
        uid: 'benefit_1',
        title: 'Qualified Trainers',
        description: 'Connect with certified professionals who have proven expertise in their fitness specialties.',
        icon: 'users',
        created_at: '2024-01-01',
        updated_at: '2024-01-01',
        created_by: 'system',
        updated_by: 'system',
        publish_details: { environment: 'development', locale: 'en-us', time: '2024-01-01', user: 'system' }
      }
    ],
    created_at: '2024-01-01',
    updated_at: '2024-01-01',
    created_by: 'system',
    updated_by: 'system',
    publish_details: { environment: 'development', locale: 'en-us', time: '2024-01-01', user: 'system' }
  }],
  featured_trainers_section: [{
    uid: 'featured_trainers_1',
    section_title: 'Meet Our Expert Trainers',
    section_subtitle: 'Professional trainers ready to guide your fitness journey',
    featured_trainers: [],
    created_at: '2024-01-01',
    updated_at: '2024-01-01',
    created_by: 'system',
    updated_by: 'system',
    publish_details: { environment: 'development', locale: 'en-us', time: '2024-01-01', user: 'system' }
  }],
  bottom_cta_section: [{
    uid: 'bottom_cta_1',
    title: 'Ready to Transform Your Fitness Journey?',
    description: 'Join thousands of users who have already found their perfect trainer and achieved their fitness goals.',
    ctas: [],
    created_at: '2024-01-01',
    updated_at: '2024-01-01',
    created_by: 'system',
    updated_by: 'system',
    publish_details: { environment: 'development', locale: 'en-us', time: '2024-01-01', user: 'system' }
  }],
  created_at: '2024-01-01',
  updated_at: '2024-01-01',
  created_by: 'system',
  updated_by: 'system',
  publish_details: { environment: 'development', locale: 'en-us', time: '2024-01-01', user: 'system' }
}

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(contentstackService.getHomePageContent as any).mockResolvedValue(mockHomePageContent)
    // Set up helper method mocks
    ;(contentstackService.getHeroSection as any).mockReturnValue(mockHomePageContent.hero_section[0])
    ;(contentstackService.getBenefitsSection as any).mockReturnValue(mockHomePageContent.benefits_section[0])
    ;(contentstackService.getHeaderContent as any).mockResolvedValue({
      uid: 'header_1',
      title: 'Fitness ProConnect',
      site_title: 'Fitness ProConnect',
      navigation_links: [],
      cta_buttons: []
    })
    ;(contentstackService.getFooterContent as any).mockResolvedValue({
      uid: 'footer_1',
      copyright_text: '© 2024 Fitness ProConnect',
      social_links: [],
      platform_links: [],
      quick_links: 'Quick Links'
    })
  })

  it('renders the HomePage component', async () => {
    render(<App />)
    
    // Wait for content to load and check for the main heading
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /connect with.*professional fitness.*trainers/i, level: 1 })).toBeInTheDocument()
    })
  })

  it('displays the benefits section', async () => {
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByText('Why Choose Fitness ProConnect?')).toBeInTheDocument()
      expect(screen.getByText('Qualified Trainers')).toBeInTheDocument()
    })
  })
  
  it('shows loading state initially', () => {
    render(<App />)
    expect(screen.getByText('Loading...')).toBeInTheDocument()
    expect(screen.getByText('Fetching your fitness content')).toBeInTheDocument()
  })
}) 