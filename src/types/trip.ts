// Trip data types for storage and management

import type { MockAppointment } from '../utils/appointmentMocker';

export interface Trip {
  id: string;
  routeName: string;
  from: string;
  to: string;
  departureTime: Date;
  arrivalTime: Date;
  status: 'planned' | 'active' | 'completed' | 'delayed';
  currentDelay?: number; // minutes
  appointmentCount: number;
  createdAt: Date;
  routeId: string; // Reference to the mock route
  appointments: MockAppointment[]; // Opgeslagen afspraken met tracker status
}

export interface TripStorage {
  trips: Trip[];
  activeTrip?: string; // ID of currently monitored trip
}
