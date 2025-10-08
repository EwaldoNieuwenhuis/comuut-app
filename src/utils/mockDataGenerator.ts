/**
 * Comuut Mock Data Generator
 * 
 * This module generates realistic time-series travel data for the Comuut app.
 * It creates data points at configurable intervals for various routes and locations.
 * 
 * Features:
 * - Configurable data generation (default: 55+ points per hour)
 * - 24-hour time-series data
 * - Realistic delays, prices, and occupancy based on time of day
 * - Easy to extend with new routes and locations
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export type TransportType = 'train' | 'bus' | 'tram' | 'metro' | 'walk';
export type TravelClass = 'Intercity' | 'Sprinter' | 'Sneltrein' | 'Stoptrein' | 'Nachttrein';
export type OccupancyLevel = 'low' | 'medium' | 'high' | 'very-high';
export type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'foggy';

/**
 * Represents a single location in the network
 */
export interface Location {
  id: string;
  name: string;
  type: 'station' | 'bus-stop' | 'address' | 'poi';
  coordinates: {
    lat: number;
    lng: number;
  };
  facilities?: string[];
}

/**
 * Represents a travel step within a route
 */
export interface TravelStep {
  stepId: string;
  type: TransportType;
  description: string;
  from: string;
  to: string;
  distance: number; // in meters
  duration: number; // in minutes
  departure?: string; // HH:MM format
  arrival?: string; // HH:MM format
  platform?: string;
  trainNumber?: string;
  operator?: string;
}

/**
 * Main data point structure for a route at a specific time
 */
export interface RouteDataPoint {
  // Identification
  dataPointId: string;
  timestamp: Date;
  routeId: string;
  
  // Route Information
  routeName: string;
  from: Location;
  to: Location;
  travelClass?: TravelClass;
  
  // Timing
  departureTime: string; // HH:MM
  arrivalTime: string; // HH:MM
  scheduledDuration: number; // in minutes
  actualDuration: number; // in minutes (includes delays)
  
  // Route Details
  steps: TravelStep[];
  totalDistance: number; // in meters
  changes: number;
  
  // Pricing
  basePrice: number;
  currentPrice: number; // can vary based on time/demand
  discount?: number; // percentage
  
  // Status Information
  delay: number; // in minutes
  delayReason?: string;
  cancelled: boolean;
  
  // Capacity & Occupancy
  occupancyLevel: OccupancyLevel;
  seatsAvailable?: number;
  totalSeats?: number;
  
  // Additional Metadata
  weather?: WeatherCondition;
  co2Emission?: number; // in grams
  accessibility: {
    wheelchairAccessible: boolean;
    bikeAllowed: boolean;
    petsAllowed: boolean;
  };
  
  // Real-time indicators
  isRealtime: boolean;
  lastUpdated: Date;
}

/**
 * Configuration for data generation
 */
export interface DataGenerationConfig {
  pointsPerHour: number;
  hoursToGenerate: number;
  startDate: Date;
  includeWeather: boolean;
  includeOccupancy: boolean;
  includeDelays: boolean;
  delayProbability: number; // 0-1
}

// ============================================================================
// PREDEFINED LOCATIONS
// ============================================================================

export const LOCATIONS: Record<string, Location> = {
  AMSTERDAM_CENTRAAL: {
    id: 'ams-cs',
    name: 'Amsterdam Centraal',
    type: 'station',
    coordinates: { lat: 52.3791, lng: 4.9003 },
    facilities: ['wifi', 'toilets', 'shops', 'elevator', 'parking'],
  },
  UTRECHT_CENTRAAL: {
    id: 'utc',
    name: 'Utrecht Centraal',
    type: 'station',
    coordinates: { lat: 52.0889, lng: 5.1098 },
    facilities: ['wifi', 'toilets', 'shops', 'elevator', 'parking', 'restaurant'],
  },
  ZWOLLE: {
    id: 'zwl',
    name: 'Zwolle',
    type: 'station',
    coordinates: { lat: 52.5047, lng: 6.0916 },
    facilities: ['wifi', 'toilets', 'shops', 'elevator'],
  },
  CAMPUS_2_ZWOLLE: {
    id: 'campus-2',
    name: 'Campus 2',
    type: 'address',
    coordinates: { lat: 52.5125, lng: 6.0954 },
  },
  AMSTERDAM_OOST: {
    id: 'ams-oost',
    name: 'Amsterdam Oost',
    type: 'address',
    coordinates: { lat: 52.3611, lng: 4.9382 },
  },
  AMERSFOORT: {
    id: 'amf',
    name: 'Amersfoort Centraal',
    type: 'station',
    coordinates: { lat: 52.1532, lng: 5.3749 },
    facilities: ['wifi', 'toilets', 'shops', 'elevator'],
  },
  SCHIPHOL: {
    id: 'shl',
    name: 'Schiphol Airport',
    type: 'station',
    coordinates: { lat: 52.3086, lng: 4.7617 },
    facilities: ['wifi', 'toilets', 'shops', 'elevator', 'parking', 'luggage-storage'],
  },
};

