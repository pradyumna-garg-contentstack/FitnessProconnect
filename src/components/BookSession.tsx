import React, { useState, useEffect } from 'react'
import { Trainer, SessionBookingForm, TrainerAvailability } from '../types/contentstack'
import { contentstackService } from '../services/contentstack.service'
import { lyticsService } from '../services/lytics.service'
import Button from './ui/Button'
import Icon from './ui/Icon'

interface BookSessionProps {
  trainer: Trainer
  isModal?: boolean
  onClose?: () => void
  onBookingComplete?: (bookingData: SessionBooking) => void
}

interface SessionBooking {
  trainerId: string
  trainerName: string
  sessionType: 'in-person' | 'virtual' | 'group'
  date: string
  time: string
  duration: number // in minutes
  price: number
  program?: string // Selected training program
  location: {
    studioName: string
    address: string
    city: string
    state: string
    zipCode?: string
  }
  clientInfo: {
    name?: string
    email?: string
    phone?: string
    goals?: string
    experience?: string
  }
  notes?: string
}

interface BookingState {
  step: 'session-type' | 'datetime' | 'client-info' | 'summary' | 'confirmation'
  booking: Partial<SessionBooking>
  loading: boolean
  error: string | null
  formContent: SessionBookingForm | null
  contentLoading: boolean
  trainerAvailability: TrainerAvailability | null
  availabilityLoading: boolean
}

// Generate consistent dummy address for trainer
const generateTrainerAddress = (trainer: Trainer): string => {
  if (trainer.location.address) return trainer.location.address
  
  const streets = ['Main St', 'Oak Ave', 'Fitness Blvd', 'Health Way', 'Wellness Dr', 'Training Circle', 'Gym Plaza']
  const trainerHash = trainer.uid.slice(-4)
  const streetIndex = parseInt(trainerHash, 16) % streets.length
  const number = 1000 + (parseInt(trainerHash, 16) % 8999)
  
  return `${number} ${streets[streetIndex]}`
}

