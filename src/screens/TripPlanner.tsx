import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Clock, Calendar, Train, History, Star, TrendingUp, ArrowRight, Euro, Navigation, ArrowLeft } from 'lucide-react'
import { mockDataService } from '../services/mockDataService'
import { generateFallbackRoutes } from '../utils/mockDataGenerator'
import type { RouteDataPoint } from '../utils/mockDataGenerator'
import { tripStorage } from '../utils/tripStorage'
import { generateMockAppointments } from '../utils/appointmentMocker'
import type { Trip } from '../types/trip'
import './TripPlanner.css'

interface RouteOption {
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
  co2Emissions?: number
  weather?: string
}

interface RouteStep {
  type: 'walk' | 'train' | 'bus' | 'tram'
  description: string
  duration: string
  departure?: string
  arrival?: string
  platform?: string
}

interface SearchHistory {
  from: string
  to: string
  timestamp: number
  frequency: number
}

interface FavoriteLocation {
  name: string
  address: string
  icon: string
}

export default function TripPlanner() {
  const navigate = useNavigate()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [time, setTime] = useState('18:00')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [isArrival, setIsArrival] = useState(true)
  const [showResults, setShowResults] = useState(false)
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([])
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null)
  const [routes, setRoutes] = useState<RouteOption[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isFallbackMode, setIsFallbackMode] = useState(false)

  // Favorite locations
  const favoriteLocations: FavoriteLocation[] = [
    { name: 'Campus 2', address: 'Zwolle', icon: '🏢' },
    { name: 'Thuis', address: 'Amsterdam Oost', icon: '🏠' },
    { name: 'Kantoor', address: 'Utrecht Centraal', icon: '💼' },
  ]

  // Location name mapping for mockDataService
  const getLocationId = (locationName: string): string => {
    const mapping: Record<string, string> = {
      'amsterdam centraal': 'ams-cs',
      'amsterdam cs': 'ams-cs',
      'amsterdam oost': 'ams-east',
      'amsterdam': 'ams-cs',
      'utrecht centraal': 'utrecht-cs',
      'utrecht cs': 'utrecht-cs',
      'utrecht': 'utrecht-cs',
      'zwolle': 'zwolle',
      'campus 2': 'campus-2',
      'amersfoort': 'amersfoort',
      'schiphol': 'schiphol',
    }
    return mapping[locationName.toLowerCase()] || locationName.toLowerCase()
  }

  // Convert RouteDataPoint to RouteOption
  const convertToRouteOption = (data: RouteDataPoint): RouteOption => {
    return {
      id: data.dataPointId,
      name: data.routeName,
      departure: data.departureTime,
      arrival: data.arrivalTime,
      duration: `${Math.floor(data.actualDuration / 60)}u ${data.actualDuration % 60}m`,
      changes: data.changes,
      platform: data.steps.find(s => s.type === 'train')?.platform,
      price: data.currentPrice,
      delay: data.delay,
      travelClass: data.travelClass,
      occupancy: data.occupancyLevel,
      availableSeats: data.seatsAvailable,
      co2Emissions: data.co2Emission,
      weather: data.weather,
      steps: data.steps.map(step => ({
        type: step.type as 'walk' | 'train' | 'bus' | 'tram',
        description: step.description,
        duration: `${step.duration} min`,
        departure: step.departure,
        arrival: step.arrival,
        platform: step.platform,
      })),
    }
  }

  // Filter routes based on time and arrival/departure setting
  const filterRoutesByTime = (routeData: RouteDataPoint[], selectedTime: string, isArrivalMode: boolean): RouteDataPoint[] => {
    return routeData.filter(route => {
      if (isArrivalMode) {
        // Voor aankomst: toon alleen routes die aankomen vóór of op de gekozen tijd
        return route.arrivalTime <= selectedTime
      } else {
        // Voor vertrek: toon alleen routes die vertrekken ná of op de gekozen tijd
        return route.departureTime >= selectedTime
      }
    })
  }

  // Load search history from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('comuut-search-history')
    if (stored) {
      setSearchHistory(JSON.parse(stored))
    }
  }, [])

  const handleUseMyLocation = () => {
    setFrom('Amsterdam Centraal')
  }

  const saveToHistory = (from: string, to: string) => {
    const newHistory = [...searchHistory]
    const existingIndex = newHistory.findIndex(
      h => h.from === from && h.to === to
    )
    
    if (existingIndex >= 0) {
      newHistory[existingIndex].frequency++
      newHistory[existingIndex].timestamp = Date.now()
    } else {
      newHistory.push({ from, to, timestamp: Date.now(), frequency: 1 })
    }
    
    // Keep only last 10 searches
    const sorted = newHistory
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 10)
    
    setSearchHistory(sorted)
    localStorage.setItem('comuut-search-history', JSON.stringify(sorted))
  }

  const handleSearch = async () => {
    if (from && to) {
      setIsSearching(true)
      setIsFallbackMode(false)
      saveToHistory(from, to)
      
      try {
        // Initialize mockDataService if needed
        mockDataService.initialize()
        
        // Get location IDs
        const fromId = getLocationId(from)
        const toId = getLocationId(to)
        
        // Get all routes between locations
        let allRoutes = mockDataService.getRoutesBetween(fromId, toId)
        
        // Filter based on time and arrival/departure setting
        let filteredRoutes = filterRoutesByTime(allRoutes, time, isArrival)
        
        // Check if we have no results - activate fallback generator
        if (filteredRoutes.length === 0) {
          console.log('No routes found, generating fallback routes...')
          
          // Activate fallback mode for special loading message
          setIsFallbackMode(true)
          setShowResults(true) // This will show the loading state
          
          // Wait a bit to show the loading state (simulate search)
          await new Promise(resolve => setTimeout(resolve, 1800))
          
          // Generate fallback routes
          const fallbackRoutes = generateFallbackRoutes({
            from: fromId,
            to: toId,
            departureTime: isArrival ? undefined : time,
            arrivalTime: isArrival ? time : undefined,
            isArrival: isArrival,
            numRoutes: Math.floor(Math.random() * 5) + 3, // 3-7 routes
          })
          
          filteredRoutes = fallbackRoutes
        }
        
        // Sort by time
        const sortedRoutes = filteredRoutes.sort((a, b) => {
          if (isArrival) {
            // Voor aankomst: sorteer op aankomsttijd (laatste eerst die nog past)
            return b.arrivalTime.localeCompare(a.arrivalTime)
          } else {
            // Voor vertrek: sorteer op vertrektijd (vroegste eerst)
            return a.departureTime.localeCompare(b.departureTime)
          }
        })
        
        // Take top 10 results
        const topRoutes = sortedRoutes.slice(0, 10)
        
        // Convert to RouteOption format
        const convertedRoutes = topRoutes.map(convertToRouteOption)
        
        setRoutes(convertedRoutes)
        setShowResults(true)
      } catch (error) {
        console.error('Error searching routes:', error)
        setRoutes([])
        setShowResults(true)
      } finally {
        setIsSearching(false)
        setIsFallbackMode(false)
      }
    }
  }

  const handleSelectRoute = (route: RouteOption) => {
    // Generate appointments for this trip (after arrival time)
    const appointments = generateMockAppointments(route.arrival);
    
    // Create trip object with appointments
    const newTrip: Trip = {
      id: `trip-${Date.now()}`,
      routeName: route.name,
      from: from,
      to: to,
      departureTime: parseTripTime(route.departure),
      arrivalTime: parseTripTime(route.arrival),
      status: 'planned',
      appointmentCount: appointments.length,
      createdAt: new Date(),
      routeId: route.id,
      appointments: appointments // Sla appointments op in trip
    };
    
    // Save trip to storage (inclusief appointments)
    tripStorage.saveTrip(newTrip);
    tripStorage.setActiveTrip(newTrip.id);
    
    // Navigate to travel monitor with trip and route data
    navigate('/travel', { state: { route, from, to, trip: newTrip, appointments } })
  }

  // Helper function to parse time string to Date object
  const parseTripTime = (timeString: string): Date => {
    const now = new Date();
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date(now);
    date.setHours(hours, minutes, 0, 0);
    
    // If time is before current time, assume it's for tomorrow
    if (date < now) {
      date.setDate(date.getDate() + 1);
    }
    
    return date;
  }

  const handleHistoryClick = (history: SearchHistory) => {
    setFrom(history.from)
    setTo(history.to)
  }

  const handleFavoriteClick = (favorite: FavoriteLocation) => {
    if (!from) {
      setFrom(favorite.address)
    } else {
      setTo(favorite.address)
    }
  }

  const toggleRouteDetails = (routeId: string) => {
    setSelectedRoute(selectedRoute === routeId ? null : routeId)
  }

  // Get most frequent searches
  const frequentSearches = searchHistory
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 3)

  return (
    <div className="trip-planner">
      <div className="header">
        <button className="back-button" onClick={() => navigate('/')}>
          <ArrowLeft size={20} />
          <span>Terug naar Dashboard</span>
        </button>
        <div className="header-hero">
          <div className="header-hero-image"></div>
          <h1>Welkom terug Ingrid</h1>
          <p className="header-subtitle">Plan je volgende reis en blijf op de hoogte van vertragingen</p>
        </div>
      </div>

      {/* Frequent Searches Section */}
      {frequentSearches.length > 0 && !showResults && (
        <div className="frequent-searches">
          <div className="section-header">
            <TrendingUp size={18} />
            <h3>Veelgebruikte routes</h3>
          </div>
          <div className="suggestions-list">
            {frequentSearches.map((search, index) => (
              <button
                key={index}
                className="suggestion-chip"
                onClick={() => handleHistoryClick(search)}
              >
                <History size={16} />
                <span>{search.from} → {search.to}</span>
                {search.frequency > 1 && (
                  <span className="frequency-badge">{search.frequency}×</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Favorite Locations Section */}
      {!showResults && (
        <div className="favorite-locations">
          <div className="onboarding-section">
            <div className="onboarding-image"></div>
            <p className="onboarding-text">Kies je bestemming en wij zorgen ervoor dat je op tijd aankomt</p>
          </div>
          <div className="section-header">
            <Star size={18} />
            <h3>Favoriete locaties</h3>
          </div>
          <div className="favorites-grid">
            {favoriteLocations.map((fav, index) => (
              <button
                key={index}
                className="favorite-card"
                onClick={() => handleFavoriteClick(fav)}
              >
                <span className="fav-icon">{fav.icon}</span>
                <div className="fav-details">
                  <h4>{fav.name}</h4>
                  <p>{fav.address}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="search-form">
        <div className="input-group">
          <label>Van</label>
          <div className="input-wrapper">
            <MapPin className="input-icon" />
            <input
              type="text"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="Vertreklocatie"
            />
          </div>
          <button className="location-btn" onClick={handleUseMyLocation}>
            <MapPin size={16} />
            Gebruik mijn locatie
          </button>
        </div>

        <div className="input-group">
          <label>Naar</label>
          <div className="input-wrapper">
            <MapPin className="input-icon" />
            <input
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="Bestemming"
            />
          </div>
        </div>

        <div className="time-group">
          <div className="input-group half">
            <label>Datum</label>
            <div className="input-wrapper">
              <Calendar className="input-icon" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group half">
            <label>Tijd</label>
            <div className="input-wrapper">
              <Clock className="input-icon" />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="time-type-group">
          <label className="time-type-label">Reistype</label>
          <div className="toggle-buttons">
            <button
              type="button"
              className={`toggle-btn ${!isArrival ? 'active' : ''}`}
              onClick={() => setIsArrival(false)}
            >
              Vertrek
            </button>
            <button
              type="button"
              className={`toggle-btn ${isArrival ? 'active' : ''}`}
              onClick={() => setIsArrival(true)}
            >
              Aankomst
            </button>
          </div>
        </div>

        <button className="search-btn" onClick={handleSearch}>
          Zoek reisopties
        </button>
      </div>

      {showResults && (
        <div className="results-section">
          <h2>Reisopties</h2>
          <p className="results-info">
            {isArrival 
              ? `Aankomst vóór ${time} op ${new Date(date).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}`
              : `Vertrek na ${time} op ${new Date(date).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}`
            }
          </p>
          
          {isSearching ? (
            <div className="loading-state">
              {isFallbackMode ? (
                <>
                  <p className="loading-title">Geen directe routes gevonden</p>
                  <p className="loading-subtitle">We zoeken nu naar alternatieve reismogelijkheden voor u...</p>
                  <p className="loading-detail">Een moment geduld, we genereren enkele voorbeeldroutes</p>
                </>
              ) : (
                <p>Routes aan het zoeken...</p>
              )}
            </div>
          ) : routes.length === 0 ? (
            <div className="no-results">
              <p>Geen routes gevonden tussen {from} en {to} {isArrival ? `met aankomst vóór ${time}` : `met vertrek na ${time}`}</p>
              <p>Probeer een andere tijd of locatie.</p>
            </div>
          ) : (
            <div className="routes-list">
              {routes.map((route) => (
              <div
                key={route.id}
                className={`route-card ${selectedRoute === route.id ? 'expanded' : ''}`}
              >
                <div className="route-main" onClick={() => toggleRouteDetails(route.id)}>
                  <div className="route-header">
                    <Train className="route-icon" />
                    <div className="route-title-section">
                      <h3>{route.name}</h3>
                      <span className="travel-class">{route.travelClass}</span>
                    </div>
                    {route.delay && route.delay > 0 && (
                      <span className="delay-badge">+{route.delay} min</span>
                    )}
                  </div>
                  <div className="route-details">
                    <div className="time-detail">
                      <span className="time">{route.departure}</span>
                      <span className="arrow">→</span>
                      <span className="time">{route.arrival}</span>
                    </div>
                    <div className="route-meta">
                      <span>{route.duration}</span>
                      <span className="separator">•</span>
                      <span>{route.changes} overstap{route.changes !== 1 ? 'pen' : ''}</span>
                      {route.price && (
                        <>
                          <span className="separator">•</span>
                          <span className="price">
                            <Euro size={14} />
                            {route.price.toFixed(2)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <button className="details-toggle">
                    {selectedRoute === route.id ? '▲ Verberg details' : '▼ Toon details'}
                  </button>
                </div>

                {/* Expanded Details */}
                {selectedRoute === route.id && (
                  <div className="route-expanded">
                    <h4>Gedetailleerd reisverloop</h4>
                    <div className="steps-list">
                      {route.steps.map((step, idx) => (
                        <div key={idx} className="step-item">
                          <div className="step-indicator">
                            {step.type === 'walk' ? (
                              <Navigation size={20} className="step-icon-small walk" />
                            ) : (
                              <Train size={20} className="step-icon-small train" />
                            )}
                          </div>
                          <div className="step-info">
                            <p className="step-description">{step.description}</p>
                            <div className="step-meta">
                              <span className="step-duration">{step.duration}</span>
                              {step.departure && step.arrival && (
                                <span className="step-times">
                                  {step.departure} - {step.arrival}
                                </span>
                              )}
                              {step.platform && (
                                <span className="step-platform">{step.platform}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button 
                      className="select-route-btn"
                      onClick={() => handleSelectRoute(route)}
                    >
                      <ArrowRight size={18} />
                      Kies deze route
                    </button>
                  </div>
                )}
              </div>
            ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