// ============================================================================
// PREDEFINED ROUTES
// ============================================================================

export interface RouteTemplate {
  id: string;
  name: string;
  from: Location;
  to: Location;
  travelClass: TravelClass;
  baseSteps: Omit<TravelStep, 'stepId' | 'departure' | 'arrival'>[];
  basePrice: number;
  baseDuration: number;
  changes: number;
  frequency: number; // departures per hour
}

export const ROUTE_TEMPLATES: RouteTemplate[] = [
  {
    id: 'rt-ams-zwl-direct',
    name: 'Amsterdam - Zwolle Direct (RS22)',
    from: LOCATIONS.AMSTERDAM_CENTRAAL,
    to: LOCATIONS.CAMPUS_2_ZWOLLE,
    travelClass: 'Sneltrein',
    baseDuration: 81,
    changes: 0,
    basePrice: 18.50,
    frequency: 2,
    baseSteps: [
      {
        type: 'walk',
        description: 'Loop naar Amsterdam Centraal',
        from: 'ams-oost',
        to: 'ams-cs',
        distance: 600,
        duration: 8,
        operator: 'walking',
      },
      {
        type: 'train',
        description: 'RS22 richting Zwolle',
        from: 'ams-cs',
        to: 'zwl',
        distance: 96000,
        duration: 68,
        platform: 'Spoor 5b',
        trainNumber: 'RS22',
        operator: 'NS',
      },
      {
        type: 'walk',
        description: 'Loop naar Campus 2',
        from: 'zwl',
        to: 'campus-2',
        distance: 400,
        duration: 5,
        operator: 'walking',
      },
    ],
  },
  {
    id: 'rt-ams-zwl-utrecht',
    name: 'Amsterdam - Zwolle via Utrecht',
    from: LOCATIONS.AMSTERDAM_CENTRAAL,
    to: LOCATIONS.CAMPUS_2_ZWOLLE,
    travelClass: 'Intercity',
    baseDuration: 73,
    changes: 1,
    basePrice: 22.80,
    frequency: 4,
    baseSteps: [
      {
        type: 'walk',
        description: 'Loop naar Amsterdam Centraal',
        from: 'ams-oost',
        to: 'ams-cs',
        distance: 600,
        duration: 8,
        operator: 'walking',
      },
      {
        type: 'train',
        description: 'IC richting Utrecht',
        from: 'ams-cs',
        to: 'utc',
        distance: 36000,
        duration: 28,
        platform: 'Spoor 7a',
        trainNumber: 'IC800',
        operator: 'NS',
      },
      {
        type: 'train',
        description: 'IC richting Zwolle',
        from: 'utc',
        to: 'zwl',
        distance: 60000,
        duration: 32,
        platform: 'Spoor 3b',
        trainNumber: 'IC1500',
        operator: 'NS',
      },
      {
        type: 'walk',
        description: 'Loop naar Campus 2',
        from: 'zwl',
        to: 'campus-2',
        distance: 400,
        duration: 5,
        operator: 'walking',
      },
    ],
  },
  {
    id: 'rt-ams-zwl-amersfoort',
    name: 'Amsterdam - Zwolle via Amersfoort',
    from: LOCATIONS.AMSTERDAM_CENTRAAL,
    to: LOCATIONS.CAMPUS_2_ZWOLLE,
    travelClass: 'Sprinter',
    baseDuration: 87,
    changes: 2,
    basePrice: 16.90,
    frequency: 2,
    baseSteps: [
      {
        type: 'walk',
        description: 'Loop naar Amsterdam Centraal',
        from: 'ams-oost',
        to: 'ams-cs',
        distance: 600,
        duration: 8,
        operator: 'walking',
      },
      {
        type: 'train',
        description: 'Sprinter richting Amersfoort',
        from: 'ams-cs',
        to: 'amf',
        distance: 42000,
        duration: 35,
        platform: 'Spoor 12',
        trainNumber: 'SPR4000',
        operator: 'NS',
      },
      {
        type: 'train',
        description: 'Sprinter richting Zwolle',
        from: 'amf',
        to: 'zwl',
        distance: 54000,
        duration: 39,
        platform: 'Spoor 4',
        trainNumber: 'SPR4100',
        operator: 'NS',
      },
      {
        type: 'walk',
        description: 'Loop naar Campus 2',
        from: 'zwl',
        to: 'campus-2',
        distance: 400,
        duration: 5,
        operator: 'walking',
      },
    ],
  },
  {
    id: 'rt-utc-ams',
    name: 'Utrecht - Amsterdam',
    from: LOCATIONS.UTRECHT_CENTRAAL,
    to: LOCATIONS.AMSTERDAM_CENTRAAL,
    travelClass: 'Intercity',
    baseDuration: 28,
    changes: 0,
    basePrice: 8.40,
    frequency: 6,
    baseSteps: [
      {
        type: 'train',
        description: 'IC richting Amsterdam',
        from: 'utc',
        to: 'ams-cs',
        distance: 36000,
        duration: 28,
        platform: 'Spoor 8',
        trainNumber: 'IC700',
        operator: 'NS',
      },
    ],
  },
  {
    id: 'rt-ams-schiphol',
    name: 'Amsterdam - Schiphol',
    from: LOCATIONS.AMSTERDAM_CENTRAAL,
    to: LOCATIONS.SCHIPHOL,
    travelClass: 'Sprinter',
    baseDuration: 17,
    changes: 0,
    basePrice: 5.10,
    frequency: 8,
    baseSteps: [
      {
        type: 'train',
        description: 'Sprinter richting Schiphol',
        from: 'ams-cs',
        to: 'shl',
        distance: 14000,
        duration: 17,
        platform: 'Spoor 3',
        trainNumber: 'SPR5000',
        operator: 'NS',
      },
    ],
  },
];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Adds minutes to a time string (HH:MM)
 */
export function addMinutesToTime(time: string, minutes: number): string {
  const [hours, mins] = time.split(':').map(Number);
  const totalMinutes = hours * 60 + mins + minutes;
  const newHours = Math.floor(totalMinutes / 60) % 24;
  const newMins = totalMinutes % 60;
  return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
}

/**
 * Generates a random number within a range
 */
export function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/**
 * Gets occupancy level based on time of day and day of week
 */
export function getOccupancyLevel(hour: number, dayOfWeek: number): OccupancyLevel {
  // Rush hours: 7-9 AM and 5-7 PM on weekdays
  const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
  const isMorningRush = hour >= 7 && hour <= 9;
  const isEveningRush = hour >= 17 && hour <= 19;
  
  if (isWeekday && (isMorningRush || isEveningRush)) {
    return Math.random() > 0.3 ? 'very-high' : 'high';
  }
  
  if (isWeekday && (hour >= 6 && hour <= 20)) {
    return Math.random() > 0.5 ? 'high' : 'medium';
  }
  
  if (hour >= 22 || hour <= 5) {
    return 'low';
  }
  
  return 'medium';
}

/**
 * Calculates delay based on time of day and weather
 */
export function calculateDelay(
  hour: number,
  weather: WeatherCondition,
  delayProbability: number
): { delay: number; reason?: string } {
  if (Math.random() > delayProbability) {
    return { delay: 0 };
  }
  
  let baseDelay = 0;
  let reason: string | undefined;
  
  // Weather-based delays
  if (weather === 'snowy') {
    baseDelay = randomInRange(10, 30);
    reason = 'Weersomstandigheden (sneeuw)';
  } else if (weather === 'rainy' && Math.random() > 0.7) {
    baseDelay = randomInRange(3, 10);
    reason = 'Weersomstandigheden (regen)';
  } else if (weather === 'foggy') {
    baseDelay = randomInRange(5, 15);
    reason = 'Weersomstandigheden (mist)';
  }
  
  // Rush hour delays
  if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
    baseDelay += randomInRange(2, 8);
    reason = reason || 'Drukte op het spoor';
  }
  
  // Random technical issues
  if (Math.random() > 0.9) {
    baseDelay += randomInRange(5, 20);
    reason = 'Technische storing';
  }
  
  // Random signal issues
  if (Math.random() > 0.95) {
    baseDelay += randomInRange(10, 25);
    reason = 'Seinstoring';
  }
  
  return {
    delay: Math.round(baseDelay),
    reason: baseDelay > 0 ? reason : undefined,
  };
}