export const BookSession: React.FC<BookSessionProps> = ({
  trainer,
  isModal = false,
  onClose,
  onBookingComplete,
}) => {
  const [state, setState] = useState<BookingState>({
    step: 'session-type',
    booking: {
      trainerId: trainer.uid,
      trainerName: trainer.name,
      sessionType: 'in-person',
      price: trainer.per_session_price,
      duration: 60,
      location: {
        studioName: `${trainer.name}'s Training Studio`,
        address: generateTrainerAddress(trainer),
        city: trainer.location.city,
        state: trainer.location.state,
        zipCode: trainer.location.zip_code || '10001'
      }
    },
    loading: false,
    error: null,
    formContent: null,
    contentLoading: true,
    trainerAvailability: null,
    availabilityLoading: true
  })

  // Load form content and trainer availability from Contentstack
  useEffect(() => {
    const loadData = async () => {
      try {
        const [content, availability] = await Promise.all([
          contentstackService.getSessionBookingFormContent(),
          contentstackService.getTrainerAvailability(trainer.uid)
        ])
        
        setState(prev => ({ 
          ...prev, 
          formContent: content, 
          contentLoading: false,
          trainerAvailability: availability,
          availabilityLoading: false
        }))
      } catch (error) {
        console.error('Error loading form data:', error)
        setState(prev => ({ 
          ...prev, 
          contentLoading: false,
          availabilityLoading: false
        }))
      }
    }

    loadData()
  }, [trainer.uid])

  const updateBooking = (updates: Partial<SessionBooking>) => {
    setState(prev => ({
      ...prev,
      booking: { ...prev.booking, ...updates }
    }))
  }

  const nextStep = () => {
    const steps = ['session-type', 'datetime', 'client-info', 'summary', 'confirmation']
    const currentIndex = steps.indexOf(state.step)
    if (currentIndex < steps.length - 1) {
      setState(prev => ({ ...prev, step: steps[currentIndex + 1] as any }))
    }
  }

  const prevStep = () => {
    const steps = ['session-type', 'datetime', 'client-info', 'summary', 'confirmation']
    const currentIndex = steps.indexOf(state.step)
    if (currentIndex > 0) {
      setState(prev => ({ ...prev, step: steps[currentIndex - 1] as any }))
    }
  }

  const handleSubmit = async () => {
    // Track session booking initiation
    lyticsService.trackSessionBooking(trainer.uid || '', state.booking.sessionType || '', 'initiated')

    setState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      // Send booking data to Contentstack automation for calendar invites and emails
      const automationPayload = {
        trainerId: state.booking.trainerId,
        trainerName: state.booking.trainerName,
        trainerEmail: trainer.email || '', // Assuming trainer has email field
        clientName: state.booking.clientInfo?.name,
        clientEmail: state.booking.clientInfo?.email,
        clientPhone: state.booking.clientInfo?.phone,
        sessionType: state.booking.sessionType,
        program: state.booking.program,
        sessionDate: state.booking.date,
        sessionTime: state.booking.time,
        duration: state.booking.duration,
        price: state.booking.price,
        location: {
          studioName: state.booking.location?.studioName,
          address: state.booking.location?.address,
          city: state.booking.location?.city,
          state: state.booking.location?.state,
          zipCode: state.booking.location?.zipCode
        },
        clientGoals: state.booking.clientInfo?.goals,
        clientExperience: state.booking.clientInfo?.experience,
        notes: state.booking.notes,
        bookingTimestamp: new Date().toISOString()
      }

      console.log('Sending booking to Contentstack automation:', automationPayload)

      const response = await fetch('https://app.contentstack.com/automations-api/run/3fba95d9f844430e9ecaf1bec93eaf16', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ah-http-key': import.meta.env.VITE_CS_AH_HTTP_KEY
        },
        body: JSON.stringify(automationPayload)
      })

      if (!response.ok) {
        throw new Error(`Automation failed: ${response.status} ${response.statusText}`)
      }

      const automationResult = await response.json()
      console.log('Contentstack automation response:', automationResult)
      
      // Track successful booking
      lyticsService.trackSessionBooking(trainer.uid || '', state.booking.sessionType || '', 'completed')

      // Call the booking completion callback with the complete booking data
      if (onBookingComplete) {
        onBookingComplete(state.booking as SessionBooking)
      }
      
      nextStep() // Go to confirmation
      
      setState(prev => ({ ...prev, loading: false }))
    } catch (error) {
      console.error('Booking submission error:', error)
      setState(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to book session. Please try again.'
      }))
    }
  }

  // Helper function to process trainer availability data
  const processAvailability = () => {
    if (!state.trainerAvailability?.dates) {
      return { availableDates: [], availableTimes: {} }
    }

    const dateTimeMap: { [date: string]: string[] } = {}
    
    // Group times by date
    state.trainerAvailability.dates.forEach(item => {
      const dateTime = new Date(item.date)
      const dateStr = dateTime.toISOString().split('T')[0]
      const timeStr = dateTime.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      })
      
      if (!dateTimeMap[dateStr]) {
        dateTimeMap[dateStr] = []
      }
      dateTimeMap[dateStr].push(timeStr)
    })

    // Sort times for each date
    Object.keys(dateTimeMap).forEach(date => {
      dateTimeMap[date].sort()
    })

    // Create available dates array
    const availableDates = Object.keys(dateTimeMap)
      .sort()
      .map(dateStr => ({
        value: dateStr,
        label: new Date(dateStr).toLocaleDateString('en-US', { 
          weekday: 'long', 
          month: 'short', 
          day: 'numeric' 
        })
      }))

    return { 
      availableDates, 
      availableTimes: dateTimeMap 
    }
  }

  const getAvailableTimesForDate = (selectedDate: string) => {
    const { availableTimes } = processAvailability()
    return availableTimes[selectedDate] || []
  }

  const renderStepContent = () => {
    switch (state.step) {
      case 'session-type':
        return (
          <div className="space-y-6">
            {/* Session Location Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Icon name="map-pin" className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-1">In-Person Session</h3>
                  <p className="text-sm text-blue-700 mb-2">
                    Your session will be held at the trainer's location:
                  </p>
                  <div className="text-sm text-blue-800">
                    <div className="font-medium">{trainer.name}'s Training Studio</div>
                    <div>{generateTrainerAddress(trainer)}</div>
                    <div>{trainer.location.city}, {trainer.location.state} {trainer.location.zip_code || '10001'}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Program Selection */}
            {trainer.programs_offered && trainer.programs_offered.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Training Program
                </label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="radio"
                      name="program"
                      value=""
                      checked={!state.booking.program}
                      onChange={() => updateBooking({ program: undefined })}
                      className="w-4 h-4 text-blue-600"
                    />
                    <div>
                      <div className="font-medium">General Personal Training</div>
                      <div className="text-sm text-gray-500">Customized workout based on your goals</div>
                    </div>
                  </label>
                  {trainer.programs_offered.map((program) => (
                    <label key={program.program_name} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="radio"
                        name="program"
                        value={program.program_name}
                        checked={state.booking.program === program.program_name}
                        onChange={(e) => updateBooking({ program: e.target.value })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <div>
                        <div className="font-medium">{program.program_name}</div>
                        <div className="text-sm text-gray-500">{program.program_description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {state.formContent?.step_session_type?.session_duration_label || 'Session Duration'}
              </label>
              <div className="relative">
                <select
                  value={state.booking.duration}
                  onChange={(e) => updateBooking({ duration: parseInt(e.target.value) })}
                  className="w-full appearance-none border border-gray-300 rounded-md px-3 py-2 pr-10 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                {state.formContent?.step_session_type?.session_duration_options?.map((option) => (
                  <option key={option.value} value={option.value || 60}>
                    {option.label}
                  </option>
                )) || (
                  <>
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                  </>
                )}
                </select>
                {/* Custom dropdown arrow */}
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )

      case 'datetime':
        const { availableDates } = processAvailability()
        const availableTimes = getAvailableTimesForDate(state.booking.date || '')
        
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Select Date & Time</h3>
              
              {state.availabilityLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-sm text-gray-600">Loading availability...</p>
                  </div>
                </div>
              ) : availableDates.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-2">No availability found for this trainer.</p>
                  <p className="text-sm text-gray-500">Please contact the trainer directly to schedule a session.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preferred Date
                    </label>
                    <div className="relative">
                      <select
                        value={state.booking.date || ''}
                        onChange={(e) => {
                          updateBooking({ date: e.target.value, time: '' }) // Reset time when date changes
                        }}
                        className="w-full appearance-none border border-gray-300 rounded-md px-3 py-2 pr-10 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select a date</option>
                        {availableDates.map((date) => (
                          <option key={date.value} value={date.value}>
                            {date.label}
                          </option>
                        ))}
                      </select>
                      {/* Custom dropdown arrow */}
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preferred Time
                    </label>
                    <div className="relative">
                      <select
                        value={state.booking.time || ''}
                        onChange={(e) => updateBooking({ time: e.target.value })}
                        className="w-full appearance-none border border-gray-300 rounded-md px-3 py-2 pr-10 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!state.booking.date}
                      >
                        <option value="">Select a time</option>
                        {availableTimes.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                      {/* Custom dropdown arrow */}
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                    {state.booking.date && availableTimes.length === 0 && (
                      <p className="text-sm text-gray-500 mt-2">No available times for this date.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )

      case 'client-info':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">Your Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {state.formContent?.step_user_info?.name_label || 'Full Name'} *
                </label>
                <input
                  type="text"
                  value={state.booking.clientInfo?.name || ''}
                  onChange={(e) => updateBooking({ 
                    clientInfo: { ...state.booking.clientInfo, name: e.target.value } 
                  })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {state.formContent?.step_user_info?.email_label || 'Email'} *
                </label>
                <input
                  type="email"
                  pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
                  value={state.booking.clientInfo?.email || ''}
                  onChange={(e) => updateBooking({ 
                    clientInfo: { ...state.booking.clientInfo, email: e.target.value } 
                  })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {state.formContent?.step_user_info?.phone_label || 'Phone Number'} *
                </label>
                <input
                  type="number"
                  pattern="[0-9]*"
                  value={state.booking.clientInfo?.phone || ''}
                  onChange={(e) => updateBooking({ 
                    clientInfo: { ...state.booking.clientInfo, phone: e.target.value } 
                  })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {state.formContent?.step_user_info?.fitness_experience_label || 'Fitness Experience'}
                </label>
                <div className="relative">
                  <select
                    value={state.booking.clientInfo?.experience || ''}
                    onChange={(e) => updateBooking({ 
                      clientInfo: { ...state.booking.clientInfo, experience: e.target.value } 
                    })}
                    className="w-full appearance-none border border-gray-300 rounded-md px-3 py-2 pr-10 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select your level</option>
                    {state.formContent?.step_user_info?.fitness_experience_options?.map((option) => (
                      <option key={option.option_name} value={option.option_name?.toLowerCase()}>
                        {option.option_name}
                      </option>
                    )) || (
                      <>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </>
                    )}
                  </select>
                  {/* Custom dropdown arrow */}
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {state.formContent?.step_user_info?.fitness_goals_label || 'Fitness Goals'}
              </label>
              <textarea
                value={state.booking.clientInfo?.goals || ''}
                onChange={(e) => updateBooking({ 
                  clientInfo: { ...state.booking.clientInfo, goals: e.target.value } 
                })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                rows={3}
                placeholder="Tell us about your fitness goals..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {state.formContent?.step_user_info?.additional_notes_label || 'Additional Notes'}
              </label>
              <textarea
                value={state.booking.notes || ''}
                onChange={(e) => updateBooking({ notes: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                rows={2}
                placeholder="Any special requests or medical conditions to note..."
              />
            </div>
          </div>
        )

      case 'summary':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">Booking Summary</h3>
            <div className="bg-gray-50 rounded-lg p-6 space-y-4">
              <div className="flex justify-between">
                <span className="font-medium">
                  {state.formContent?.step_summary?.trainer_label || 'Trainer'}:
                </span>
                <span>{trainer.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">
                  {state.formContent?.step_summary?.session_type_label || 'Session Type'}:
                </span>
                <span className="capitalize">{state.booking.sessionType?.replace('-', ' ')}</span>
              </div>
              {state.booking.program && (
                <div className="flex justify-between">
                  <span className="font-medium">Program:</span>
                  <span>{state.booking.program}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="font-medium">Location:</span>
                <div className="text-right text-sm">
                  <div>{state.booking.location?.studioName}</div>
                  <div className="text-gray-600">{state.booking.location?.address}</div>
                  <div className="text-gray-600">{state.booking.location?.city}, {state.booking.location?.state}</div>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">
                  {state.formContent?.step_summary?.date_and_type_lable || 'Date & Time'}:
                </span>
                <span>
                  {state.booking.date && new Date(state.booking.date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    month: 'short', 
                    day: 'numeric' 
                  })} at {state.booking.time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">
                  {state.formContent?.step_summary?.duration_label || 'Duration'}:
                </span>
                <span>{state.booking.duration} minutes</span>
              </div>
              <div className="flex justify-between border-t pt-4">
                <span className="font-semibold text-lg">Total:</span>
                <span className="font-semibold text-lg">${state.booking.price}</span>
              </div>
            </div>
            {state.error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {state.error}
              </div>
            )}
          </div>
        )

      case 'confirmation':
        return (
          <div className="text-center space-y-8">
            {/* Success Icon */}
            <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
              <Icon name="check" className="w-10 h-10 text-white" />
            </div>
            
            {/* Success Message */}
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-green-800">
                🎉 Session Booked Successfully!
              </h3>
              <p className="text-lg text-gray-600 max-w-md mx-auto">
                You'll receive a confirmation email with calendar invite shortly.
              </p>
            </div>

            {/* Booking Summary Card */}
            <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-green-200 rounded-xl p-6 max-w-md mx-auto">
              <h4 className="font-semibold text-gray-800 mb-3">📋 Your Session Details</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Trainer:</span>
                  <span className="font-medium">{trainer.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Date:</span>
                  <span className="font-medium">
                    {state.booking.date && new Date(state.booking.date).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Time:</span>
                  <span className="font-medium">{state.booking.time}</span>
                </div>
                <div className="flex justify-between">
                  <span>Type:</span>
                  <span className="font-medium capitalize">{state.booking.sessionType?.replace('-', ' ')}</span>
                </div>
              </div>
            </div>
            
            {/* Next Steps */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 max-w-md mx-auto">
              <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                <Icon name="arrow-right" className="w-4 h-4 mr-2" />
                What's Next?
              </h4>
              <div className="space-y-2 text-sm text-blue-700">
                <div className="flex items-start space-x-2">
                  <span className="text-blue-500">📧</span>
                  <span>Check your email for confirmation</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-blue-500">📅</span>
                  <span>Add the session to your calendar</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-blue-500">📞</span>
                  <span>{trainer.name} will contact you 24 hours before</span>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const isStepValid = () => {
    switch (state.step) {
      case 'session-type':
        return state.booking.sessionType && state.booking.duration
      case 'datetime':
        return state.booking.date && state.booking.time
      case 'client-info':
        return state.booking.clientInfo?.name && 
               state.booking.clientInfo?.email && 
               state.booking.clientInfo?.phone
      default:
        return true
    }
  }

  const containerClass = isModal 
    ? "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    : "max-w-2xl mx-auto"

  const contentClass = isModal 
    ? "bg-white rounded-lg p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
    : "bg-white rounded-lg shadow-sm p-8"

  // Show loading while form content is being fetched
  if (state.contentLoading || state.availabilityLoading) {
    return (
      <div className={containerClass}>
        <div className={contentClass}>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">
                {state.contentLoading && state.availabilityLoading 
                  ? 'Loading form...' 
                  : state.contentLoading 
                    ? 'Loading form content...' 
                    : 'Loading trainer availability...'}
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={containerClass}>
      <div className={contentClass}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {state.step === 'confirmation' 
                ? '🎉 Booking Complete!' 
                : (state.formContent?.form_title ? `${state.formContent.form_title} with ${trainer.name}` : `Book a Session with ${trainer.name}`)}
            </h2>
            {state.step !== 'confirmation' && (
              <p className="text-sm text-gray-500 mt-1">
                {state.formContent?.form_subtitle || 'Complete the steps below to book your session'}
              </p>
            )}
          </div>
          {isModal && onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Icon name="x" className="w-6 h-6" />
            </button>
          )}
        </div>



        {/* Progress Steps */}
        {state.step !== 'confirmation' && (
          <div className="mb-8">
                      <div className="flex items-start">
            {[
              { 
                key: 'session-type', 
                name: state.formContent?.step_session_type?.step_label || 'Session Type' 
              },
              { 
                key: 'datetime', 
                name: state.formContent?.step_date_and_time?.[0]?.step_label || 'Date & Time' 
              },
              { 
                key: 'client-info', 
                name: state.formContent?.step_user_info?.step_label || 'Your Info' 
              },
              { 
                key: 'summary', 
                name: state.formContent?.step_summary?.step_label || 'Summary' 
              }
            ].map((stepInfo, index) => {
                const currentIndex = ['session-type', 'datetime', 'client-info', 'summary'].indexOf(state.step)
                const isCompleted = index < currentIndex
                const isCurrent = index === currentIndex
                const isNextLineCompleted = index < currentIndex
                
                return (
                  <React.Fragment key={stepInfo.key}>
                    {/* Step */}
                    <div className="flex flex-col items-center">
                      {/* Step Circle */}
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-medium border-2 ${
                        isCompleted 
                          ? 'bg-green-500 border-green-500 text-white' :
                        isCurrent 
                          ? 'bg-blue-500 border-blue-500 text-white' :
                        'bg-white border-gray-300 text-gray-400'
                      }`}>
                        {index + 1}
                      </div>
                      
                      {/* Step Name */}
                      <div className="mt-3 text-center">
                        <div className={`text-sm font-medium ${
                          isCompleted 
                            ? 'text-green-600' :
                          isCurrent 
                            ? 'text-blue-600' :
                          'text-gray-400'
                        }`}>
                          {stepInfo.name}
                        </div>
                      </div>
                    </div>
                    
                    {/* Connecting Line */}
                    {index < 3 && (
                      <div className="flex-1 flex items-center px-4 pt-6">
                        <div className={`w-full h-0.5 ${
                          isNextLineCompleted ? 'bg-green-500' : 'bg-gray-200'
                        }`}></div>
                      </div>
                    )}
                  </React.Fragment>
                )
              })}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="mb-8">
          {renderStepContent()}
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center pt-6 border-t border-gray-100">
          <div>
            {state.step !== 'session-type' && state.step !== 'confirmation' && (
              <Button 
                variant="outline" 
                onClick={prevStep}
              >
                {state.formContent?.button_previous_text || 'Previous'}
              </Button>
            )}
          </div>
          <div className="flex space-x-3">
            {state.step === 'confirmation' ? (
              <Button 
                onClick={onClose}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <Icon name="check" className="w-4 h-4 mr-2" />
                {state.formContent?.button_done_text || 'Done'}
              </Button>
            ) : state.step === 'summary' ? (
              <Button 
                onClick={handleSubmit}
                disabled={state.loading}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {state.loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Booking...</span>
                  </>
                ) : (
                  <>
                    <span>{state.formContent?.button_confirm_text || 'Confirm Booking'}</span>
                  </>
                )}
              </Button>
            ) : (
              <Button 
                onClick={nextStep}
                disabled={!isStepValid()}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <span>{state.formContent?.button_continue_text || 'Continue'}</span>
                <Icon name="arrow-right" className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookSession 