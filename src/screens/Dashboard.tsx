import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, MapPin, Clock, Users, Trash2, Eye, AlertCircle,
  Calendar, Activity, CheckCircle2
} from 'lucide-react';
import { tripStorage } from '../utils/tripStorage';
import type { Trip } from '../types/trip';
import './Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [filter, setFilter] = useState<'all' | 'active' | 'planned' | 'completed'>('all');

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = () => {
    const loadedTrips = tripStorage.loadTrips();
    // Sort by creation date (newest first)
    loadedTrips.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    setTrips(loadedTrips);
  };

  const handleNewTrip = () => {
    navigate('/new-trip');
  };

  const handleMonitorTrip = (trip: Trip) => {
    // Set this trip as active
    tripStorage.setActiveTrip(trip.id);
    
    // Create a minimal route object from trip data
    const route = {
      id: trip.routeId,
      name: trip.routeName,
      departure: formatTimeFromDate(trip.departureTime),
      arrival: formatTimeFromDate(trip.arrivalTime),
      duration: calculateDuration(trip.departureTime, trip.arrivalTime),
      changes: 0, // We don't store this, default to 0
      steps: []
    };
    
    // Gebruik opgeslagen appointments uit trip (niet opnieuw genereren!)
    const appointments = trip.appointments || [];
    
    // Navigate to travel monitor with complete data
    navigate('/travel', { 
      state: { 
        trip, 
        route, 
        from: trip.from, 
        to: trip.to,
        appointments 
      } 
    });
  };

  // Helper to format Date to HH:MM string
  const formatTimeFromDate = (date: Date): string => {
    return date.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  };

  // Helper to calculate duration between two dates
  const calculateDuration = (start: Date, end: Date): string => {
    const diffMs = end.getTime() - start.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMins / 60);
    const minutes = diffMins % 60;
    return `${hours}u ${minutes}m`;
  };

  const handleDeleteTrip = (tripId: string) => {
    if (confirm('Weet je zeker dat je deze reis wilt verwijderen?')) {
      tripStorage.deleteTrip(tripId);
      loadTrips();
    }
  };

  const filteredTrips = trips.filter(trip => {
    if (filter === 'all') return true;
    return trip.status === filter;
  });

  const getStatusBadge = (status: Trip['status']) => {
    const badges = {
      planned: { label: 'Gepland', className: 'status-planned' },
      active: { label: 'Onderweg', className: 'status-active' },
      delayed: { label: 'Vertraagd', className: 'status-delayed' },
      completed: { label: 'Voltooid', className: 'status-completed' }
    };
    const badge = badges[status];
    return <span className={`status-badge ${badge.className}`}>{badge.label}</span>;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Vandaag';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Morgen';
    }
    return date.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
  };

  const activeCount = trips.filter(t => t.status === 'active' || t.status === 'delayed').length;
  const plannedCount = trips.filter(t => t.status === 'planned').length;
  const completedCount = trips.filter(t => t.status === 'completed').length;

  // Get user name (could be from auth context later)
  const userName = 'Ingrid';
  
  // Generate friendly greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Goedemorgen';
    if (hour < 18) return 'Goedemiddag';
    return 'Goedenavond';
  };

  // Generate contextual message
  const getContextMessage = () => {
    if (trips.length === 0) {
      return 'Welkom! Begin met het toevoegen van je eerste reis.';
    }
    if (activeCount > 0) {
      return `Je hebt ${activeCount} actieve ${activeCount === 1 ? 'reis' : 'reizen'} onderweg.`;
    }
    if (plannedCount > 0) {
      return `Je hebt ${plannedCount} ${plannedCount === 1 ? 'reis gepland' : 'reizen gepland'}.`;
    }
    return `Je hebt ${trips.length} ${trips.length === 1 ? 'reis' : 'reizen'} in totaal.`;
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-title">
            <div className="header-logo"></div>
            <div>
              <h1>{getGreeting()}, {userName}! 👋</h1>
              <p className="subtitle">{getContextMessage()}</p>
            </div>
          </div>
        </div>
        <div className="header-stats">
          <div className="stat-card stat-active">
            <div className="stat-icon">
              <Activity size={32} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{activeCount}</span>
              <span className="stat-label">Actief</span>
            </div>
          </div>
          <div className="stat-card stat-planned">
            <div className="stat-icon">
              <Calendar size={32} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{plannedCount}</span>
              <span className="stat-label">Gepland</span>
            </div>
          </div>
          <div className="stat-card stat-completed">
            <div className="stat-icon">
              <CheckCircle2 size={32} />
            </div>
            <div className="stat-content">
              <span className="stat-value">{completedCount}</span>
              <span className="stat-label">Voltooid</span>
            </div>
          </div>
        </div>
      </div>

      <button className="new-trip-button" onClick={handleNewTrip}>
        <Plus size={32} />
        <span>Nieuwe reis toevoegen</span>
      </button>

      <div className="filter-tabs">
        <button
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          Alle reizen
        </button>
        <button
          className={filter === 'active' ? 'active' : ''}
          onClick={() => setFilter('active')}
        >
          Actief ({activeCount})
        </button>
        <button
          className={filter === 'planned' ? 'active' : ''}
          onClick={() => setFilter('planned')}
        >
          Gepland ({plannedCount})
        </button>
        <button
          className={filter === 'completed' ? 'active' : ''}
          onClick={() => setFilter('completed')}
        >
          Voltooid
        </button>
      </div>

      <div className="trips-container">
        {filteredTrips.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-image"></div>
            <h3>Geen reizen gevonden</h3>
            <p>
              {filter === 'all' 
                ? 'Voeg je eerste reis toe om te beginnen met monitoren'
                : `Je hebt geen ${filter === 'active' ? 'actieve' : filter === 'planned' ? 'geplande' : 'voltooide'} reizen`
              }
            </p>
            {filter === 'all' ? (
              <button className="empty-action-btn" onClick={handleNewTrip}>
                <Plus size={24} />
                Nieuwe reis toevoegen
              </button>
            ) : null}
          </div>
        ) : (
          <div className="trips-grid">
            {filteredTrips.map(trip => (
              <div key={trip.id} className={`trip-card ${trip.status}`}>
                <div className="trip-card-header">
                  <div className="trip-route">
                    <h3>{trip.routeName}</h3>
                    {getStatusBadge(trip.status)}
                  </div>
                  {trip.status === 'delayed' && trip.currentDelay ? (
                    <div className="delay-indicator">
                      <AlertCircle size={20} />
                      <span>+{trip.currentDelay} min</span>
                    </div>
                  ) : null}
                </div>

                <div className="trip-details">
                  <div className="detail-row">
                    <MapPin size={26} />
                    <div className="route-info">
                      <span className="from">{trip.from}</span>
                      <span className="arrow">→</span>
                      <span className="to">{trip.to}</span>
                    </div>
                  </div>

                  <div className="detail-row">
                    <Clock size={26} />
                    <div className="time-info">
                      <span>{formatDate(trip.departureTime)} {formatTime(trip.departureTime)}</span>
                      <span className="separator">•</span>
                      <span>Aankomst {formatTime(trip.arrivalTime)}</span>
                    </div>
                  </div>

                  <div className="detail-row">
                    <Users size={26} />
                    <span>{trip.appointmentCount} afspraken</span>
                  </div>
                </div>

                <div className="trip-actions">
                  <button
                    className="monitor-btn"
                    onClick={() => handleMonitorTrip(trip)}
                  >
                    <Eye size={22} />
                    <span>Monitor reis</span>
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteTrip(trip.id)}
                    title="Verwijder reis"
                  >
                    <Trash2 size={22} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