/**
 * Gets weather based on time and season
 */
export function getWeather(date: Date): WeatherCondition {
  const month = date.getMonth();
  const random = Math.random();
  
  // Winter months (Dec, Jan, Feb)
  if (month === 11 || month === 0 || month === 1) {
    if (random < 0.1) return 'snowy';
    if (random < 0.4) return 'rainy';
    if (random < 0.6) return 'foggy';
    return 'cloudy';
  }
  
  // Summer months (Jun, Jul, Aug)
  if (month >= 5 && month <= 7) {
    if (random < 0.6) return 'sunny';
    if (random < 0.8) return 'cloudy';
    return 'rainy';
  }
  
  // Spring/Fall
  if (random < 0.3) return 'sunny';
  if (random < 0.6) return 'cloudy';
  if (random < 0.85) return 'rainy';
  return 'foggy';
}

/**
 * Calculates dynamic pricing based on time and occupancy
 */
export function calculateDynamicPrice(
  basePrice: number,
  hour: number,
  occupancy: OccupancyLevel,
  dayOfWeek: number
): { currentPrice: number; discount?: number } {
  let multiplier = 1.0;
  
  // Peak pricing
  const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
  if (isWeekday && ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19))) {
    multiplier = 1.25;
  }
  
  // Off-peak discount
  if (hour >= 9 && hour <= 16 && isWeekday) {
    multiplier = 0.85;
    return {
      currentPrice: Math.round(basePrice * multiplier * 100) / 100,
      discount: 15,
    };
  }
  
  // Night discount
  if (hour >= 22 || hour <= 6) {
    multiplier = 0.70;
    return {
      currentPrice: Math.round(basePrice * multiplier * 100) / 100,
      discount: 30,
    };
  }
  
  // Weekend discount
  if (!isWeekday) {
    multiplier = 0.90;
    return {
      currentPrice: Math.round(basePrice * multiplier * 100) / 100,
      discount: 10,
    };
  }
  
  // High occupancy surcharge
  if (occupancy === 'very-high') {
    multiplier = 1.15;
  }
  
  return {
    currentPrice: Math.round(basePrice * multiplier * 100) / 100,
  };
}

// ============================================================================
// MAIN DATA GENERATION FUNCTION
// ============================================================================

/**
 * Generates a single route data point
 */
export function generateRouteDataPoint(
  template: RouteTemplate,
  departureTime: string,
  date: Date,
  config: DataGenerationConfig
): RouteDataPoint {
  const dataPointId = `dp-${template.id}-${date.getTime()}-${departureTime.replace(':', '')}`;
  const hour = parseInt(departureTime.split(':')[0]);
  const dayOfWeek = date.getDay();
  
  // Get dynamic factors
  const weather = config.includeWeather ? getWeather(date) : 'sunny';
  const occupancy = config.includeOccupancy 
    ? getOccupancyLevel(hour, dayOfWeek) 
    : 'medium';
  
  const delayInfo = config.includeDelays
    ? calculateDelay(hour, weather, config.delayProbability)
    : { delay: 0 };
  
  const pricingInfo = calculateDynamicPrice(
    template.basePrice,
    hour,
    occupancy,
    dayOfWeek
  );
  
  // Generate steps with times
  let currentTime = departureTime;
  const steps: TravelStep[] = template.baseSteps.map((step, index) => {
    const stepDeparture = currentTime;
    const stepArrival = addMinutesToTime(currentTime, step.duration);
    currentTime = stepArrival;
    
    return {
      ...step,
      stepId: `${dataPointId}-step-${index}`,
      departure: step.type !== 'walk' ? stepDeparture : undefined,
      arrival: step.type !== 'walk' ? stepArrival : undefined,
    };
  });
  
  const arrivalTime = addMinutesToTime(departureTime, template.baseDuration + delayInfo.delay);
  const totalDistance = template.baseSteps.reduce((sum, step) => sum + step.distance, 0);
  
  // Calculate seats based on occupancy
  const totalSeats = 200;
  const seatsAvailable = occupancy === 'very-high' ? Math.floor(randomInRange(0, 20))
    : occupancy === 'high' ? Math.floor(randomInRange(20, 60))
    : occupancy === 'medium' ? Math.floor(randomInRange(60, 120))
    : Math.floor(randomInRange(120, 180));
  
  return {
    dataPointId,
    timestamp: date,
    routeId: template.id,
    routeName: template.name,
    from: template.from,
    to: template.to,
    travelClass: template.travelClass,
    departureTime,
    arrivalTime,
    scheduledDuration: template.baseDuration,
    actualDuration: template.baseDuration + delayInfo.delay,
    steps,
    totalDistance,
    changes: template.changes,
    basePrice: template.basePrice,
    currentPrice: pricingInfo.currentPrice,
    discount: pricingInfo.discount,
    delay: delayInfo.delay,
    delayReason: delayInfo.reason,
    cancelled: delayInfo.delay > 30 && Math.random() > 0.95,
    occupancyLevel: occupancy,
    seatsAvailable,
    totalSeats,
    weather,
    co2Emission: Math.round(totalDistance * 0.03), // 30g per km average
    accessibility: {
      wheelchairAccessible: true,
      bikeAllowed: template.changes === 0,
      petsAllowed: true,
    },
    isRealtime: true,
    lastUpdated: new Date(date.getTime() + randomInRange(-5, 0) * 60000),
  };
}

/**
 * Generates all data points for a 24-hour period
 */
export function generateDailyRouteData(
  template: RouteTemplate,
  config: DataGenerationConfig
): RouteDataPoint[] {
  const dataPoints: RouteDataPoint[] = [];
  const minutesInterval = 60 / config.pointsPerHour;
  
  // Generate data for each hour
  for (let hour = 0; hour < config.hoursToGenerate; hour++) {
    // Generate multiple departures per hour based on frequency
    const departuresThisHour = template.frequency;
    const departureInterval = 60 / departuresThisHour;
    
    for (let dep = 0; dep < departuresThisHour; dep++) {
      const departureMinute = Math.floor(dep * departureInterval);
      const departureTime = `${String(hour).padStart(2, '0')}:${String(departureMinute).padStart(2, '0')}`;
      
      // Generate data points at specified interval
      for (let point = 0; point < config.pointsPerHour / departuresThisHour; point++) {
        const pointDate = new Date(config.startDate);
        pointDate.setHours(hour);
        pointDate.setMinutes(departureMinute + (point * minutesInterval));
        
        const dataPoint = generateRouteDataPoint(template, departureTime, pointDate, config);
        dataPoints.push(dataPoint);
      }
    }
  }
  
  return dataPoints;
}

/**
 * Generates data for all predefined routes
 */
export function generateAllRoutesData(config: DataGenerationConfig): Map<string, RouteDataPoint[]> {
  const allData = new Map<string, RouteDataPoint[]>();
  
  ROUTE_TEMPLATES.forEach(template => {
    const routeData = generateDailyRouteData(template, config);
    allData.set(template.id, routeData);
  });
  
  return allData;
}

// ============================================================================
// DEFAULT CONFIGURATION
// ============================================================================

export const DEFAULT_CONFIG: DataGenerationConfig = {
  pointsPerHour: 60, // One data point per minute
  hoursToGenerate: 24,
  startDate: new Date(),
  includeWeather: true,
  includeOccupancy: true,
  includeDelays: true,
  delayProbability: 0.25, // 25% chance of delay
};

// ============================================================================
// FALLBACK ROUTE GENERATOR
// ============================================================================

interface FallbackRouteOptions {
  from: string;
  to: string;
  departureTime?: string;
  arrivalTime?: string;
  isArrival?: boolean;
  numRoutes?: number; // 3-7 routes
}

/**
 * Generates 3-7 unique fallback routes when no real routes are found
 * Creates realistic variations in travel time, train types, transfers, and delays
 */
