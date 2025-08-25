import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { contentstackService } from '../services/contentstack.service'
import { HeaderContent } from '../types/contentstack'
import Button from './ui/Button'
import Icon from './ui/Icon'

interface HeaderState {
  headerContent: HeaderContent | null
  loading: boolean
  error: string | null
}

const Header: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [state, setState] = useState<HeaderState>({
    headerContent: null,
    loading: true,
    error: null
  })
  const location = useLocation()

  useEffect(() => {
    const loadHeaderContent = async () => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }))
        const content = await contentstackService.getHeaderContent()
        console.log(content)
        setState(prev => ({ ...prev, headerContent: content, loading: false }))
      } catch (error) {
        console.error('Error loading header content:', error)
        setState(prev => ({ 
          ...prev, 
          loading: false, 
          error: 'Failed to load header content'
        }))
      }
    }

    loadHeaderContent()
  }, [])

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  const isCurrentPage = (path: string) => {
    return location.pathname === path
  }

  // Show loading state briefly or fallback
  if (state.loading || !state.headerContent) {
    return (
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Link to="/" className="text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors">
                  Fitness ProConnect
                </Link>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <div className="animate-pulse bg-gray-200 h-8 w-24 rounded"></div>
            </div>
          </div>
        </div>
      </header>
    )
  }

  const { headerContent } = state

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {headerContent.logo_image ? (
                <Link to="/" className="flex items-center">
                  <img
                    src={headerContent.logo_image.url}
                    alt={headerContent.site_title}
                    className="h-8 w-auto"
                  />
                </Link>
              ) : (
                <Link to="/" className="text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors">
                  {headerContent.site_title}
                </Link>
              )}
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {headerContent.navigation_links
              .filter(link => link.is_active !== false)
              .map((link) => {
                if (link.is_external) {
                  return (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200"
                    >
                      {link.label}
                    </a>
                  )
                } else {
                  return (
                    <Link
                      key={link.url}
                      to={link.url}
                      className={`text-sm font-medium transition-colors duration-200 ${
                        isCurrentPage(link.url)
                          ? 'text-blue-600 border-b-2 border-blue-600 pb-1'
                          : 'text-gray-700 hover:text-blue-600 hover:border-b-2 hover:border-blue-600 pb-1'
                      }`}
                    >
                      {link.label}
                    </Link>
                  )
                }
              })}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {headerContent.cta_buttons.map((cta, index) => (
              <Button
                key={index}
                variant={cta.style === 'outline' ? 'outline' : 'primary'}
                size="sm"
                href={cta.url}
                external={cta.is_external}
              >
                {cta.label}
              </Button>
            ))}
            
            {/* User Avatar (when enabled) */}
            {headerContent.show_user_avatar && (
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <Icon name="user" className="w-5 h-5 text-gray-600" />
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          {headerContent.mobile_menu_enabled && (
            <div className="md:hidden">
              <button
                onClick={toggleMobileMenu}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                aria-expanded="false"
              >
                <span className="sr-only">Open main menu</span>
                <Icon 
                  name={isMobileMenuOpen ? 'x' : 'menu'} 
                  className="w-6 h-6" 
                />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && headerContent.mobile_menu_enabled && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t border-gray-200">
            {headerContent.navigation_links
              .filter(link => link.is_active !== false)
              .map((link) => {
                if (link.is_external) {
                  return (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {link.label}
                    </a>
                  )
                } else {
                  return (
                    <Link
                      key={link.url}
                      to={link.url}
                      className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
                        isCurrentPage(link.url)
                          ? 'text-blue-600 bg-blue-50'
                          : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {link.label}
                    </Link>
                  )
                }
              })}
            
            {/* Mobile CTA buttons */}
            <div className="px-3 py-2 space-y-2">
              {headerContent.cta_buttons.map((cta, index) => (
                <Button 
                  key={index}
                  variant={cta.style}
                  className="w-full justify-center"
                  href={cta.url}
                  external={cta.is_external}
                >
                  {cta.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export default Header 