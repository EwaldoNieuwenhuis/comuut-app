// LocalStorage utilities for trip management

import type { Trip, TripStorage } from '../types/trip';

const STORAGE_KEY = 'comuut_trips';

export const tripStorage = {
  // Load all trips from localStorage
  loadTrips(): Trip[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      
      const storage: TripStorage = JSON.parse(data);
      // Convert date strings back to Date objects
      return storage.trips.map(trip => ({
        ...trip,
        departureTime: new Date(trip.departureTime),
        arrivalTime: new Date(trip.arrivalTime),
        createdAt: new Date(trip.createdAt)
      }));
    } catch (error) {
      console.error('Error loading trips:', error);
      return [];
    }
  },

  // Save a new trip
  saveTrip(trip: Trip): void {
    const trips = this.loadTrips();
    trips.push(trip);
    this.saveAll(trips);
  },

  // Update existing trip
  updateTrip(tripId: string, updates: Partial<Trip>): void {
    const trips = this.loadTrips();
    const index = trips.findIndex(t => t.id === tripId);
    if (index !== -1) {
      trips[index] = { ...trips[index], ...updates };
      this.saveAll(trips);
    }
  },

  // Delete a trip
  deleteTrip(tripId: string): void {
    const trips = this.loadTrips().filter(t => t.id !== tripId);
    this.saveAll(trips);
  },

  // Get single trip by ID
  getTrip(tripId: string): Trip | undefined {
    return this.loadTrips().find(t => t.id === tripId);
  },

  // Save all trips to localStorage
  saveAll(trips: Trip[]): void {
    const storage: TripStorage = { trips };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
  },

  // Get active trip ID
  getActiveTrip(): string | undefined {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return undefined;
      const storage: TripStorage = JSON.parse(data);
      return storage.activeTrip;
    } catch {
      return undefined;
    }
  },

  // Set active trip
  setActiveTrip(tripId: string | undefined): void {
    const trips = this.loadTrips();
    const storage: TripStorage = { trips, activeTrip: tripId };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
  }
};