export function generateFallbackRoutes(options: FallbackRouteOptions): RouteDataPoint[] {
  const {
    from,
    to,
    departureTime,
    arrivalTime,
    isArrival = false,
    numRoutes = Math.floor(Math.random() * 5) + 3, // Random between 3-7
  } = options;

  const fallbackRoutes: RouteDataPoint[] = [];
  const referenceTime = isArrival ? arrivalTime : departureTime;
  
  if (!referenceTime) {
    console.error('Either departureTime or arrivalTime must be provided');
    return [];
  }

  // Parse reference time
  const [refHour, refMinute] = referenceTime.split(':').map(Number);
  
  // Create or find locations
  const fromLocation: Location = LOCATIONS[from] || {
    id: from,
    name: from.charAt(0).toUpperCase() + from.slice(1).replace(/-/g, ' '),
    type: 'station',
    coordinates: { lat: 52.0 + Math.random(), lng: 5.0 + Math.random() },
    facilities: ['toilet', 'kiosk'],
  };

  const toLocation: Location = LOCATIONS[to] || {
    id: to,
    name: to.charAt(0).toUpperCase() + to.slice(1).replace(/-/g, ' '),
    type: 'station',
    coordinates: { lat: 52.0 + Math.random(), lng: 5.0 + Math.random() },
    facilities: ['toilet', 'kiosk', 'elevator'],
  };

  // Calculate approximate distance (simplified)
  const distance = Math.floor(Math.random() * 50000) + 30000; // 30-80 km

  // Route variation templates
  const routeVariations = [
    {
      name: 'Sneltrein Direct',
      travelClass: 'Sneltrein' as TravelClass,
      baseDuration: 65, // 1u 5m
      changes: 0,
      delayChance: 0.1,
      priceMultiplier: 1.3,
    },
    {
      name: 'Intercity Direct',
      travelClass: 'Intercity' as TravelClass,
      baseDuration: 75, // 1u 15m
      changes: 0,
      delayChance: 0.15,
      priceMultiplier: 1.2,
    },
    {
      name: 'Intercity via Utrecht',
      travelClass: 'Intercity' as TravelClass,
      baseDuration: 85, // 1u 25m
      changes: 1,
      delayChance: 0.25,
      priceMultiplier: 1.1,
    },
    {
      name: 'Sprinter Express',
      travelClass: 'Sprinter' as TravelClass,
      baseDuration: 95, // 1u 35m
      changes: 1,
      delayChance: 0.2,
      priceMultiplier: 0.9,
    },
    {
      name: 'Sprinter via Amersfoort',
      travelClass: 'Sprinter' as TravelClass,
      baseDuration: 105, // 1u 45m
      changes: 2,
      delayChance: 0.3,
      priceMultiplier: 0.85,
    },
    {
      name: 'Stoptrein Regionaal',
      travelClass: 'Stoptrein' as TravelClass,
      baseDuration: 120, // 2u
      changes: 1,
      delayChance: 0.35,
      priceMultiplier: 0.8,
    },
    {
      name: 'Intercity met Vertraging',
      travelClass: 'Intercity' as TravelClass,
      baseDuration: 80,
      changes: 0,
      delayChance: 1.0, // Altijd vertraagd
      priceMultiplier: 1.15,
    },
  ];

  // Select unique variations for the number of routes
  const selectedVariations = routeVariations
    .sort(() => Math.random() - 0.5)
    .slice(0, numRoutes);

  selectedVariations.forEach((variation, index) => {
    // Calculate departure/arrival times
    let calcDepartureTime: string;
    let calcArrivalTime: string;
    
    // Add random delay (0-20 minutes)
    const delay = Math.random() < variation.delayChance 
      ? Math.floor(Math.random() * 20) + 5 
      : 0;
    
    const actualDuration = variation.baseDuration + delay;

    if (isArrival) {
      // Work backwards from arrival time
      const arrivalMinutes = refHour * 60 + refMinute - (index * 10); // Stagger by 10 min
      const departureMinutes = arrivalMinutes - actualDuration;
      
      const depHour = Math.floor(departureMinutes / 60);
      const depMin = departureMinutes % 60;
      const arrHour = Math.floor(arrivalMinutes / 60);
      const arrMin = arrivalMinutes % 60;
      
      calcDepartureTime = `${String(depHour).padStart(2, '0')}:${String(depMin).padStart(2, '0')}`;
      calcArrivalTime = `${String(arrHour).padStart(2, '0')}:${String(arrMin).padStart(2, '0')}`;
    } else {
      // Work forwards from departure time
      const departureMinutes = refHour * 60 + refMinute + (index * 15); // Stagger by 15 min
      const arrivalMinutes = departureMinutes + actualDuration;
      
      const depHour = Math.floor(departureMinutes / 60);
      const depMin = departureMinutes % 60;
      const arrHour = Math.floor(arrivalMinutes / 60);
      const arrMin = arrivalMinutes % 60;
      
      calcDepartureTime = `${String(depHour).padStart(2, '0')}:${String(depMin).padStart(2, '0')}`;
      calcArrivalTime = `${String(arrHour).padStart(2, '0')}:${String(arrMin).padStart(2, '0')}`;
    }

    // Generate travel steps based on number of changes
    const steps: TravelStep[] = [];
    
    // Always start with walk
    steps.push({
      stepId: `step-${index}-0`,
      type: 'walk',
      description: `Loop naar ${fromLocation.name}`,
      from: fromLocation.id,
      to: fromLocation.id,
      distance: 300,
      duration: 5,
    });

    // Generate train steps based on changes
    if (variation.changes === 0) {
      // Direct train
      steps.push({
        stepId: `step-${index}-1`,
        type: 'train',
        description: `${variation.travelClass} richting ${toLocation.name}`,
        from: fromLocation.id,
        to: toLocation.id,
        distance: distance,
        duration: variation.baseDuration,
        departure: calcDepartureTime,
        arrival: calcArrivalTime,
        platform: `Spoor ${Math.floor(Math.random() * 12) + 1}${['a', 'b'][Math.floor(Math.random() * 2)]}`,
        trainNumber: `${['IC', 'SPR', 'SNL'][Math.floor(Math.random() * 3)]}${Math.floor(Math.random() * 9000) + 1000}`,
        operator: 'NS',
      });
    } else if (variation.changes === 1) {
      // One transfer
      const transferStation = ['Utrecht Centraal', 'Amersfoort', 'Arnhem'][Math.floor(Math.random() * 3)];
      const firstLegDuration = Math.floor(variation.baseDuration * 0.5);
      const transferTime = 5 + Math.floor(Math.random() * 10); // 5-15 min
      const secondLegDuration = variation.baseDuration - firstLegDuration;
      
      const firstArrival = addMinutesToTime(calcDepartureTime, firstLegDuration);
      const secondDeparture = addMinutesToTime(firstArrival, transferTime);
      
      steps.push({
        stepId: `step-${index}-1`,
        type: 'train',
        description: `${variation.travelClass} richting ${transferStation}`,
        from: fromLocation.id,
        to: transferStation.toLowerCase().replace(/ /g, '-'),
        distance: Math.floor(distance * 0.5),
        duration: firstLegDuration,
        departure: calcDepartureTime,
        arrival: firstArrival,
        platform: `Spoor ${Math.floor(Math.random() * 12) + 1}a`,
        trainNumber: `IC${Math.floor(Math.random() * 9000) + 1000}`,
        operator: 'NS',
      });
      
      steps.push({
        stepId: `step-${index}-2`,
        type: 'train',
        description: `${variation.travelClass} richting ${toLocation.name}`,
        from: transferStation.toLowerCase().replace(/ /g, '-'),
        to: toLocation.id,
        distance: Math.floor(distance * 0.5),
        duration: secondLegDuration,
        departure: secondDeparture,
        arrival: calcArrivalTime,
        platform: `Spoor ${Math.floor(Math.random() * 12) + 1}b`,
        trainNumber: `SPR${Math.floor(Math.random() * 9000) + 1000}`,
        operator: 'NS',
      });
    } else {
      // Two transfers
      const transfer1 = 'Amersfoort';
      const transfer2 = 'Apeldoorn';
      const firstLegDuration = Math.floor(variation.baseDuration * 0.35);
      const secondLegDuration = Math.floor(variation.baseDuration * 0.35);
      const thirdLegDuration = variation.baseDuration - firstLegDuration - secondLegDuration;
      const transferTime1 = 5 + Math.floor(Math.random() * 8);
      const transferTime2 = 5 + Math.floor(Math.random() * 8);
      
      const firstArrival = addMinutesToTime(calcDepartureTime, firstLegDuration);
      const secondDeparture = addMinutesToTime(firstArrival, transferTime1);
      const secondArrival = addMinutesToTime(secondDeparture, secondLegDuration);
      const thirdDeparture = addMinutesToTime(secondArrival, transferTime2);
      
      steps.push({
        stepId: `step-${index}-1`,
        type: 'train',
        description: `Sprinter richting ${transfer1}`,
        from: fromLocation.id,
        to: transfer1.toLowerCase(),
        distance: Math.floor(distance * 0.35),
        duration: firstLegDuration,
        departure: calcDepartureTime,
        arrival: firstArrival,
        platform: `Spoor ${Math.floor(Math.random() * 8) + 1}a`,
        trainNumber: `SPR${Math.floor(Math.random() * 9000) + 1000}`,
        operator: 'NS',
      });
      
      steps.push({
        stepId: `step-${index}-2`,
        type: 'train',
        description: `Sprinter richting ${transfer2}`,
        from: transfer1.toLowerCase(),
        to: transfer2.toLowerCase(),
        distance: Math.floor(distance * 0.35),
        duration: secondLegDuration,
        departure: secondDeparture,
        arrival: secondArrival,
        platform: `Spoor ${Math.floor(Math.random() * 8) + 3}b`,
        trainNumber: `SPR${Math.floor(Math.random() * 9000) + 1000}`,
        operator: 'NS',
      });
      
      steps.push({
        stepId: `step-${index}-3`,
        type: 'train',
        description: `Sprinter richting ${toLocation.name}`,
        from: transfer2.toLowerCase(),
        to: toLocation.id,
        distance: Math.floor(distance * 0.3),
        duration: thirdLegDuration,
        departure: thirdDeparture,
        arrival: calcArrivalTime,
        platform: `Spoor ${Math.floor(Math.random() * 8) + 1}a`,
        trainNumber: `SPR${Math.floor(Math.random() * 9000) + 1000}`,
        operator: 'NS',
      });
    }

    // End with walk
    steps.push({
      stepId: `step-${index}-final`,
      type: 'walk',
      description: `Loop naar ${toLocation.name}`,
      from: toLocation.id,
      to: toLocation.id,
      distance: 200,
      duration: 3,
    });

    // Calculate base price based on distance and class
    const basePrice = (distance / 1000) * 0.20 * variation.priceMultiplier;
    
    // Parse hour from departure time for pricing calculations
    const [depHour] = calcDepartureTime.split(':').map(Number);
    const currentDate = new Date();
    const dayOfWeek = currentDate.getDay();
    
    // Get occupancy level
    const occupancyLevel = getOccupancyLevel(depHour, dayOfWeek);
    
    // Calculate dynamic price
    const priceResult = calculateDynamicPrice(basePrice, depHour, occupancyLevel, dayOfWeek);
    
    // Get weather
    const weather = getWeather(currentDate);
    
    // Calculate seats based on occupancy
    const totalSeats = 200;
    let seatsAvailable: number;
    switch (occupancyLevel) {
      case 'low':
        seatsAvailable = Math.floor(totalSeats * 0.8);
        break;
      case 'medium':
        seatsAvailable = Math.floor(totalSeats * 0.5);
        break;
      case 'high':
        seatsAvailable = Math.floor(totalSeats * 0.2);
        break;
      case 'very-high':
        seatsAvailable = Math.floor(totalSeats * 0.05);
        break;
      default:
        seatsAvailable = Math.floor(totalSeats * 0.5);
    }

    // Delay reason if delayed
    let delayReason: string | undefined;
    if (delay > 0) {
      const reasons = [
        'Weersomstandigheden',
        'Technische storing',
        'Seinstoring',
        'Eerdere vertraging',
        'Personen op het spoor',
      ];
      delayReason = reasons[Math.floor(Math.random() * reasons.length)];
    }

    // Create the route data point
    const routeDataPoint: RouteDataPoint = {
      dataPointId: `fallback-${from}-${to}-${index}-${Date.now()}`,
      timestamp: new Date(),
      routeId: `fallback-route-${index}`,
      routeName: `${variation.name} (${fromLocation.name} - ${toLocation.name})`,
      from: fromLocation,
      to: toLocation,
      travelClass: variation.travelClass,
      departureTime: calcDepartureTime,
      arrivalTime: calcArrivalTime,
      scheduledDuration: variation.baseDuration,
      actualDuration: actualDuration,
      steps: steps,
      totalDistance: distance,
      changes: variation.changes,
      basePrice: basePrice,
      currentPrice: priceResult.currentPrice,
      discount: priceResult.discount,
      delay: delay,
      delayReason: delayReason,
      cancelled: false,
      occupancyLevel: occupancyLevel,
      seatsAvailable: seatsAvailable,
      totalSeats: totalSeats,
      weather: weather,
      co2Emission: Math.floor((distance / 1000) * 41), // 41g CO2 per km by train
      accessibility: {
        wheelchairAccessible: Math.random() > 0.1,
        bikeAllowed: Math.random() > 0.3,
        petsAllowed: Math.random() > 0.5,
      },
      isRealtime: delay > 0,
      lastUpdated: new Date(),
    };

    fallbackRoutes.push(routeDataPoint);
  });

  // Sort routes by total duration (fastest first)
  return fallbackRoutes.sort((a, b) => a.actualDuration - b.actualDuration);
}

// ============================================================================
// EXPORT CONVENIENCE FUNCTION
// ============================================================================

/**
 * Quick function to generate data with default config
 */
export function generateMockData(customConfig?: Partial<DataGenerationConfig>) {
  const config = { ...DEFAULT_CONFIG, ...customConfig };
  return generateAllRoutesData(config);
}
