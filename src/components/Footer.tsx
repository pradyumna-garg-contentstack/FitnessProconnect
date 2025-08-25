import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { contentstackService } from '../services/contentstack.service'
import { FooterContent } from '../types/contentstack'

interface FooterState {
  footerContent: FooterContent | null
  loading: boolean
  error: string | null
}

const Footer: React.FC = () => {
  const [state, setState] = useState<FooterState>({
    footerContent: null,
    loading: true,
    error: null
  })

  useEffect(() => {
    const loadFooterContent = async () => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }))
        const content = await contentstackService.getFooterContent()
        setState(prev => ({ ...prev, footerContent: content, loading: false }))
      } catch (error) {
        console.error('Error loading footer content:', error)
        setState(prev => ({ 
          ...prev, 
          loading: false, 
          error: 'Failed to load footer content'
        }))
      }
    }

    loadFooterContent()
  }, [])

  // Show loading state briefly or fallback
  if (state.loading || !state.footerContent) {
    return (
      <footer className="bg-gray-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="animate-pulse bg-gray-700 h-6 w-48 rounded mb-4"></div>
              <div className="animate-pulse bg-gray-700 h-4 w-64 rounded"></div>
            </div>
            <div>
              <div className="animate-pulse bg-gray-700 h-6 w-32 rounded mb-4"></div>
              <div className="space-y-2">
                <div className="animate-pulse bg-gray-700 h-4 w-28 rounded"></div>
                <div className="animate-pulse bg-gray-700 h-4 w-32 rounded"></div>
                <div className="animate-pulse bg-gray-700 h-4 w-24 rounded"></div>
              </div>
            </div>
            <div>
              <div className="animate-pulse bg-gray-700 h-4 w-40 rounded"></div>
            </div>
          </div>
        </div>
      </footer>
    )
  }

  const { footerContent } = state
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div>
            <h3 className="text-xl font-bold mb-4">{footerContent.footer_title}</h3>
            <p className="text-gray-300 leading-relaxed">
              {footerContent.brand_tagline}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">{footerContent.quick_links}</h4>
            <div className="space-y-2">
              {footerContent.platform_links.map((link, index) => (
                <div key={index}>
                  {link.is_external ? (
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-300 hover:text-white transition-colors duration-200"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      to={link.url}
                      className="text-gray-300 hover:text-white transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Connect Section */}
          <div>
            <h4 className="text-lg font-semibold mb-4">{footerContent.connect_with_fitness_proconnect}</h4>
            <div className="space-y-2">
              <p className="text-gray-300">
                <a href={`mailto:${footerContent.connect_address}`} className="hover:text-white transition-colors">
                  {footerContent.connect_address}
                </a>
              </p>
              <p className="text-gray-300">
                <a href={`tel:${footerContent.connect_phone}`} className="hover:text-white transition-colors">
                  {footerContent.connect_phone}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400">
            {footerContent.copyright_text.replace('2024', currentYear.toString())}
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer 