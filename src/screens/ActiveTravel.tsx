import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Train, Clock, Navigation, Calendar, User, Settings as SettingsIcon, MapPin, ArrowRight, AlertCircle, CheckCircle, Zap, Home } from 'lucide-react'
import { generateMockAppointments, type MockAppointment, formatAppointmentTime } from '../utils/appointmentMocker'
import { tripStorage } from '../utils/tripStorage'
import type { Trip } from '../types/trip'
import './ActiveTravel.css'

interface RouteStep {
  type: 'walk' | 'train' | 'bus' | 'tram'
  description: string
  duration: string
  departure?: string
  arrival?: string
  platform?: string
}

interface RouteData {
  id: string
  name: string
  departure: string
  arrival: string
  duration: string
  changes: number
  platform?: string
  price?: number
  delay?: number
  steps: RouteStep[]
  travelClass?: string
  occupancy?: string
  availableSeats?: number
}

// Notificatie settings interface
export interface NotificationSettings {
  whatsapp: boolean
  email: boolean
  sms: boolean
  messageTemplate: string
}

export default function ActiveTravel() {
  const location = useLocation()
  const navigate = useNavigate()
  const { route, from, to, appointments: passedAppointments, trip } = location.state as { 
    route?: RouteData; 
    from?: string; 
    to?: string;
    appointments?: MockAppointment[];
    trip?: Trip;
  } || {}
  
  const [mockAppointments, setMockAppointments] = useState<MockAppointment[]>(passedAppointments || [])
  const [currentDelay, setCurrentDelay] = useState(route?.delay || 0)
  const [globalNotificationsSent, setGlobalNotificationsSent] = useState(0)
  const [lastNotificationTime, setLastNotificationTime] = useState<string | null>(null)
  
  // Random calendar provider voor realistische weergave
  const calendarProvider = ['Google Agenda', 'Outlook Agenda', 'Apple Calendar', 'iCloud Agenda'][Math.floor(Math.random() * 4)]
  
  // Global tracker interval reference
  const trackerIntervalRef = useRef<number | null>(null)

  // Redirect als geen route data
  useEffect(() => {
    if (!route) {
      navigate('/')
    }
  }, [route, navigate])

  // Genereer mock afspraken bij mount (alleen als niet al meegegeven)
  useEffect(() => {
    if (route?.arrival && mockAppointments.length === 0) {
      const appointments = generateMockAppointments(route.arrival)
      setMockAppointments(appointments)
    }
  }, [route, mockAppointments.length])

  // Cleanup tracker bij unmount
  useEffect(() => {
    return () => {
      if (trackerIntervalRef.current) {
        clearInterval(trackerIntervalRef.current)
        trackerIntervalRef.current = null
      }
    }
  }, [])

  // Start/stop global delay tracker wanneer er minimaal 1 actieve afspraak is
  useEffect(() => {
    const hasActiveTrackers = mockAppointments.some(apt => apt.trackerActive)
    
    if (hasActiveTrackers && !trackerIntervalRef.current) {
      startGlobalDelayTracker()
    } else if (!hasActiveTrackers && trackerIntervalRef.current) {
      clearInterval(trackerIntervalRef.current)
      trackerIntervalRef.current = null
    }
  }, [mockAppointments])

  // Toggle vertragingstracker voor specifieke afspraak
  const handleToggleAppointmentTracker = (appointmentId: string) => {
    setMockAppointments(prev => {
      const updatedAppointments = prev.map(apt => {
        if (apt.id === appointmentId) {
          const newTrackerState = !apt.trackerActive
          console.log(`${newTrackerState ? '✅ Tracker geactiveerd' : '⏹️ Tracker uitgeschakeld'} voor afspraak: ${apt.title}`)
          
          return {
            ...apt,
            trackerActive: newTrackerState,
          }
        }
        return apt
      })
      
      // Sla de updated appointments op in het trip object (localStorage)
      if (trip?.id) {
        tripStorage.updateTrip(trip.id, { appointments: updatedAppointments })
        console.log('💾 Tracker status opgeslagen in localStorage')
      }
      
      return updatedAppointments
    })
  }

  // Start automatische vertragingstracker (global, checks alle actieve afspraken)
  const startGlobalDelayTracker = () => {
    // Random interval tussen 10-20 seconden
    const interval = (Math.floor(Math.random() * 11) + 10) * 1000

    trackerIntervalRef.current = window.setInterval(() => {
      // 30% kans op het detecteren van een vertraging
      const hasNewDelay = Math.random() < 0.3

      if (hasNewDelay) {
        // Genereer random extra vertraging (1-10 minuten)
        const extraDelay = Math.floor(Math.random() * 10) + 1
        const newTotalDelay = currentDelay + extraDelay

        setCurrentDelay(newTotalDelay)
        console.log(`⚠️ Nieuwe vertraging gedetecteerd: +${extraDelay} min (totaal: ${newTotalDelay} min)`)

        // Verstuur notificaties naar alle actieve afspraken
        sendNotificationsToActiveAppointments(extraDelay, newTotalDelay)
      }
    }, interval)

    console.log(`🔄 Global delay tracker gestart (interval: ${interval / 1000}s)`)
  }

  // Verstuur notificaties naar alle attendees van actieve afspraken
  const sendNotificationsToActiveAppointments = (delayMinutes: number, _totalDelay: number) => {
    const activeAppointments = mockAppointments.filter(apt => apt.trackerActive)
    
    if (activeAppointments.length === 0) return

    let totalNotifications = 0

    activeAppointments.forEach(apt => {
      // Verstuur naar elke attendee van deze afspraak
      apt.attendees.forEach(attendee => {
        // Get notification settings from localStorage (fallback to all enabled)
        const settings: NotificationSettings = JSON.parse(
          localStorage.getItem('notificationSettings') || 
          '{"whatsapp":true,"email":true,"sms":true,"messageTemplate":"Hoi {naam}, ik loop {vertraging} minuten vertraging op. Nieuwe aankomst: {aankomst}. Afspraak: {afspraak}"}'
        )

        // Replace template variables
        const message = settings.messageTemplate
          .replace('{naam}', attendee.name.split(' ')[0])
          .replace('{vertraging}', delayMinutes.toString())
          .replace('{aankomst}', route?.arrival || 'onbekend')
          .replace('{afspraak}', apt.title)

        // Send via enabled channels
        if (settings.whatsapp) {
          console.log(`📱 WhatsApp → ${attendee.name}: ${message}`)
        }
        if (settings.email) {
          console.log(`📧 Email → ${attendee.email}: ${message}`)
        }
        if (settings.sms) {
          console.log(`💬 SMS → ${attendee.phone}: ${message}`)
        }

        totalNotifications++
      })

      // Update notification count voor deze afspraak
      setMockAppointments(prev => {
        const updated = prev.map(a => 
          a.id === apt.id 
            ? { ...a, notificationsSent: (a.notificationsSent || 0) + apt.attendees.length }
            : a
        )
        
        // Sla ook notification count op in localStorage
        if (trip?.id) {
          tripStorage.updateTrip(trip.id, { appointments: updated })
        }
        
        return updated
      })
    })

    setGlobalNotificationsSent(prev => prev + totalNotifications)
    setLastNotificationTime(new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }))
    
    console.log(`✅ ${totalNotifications} notificaties verstuurd naar ${activeAppointments.length} afspraken`)
  }

  // Return vroeg als geen route
  if (!route) {
    return null
  }

  // Helper functie voor priority badge kleur
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'priority-high'
      case 'medium': return 'priority-medium'
      case 'low': return 'priority-low'
      default: return ''
    }
  }

  // Helper functie voor appointment type icon
  const getAppointmentIcon = (type: string) => {
    switch (type) {
      // Werk
      case 'meeting': return '👥'
      case 'lunch': return '🍽️'
      case 'presentation': return '📊'
      case 'coffee': return '☕'
      case 'call': return '📞'
      case 'work': return '💼'
      // Sport & Gezondheid
      case 'sport': return '🏃'
      case 'appointment': return '🏥'
      // Privé & Familie
      case 'personal': return '👤'
      case 'shopping': return '🛒'
      case 'family': return '👨‍👩‍👧‍👦'
      default: return '📅'
    }
  }

  return (
    <div className="active-travel">
      {/* Header */}
      <div className="header">
        <button className="back-btn" onClick={() => navigate('/')}>
          <Home size={20} />
          <span>Dashboard</span>
        </button>
        <button className="settings-btn" onClick={() => navigate('/settings')}>
          <SettingsIcon size={24} />
        </button>
      </div>

      {/* Route Samenvatting */}
      <div className="route-summary">
        <div className="route-summary-hero"></div>
        <h1>Jouw reis naar {to || route.name}</h1>
        <div className="summary-grid">
          <div className="summary-item">
            <MapPin className="summary-icon" />
            <div>
              <p className="summary-label">Van</p>
              <p className="summary-value">{from || 'Vertrek'}</p>
            </div>
          </div>
          <div className="summary-item">
            <Clock className="summary-icon" />
            <div>
              <p className="summary-label">Vertrek</p>
              <p className="summary-value">{route.departure}</p>
            </div>
          </div>
          <div className="summary-item">
            <ArrowRight className="summary-icon" />
            <div>
              <p className="summary-label">Reisduur</p>
              <p className="summary-value">{route.duration}</p>
            </div>
          </div>
          <div className="summary-item">
            <MapPin className="summary-icon" />
            <div>
              <p className="summary-label">Naar</p>
              <p className="summary-value">{to || 'Bestemming'}</p>
            </div>
          </div>
          <div className="summary-item">
            <Clock className="summary-icon" />
            <div>
              <p className="summary-label">Aankomst</p>
              <p className="summary-value">{route.arrival}</p>
            </div>
          </div>
          <div className="summary-item">
            <Train className="summary-icon" />
            <div>
              <p className="summary-label">Overstappen</p>
              <p className="summary-value">{route.changes}x</p>
            </div>
          </div>
        </div>
        {route.travelClass && (
          <div className="travel-class-badge">{route.travelClass}</div>
        )}
      </div>

      {/* Reisverloop */}
      <div className="route-overview">
        <h2>Gedetailleerd reisverloop</h2>
        {route.steps.map((step, index) => (
          <div key={index} className="travel-step">
            <div className="step-icon">
              {step.type === 'walk' ? (
                <Navigation className="icon walk-icon" />
              ) : (
                <Train className="icon train-icon" />
              )}
            </div>
            <div className="step-content">
              <h3>{step.description}</h3>
              <div className="step-details">
                <span className="duration">
                  <Clock size={16} />
                  {step.duration}
                </span>
                {step.departure && step.arrival && (
                  <span className="time">{step.departure} - {step.arrival}</span>
                )}
                {step.platform && <span className="platform">{step.platform}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mock Afspraken Sectie */}
      {mockAppointments.length > 0 && (
        <div className="calendar-section">
          <div className="calendar-header">
            <Calendar className="calendar-icon" />
            <h2>Afspraken uit uw agenda</h2>
          </div>
          <p className="calendar-note">
            Op basis van uw <strong>{calendarProvider}</strong> hebben we deze afspraken gevonden na uw reis:
          </p>

          <div className="appointments-list">
            {mockAppointments.map((appointment) => (
              <div key={appointment.id} className="appointment-card">
                <div className="appointment-header">
                  <div className="appointment-title-row">
                    <span className="appointment-icon">{getAppointmentIcon(appointment.type)}</span>
                    <h3>{appointment.title}</h3>
                  </div>
                  <span className={`priority-badge ${getPriorityColor(appointment.priority)}`}>
                    {appointment.priority}
                  </span>
                </div>
                
                <div className="appointment-details">
                  <div className="appointment-time-row">
                    <Clock size={16} />
                    <span>{formatAppointmentTime(appointment.startTime)} - {formatAppointmentTime(appointment.endTime)}</span>
                    <span className="duration-badge">{appointment.duration} min</span>
                  </div>
                  {appointment.location && (
                    <div className="appointment-location">
                      <MapPin size={16} />
                      <span>{appointment.location}</span>
                    </div>
                  )}
                </div>

                {/* Attendees Sectie */}
                <div className="attendees-section">
                  <div className="attendees-header">
                    <User size={16} />
                    <span>Deelnemers ({appointment.attendees.length})</span>
                  </div>
                  <div className="attendees-grid">
                    {appointment.attendees.map((attendee) => (
                      <div 
                        key={attendee.id} 
                        className="attendee-avatar-card"
                        onClick={() => navigate(`/person/${attendee.id}`)}
                        title={`${attendee.name} - ${attendee.role}`}
                      >
                        <div className="attendee-avatar">{attendee.avatar}</div>
                        <div className="attendee-info">
                          <span className="attendee-name">{attendee.name}</span>
                          <span className="attendee-role">{attendee.role}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Per-Afspraak Tracker Toggle */}
                <div 
                  className={`appointment-tracker-toggle ${appointment.trackerActive ? 'active' : ''}`}
                  onClick={() => handleToggleAppointmentTracker(appointment.id)}
                >
                  <div className="tracker-content">
                    <div className="tracker-icon-small">
                      <Zap size={20} className={appointment.trackerActive ? 'active' : ''} />
                    </div>
                    <div className="tracker-text-small">
                      <span className="tracker-label">
                        {appointment.trackerActive ? '✅ Updates actief' : 'Activeer updates'}
                      </span>
                      {appointment.trackerActive && appointment.notificationsSent && appointment.notificationsSent > 0 ? (
                        <span className="tracker-status-small">
                          {appointment.notificationsSent} notificaties verstuurd
                        </span>
                      ) : null}
                    </div>
                    <div className="tracker-switch-small">
                      <input
                        type="checkbox"
                        checked={appointment.trackerActive || false}
                        onChange={(e) => e.stopPropagation()}
                        readOnly
                      />
                      <label></label>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vertragingstracker Sectie */}
      <div className="delay-section">
        {currentDelay > 0 && (
          <div className="delay-warning">
            <div className="delay-info">
              <AlertCircle size={24} />
              <div>
                <h3>Vertraging gedetecteerd</h3>
                <p>Je reis heeft momenteel {currentDelay} minuten vertraging.</p>
              </div>
            </div>
          </div>
        )}

        {/* Global Tracker Status - Toon alleen als er actieve afspraken zijn */}
        {mockAppointments.some(apt => apt.trackerActive) && (
          <div className="global-tracker-status">
            <div className="status-header">
              <Zap size={20} className="active" />
              <h3>Actieve vertragingstracker</h3>
            </div>
            <div className="status-grid">
              <div className="status-item">
                <span className="status-label">Actieve afspraken:</span>
                <span className="status-value">
                  {mockAppointments.filter(apt => apt.trackerActive).length} / {mockAppointments.length}
                </span>
              </div>
              {globalNotificationsSent > 0 ? (
                <>
                  <div className="status-item">
                    <span className="status-label">Totaal notificaties:</span>
                    <span className="status-value">{globalNotificationsSent}</span>
                  </div>
                  {lastNotificationTime ? (
                    <div className="status-item">
                      <span className="status-label">Laatste update:</span>
                      <span className="status-value">{lastNotificationTime}</span>
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
            <div className="status-info-box">
              <CheckCircle size={16} />
              <span>Updates worden automatisch verstuurd wanneer vertragingen worden gedetecteerd</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
