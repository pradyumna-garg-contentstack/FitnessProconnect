import React, { useState, useEffect } from 'react'
import Button from './ui/Button'
import Icon from './ui/Icon'

interface ConsentModalProps {
  isOpen: boolean
  onAccept: () => void
  onDecline: () => void
}

const ConsentModal: React.FC<ConsentModalProps> = ({ isOpen, onAccept, onDecline }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-auto">
        <div className="p-6">
          <div className="flex items-start mb-4">
            <Icon name="shield" className="w-6 h-6 text-blue-600 mr-3 mt-1 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Privacy & Cookie Consent
              </h3>
              <p className="text-sm text-gray-600">
                We use cookies and tracking technology to personalize your fitness content recommendations 
                and improve your experience on our platform. This helps us understand your fitness interests 
                and suggest relevant trainers and articles.
              </p>
            </div>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h4 className="text-sm font-medium text-blue-900 mb-2">What we track:</h4>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>• Fitness content you view and interact with</li>
              <li>• Trainer specialties you're interested in</li>
              <li>• Workout difficulty preferences</li>
              <li>• Time spent reading articles</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={onAccept}
              variant="primary"
              className="flex-1"
            >
              Accept & Enable Tracking
            </Button>
            <Button
              onClick={onDecline}
              variant="outline"
              className="flex-1"
            >
              Decline
            </Button>
          </div>
          
          <p className="text-xs text-gray-500 mt-3 text-center">
            You can change your preferences anytime in your account settings.
          </p>
        </div>
      </div>
    </div>
  )
}

// Hook for managing consent state
export const useConsent = () => {
  const [consentGiven, setConsentGiven] = useState<boolean | null>(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    // Check if user has already made a consent decision
    const storedConsent = localStorage.getItem('lytics_consent')
    
    if (storedConsent === null) {
      // Show modal after a short delay for better UX
      const timer = setTimeout(() => setShowModal(true), 2000)
      return () => clearTimeout(timer)
    } else {
      const consent = storedConsent === 'true'
      setConsentGiven(consent)
      
      // Apply consent decision to Lytics
      if (consent) {
        enableLyticsTracking()
      } else {
        disableLyticsTracking()
      }
    }
  }, [])

  const handleAccept = () => {
    setConsentGiven(true)
    setShowModal(false)
    localStorage.setItem('lytics_consent', 'true')
    enableLyticsTracking()
  }

  const handleDecline = () => {
    setConsentGiven(false)
    setShowModal(false)
    localStorage.setItem('lytics_consent', 'false')
    disableLyticsTracking()
  }

  const enableLyticsTracking = () => {
    try {
      // Enable Lytics tracking
      if (typeof window !== 'undefined' && (window as any).jstag) {
        (window as any).jstag.optIn()
        console.log('✅ Lytics tracking enabled')
      }
    } catch (error) {
      console.error('Failed to enable Lytics tracking:', error)
    }
  }

  const disableLyticsTracking = () => {
    try {
      // Disable Lytics tracking
      if (typeof window !== 'undefined' && (window as any).jstag) {
        (window as any).jstag.optOut()
        console.log('🚫 Lytics tracking disabled')
      }
    } catch (error) {
      console.error('Failed to disable Lytics tracking:', error)
    }
  }

  return {
    consentGiven,
    showModal,
    handleAccept,
    handleDecline,
    enableLyticsTracking,
    disableLyticsTracking
  }
}

export default ConsentModal