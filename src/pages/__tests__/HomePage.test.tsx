import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '../../test/utils'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import HomePage from '../HomePage'
import { contentstackService } from '../../services/contentstack.service'

// Mock the Contentstack service
vi.mock('../../services/contentstack.service', () => ({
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
      },
      {
        uid: 'benefit_2', 
        title: 'Premium Content',
        description: 'Access exclusive workout videos, nutrition guides, and fitness programs tailored to your goals.',
        icon: 'play-circle',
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
    featured_trainers: [
      {
        uid: 'trainer_1',
        title: 'Sarah Johnson',
        name: 'Sarah Johnson',
        bio: 'Certified personal trainer with 8+ years experience in strength training and muscle building.',
        profile_image: { url: '', filename: 'sarah.jpg' },
        email: 'sarah@example.com',
        specialties: [{ uid: 'tag_1', name: 'Strength Training' }],
        specialities: ['Strength Training'],
        certifications: ['NASM-CPT'],
        experience_years: 8,
        rating: 4.9,
        price_per_session: 75,
        location: { city: 'San Francisco', state: 'CA' },
        availability: {},
        session_types: ['in-person', 'virtual'],
        languages: ['English'],
        is_featured: true,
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
  bottom_cta_section: [{
    uid: 'bottom_cta_1',
    title: 'Ready to Transform Your Fitness Journey?',
    description: 'Join thousands of users who have already found their perfect trainer and achieved their fitness goals.',
    ctas: [
      {
        uid: 'cta_3',
        text: 'Start Free Trial',
        url: '/trial',
        style: 'primary',
        external_link: false,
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
  created_at: '2024-01-01',
  updated_at: '2024-01-01',
  created_by: 'system',
  updated_by: 'system',
  publish_details: { environment: 'development', locale: 'en-us', time: '2024-01-01', user: 'system' }
}

describe('HomePage Component', () => {
  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks()
    // Set up successful mock response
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

  describe('Hero Section', () => {
    it('renders main heading "Fitness ProConnect"', async () => {
      render(
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      )
      
      // Wait for content to load
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /connect with.*professional fitness.*trainers/i, level: 1 })).toBeInTheDocument()
      })
    })

    it.skip('renders tagline about trainer discovery', () => {
      // render(<HomePage />)
      // expect(screen.getByText(/discover certified fitness trainers/i)).toBeInTheDocument()
    })

    it.skip('renders primary CTA button "Find Trainers"', () => {
      // render(<HomePage />)
      // expect(screen.getByRole('button', { name: /find trainers/i })).toBeInTheDocument()
    })

    it.skip('navigates to find trainers page when CTA is clicked', async () => {
      // const mockNavigate = vi.fn()
      // vi.mock('react-router-dom', () => ({
      //   useNavigate: () => mockNavigate
      // }))
      
      // const user = userEvent.setup()
      // render(<HomePage />)
      
      // const findTrainersButton = screen.getByRole('button', { name: /find trainers/i })
      // await user.click(findTrainersButton)
      
      // expect(mockNavigate).toHaveBeenCalledWith('/find-trainers')
    })
  })

  describe('Featured Content Preview', () => {
    it.skip('renders "Featured Trainers" section', () => {
      // render(<HomePage />)
      // expect(screen.getByRole('heading', { name: /featured trainers/i })).toBeInTheDocument()
    })

    it.skip('displays loading state while fetching featured trainers', () => {
      // render(<HomePage />)
      // expect(screen.getByText(/loading featured trainers/i)).toBeInTheDocument()
    })

    it.skip('displays error state when featured trainers fail to load', () => {
      // const mockError = new Error('Failed to fetch trainers')
      // render(<HomePage error={mockError} />)
      // expect(screen.getByText(/unable to load featured trainers/i)).toBeInTheDocument()
    })

    it.skip('renders featured trainer cards with key information', () => {
      // const mockTrainers = [
      //   { id: '1', name: 'John Doe', specialty: 'Personal Training', rating: 4.8 },
      //   { id: '2', name: 'Jane Smith', specialty: 'Yoga', rating: 4.9 }
      // ]
      // render(<HomePage featuredTrainers={mockTrainers} />)
      
      // expect(screen.getByText('John Doe')).toBeInTheDocument()
      // expect(screen.getByText('Personal Training')).toBeInTheDocument()
      // expect(screen.getByText('Jane Smith')).toBeInTheDocument()
      // expect(screen.getByText('Yoga')).toBeInTheDocument()
    })
  })

  describe('Platform Benefits', () => {
    it.skip('renders benefits section with key features', () => {
      // render(<HomePage />)
      
      // expect(screen.getByText(/certified trainers/i)).toBeInTheDocument()
      // expect(screen.getByText(/flexible scheduling/i)).toBeInTheDocument()
      // expect(screen.getByText(/secure bookings/i)).toBeInTheDocument()
      // expect(screen.getByText(/fitness content library/i)).toBeInTheDocument()
    })

    it.skip('displays feature icons alongside benefit text', () => {
      // render(<HomePage />)
      
      // const benefitsSection = screen.getByTestId('benefits-section')
      // const icons = benefitsSection.querySelectorAll('svg')
      // expect(icons).toHaveLength(4) // One icon per benefit
    })
  })

  describe('Navigation Integration', () => {
    it.skip('renders navigation with main sections', () => {
      // render(<HomePage />)
      
      // expect(screen.getByRole('link', { name: /home/i })).toBeInTheDocument()
      // expect(screen.getByRole('link', { name: /find trainers/i })).toBeInTheDocument()
      // expect(screen.getByRole('link', { name: /fitness content/i })).toBeInTheDocument()
    })

    it.skip('shows active state for home navigation item', () => {
      // render(<HomePage />)
      
      // const homeLink = screen.getByRole('link', { name: /home/i })
      // expect(homeLink).toHaveClass('active')
    })
  })

  describe('Responsive Design', () => {
    it.skip('renders mobile-friendly layout on small screens', () => {
      // Object.defineProperty(window, 'innerWidth', { value: 375 })
      // render(<HomePage />)
      
      // const heroSection = screen.getByTestId('hero-section')
      // expect(heroSection).toHaveClass('mobile-layout')
    })

    it.skip('renders desktop layout on large screens', () => {
      // Object.defineProperty(window, 'innerWidth', { value: 1024 })
      // render(<HomePage />)
      
      // const heroSection = screen.getByTestId('hero-section')
      // expect(heroSection).toHaveClass('desktop-layout')
    })
  })

  describe('Contentstack Integration', () => {
    it.skip('fetches and displays content from Contentstack', () => {
      // const mockContentstackData = {
      //   heroTitle: 'Find Your Perfect Fitness Trainer',
      //   heroSubtitle: 'Connect with certified professionals near you',
      //   featuredTrainers: []
      // }
      
      // render(<HomePage contentstackData={mockContentstackData} />)
      
      // expect(screen.getByText(mockContentstackData.heroTitle)).toBeInTheDocument()
      // expect(screen.getByText(mockContentstackData.heroSubtitle)).toBeInTheDocument()
    })

    it.skip('handles Contentstack API errors gracefully', () => {
      // const mockError = new Error('Contentstack API unavailable')
      // render(<HomePage contentstackError={mockError} />)
      
      // expect(screen.getByText(/content temporarily unavailable/i)).toBeInTheDocument()
      // expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
    })
  })
})

// TODO: Remove .skip from tests above when implementing HomePage component
// Run: npm test HomePage to see these tests fail (RED phase)
// Then implement the component to make them pass (GREEN phase) 