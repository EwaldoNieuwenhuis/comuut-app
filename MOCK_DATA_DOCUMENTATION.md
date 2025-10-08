# Mock Data Generation System Documentation

## Overview

The Comuut Mock Data Generation System provides a comprehensive, scalable solution for generating realistic time-series travel data. It creates 55+ data points per hour for multiple routes over a 24-hour period (or configurable duration).

## 📁 File Structure

```
src/
├── utils/
│   └── mockDataGenerator.ts    # Core data generation logic
├── services/
│   └── mockDataService.ts      # Service layer for data access
└── examples/
    └── mockDataExamples.ts     # Usage examples and React hooks
```

## 🚀 Quick Start

### Basic Usage

```typescript
import { mockDataService } from './services/mockDataService';

// Initialize the service
mockDataService.initialize();

// Get routes between two locations
const routes = mockDataService.getRoutesBetween('ams-cs', 'campus-2');

// Get statistics
const stats = mockDataService.getStatistics();
console.log(`Generated ${stats.totalDataPoints} data points`);
```

### Custom Configuration

```typescript
mockDataService.initialize({
  pointsPerHour: 120,        // 2 data points per minute
  hoursToGenerate: 48,       // 2 days of data
  includeWeather: true,
  includeOccupancy: true,
  includeDelays: true,
  delayProbability: 0.25,    // 25% chance of delay
});
```

## 📊 Data Structure

### RouteDataPoint

The main data structure for each route at a specific time:

```typescript
interface RouteDataPoint {
  // Identification
  dataPointId: string;
  timestamp: Date;
  routeId: string;
  
  // Route Information
  routeName: string;
  from: Location;
  to: Location;
  travelClass?: 'Intercity' | 'Sprinter' | 'Sneltrein' | 'Stoptrein' | 'Nachttrein';
  
  // Timing
  departureTime: string;        // HH:MM format
  arrivalTime: string;          // HH:MM format
  scheduledDuration: number;    // in minutes
  actualDuration: number;       // includes delays
  
  // Route Details
  steps: TravelStep[];
  totalDistance: number;        // in meters
  changes: number;
  
  // Pricing
  basePrice: number;
  currentPrice: number;         // varies based on time/demand
  discount?: number;            // percentage
  
  // Status
  delay: number;                // in minutes
  delayReason?: string;
  cancelled: boolean;
  
  // Capacity
  occupancyLevel: 'low' | 'medium' | 'high' | 'very-high';
  seatsAvailable?: number;
  totalSeats?: number;
  
  // Metadata
  weather?: 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'foggy';
  co2Emission?: number;         // in grams
  accessibility: {
    wheelchairAccessible: boolean;
    bikeAllowed: boolean;
    petsAllowed: boolean;
  };
  
  // Real-time
  isRealtime: boolean;
  lastUpdated: Date;
}
```

## 🗺️ Predefined Locations

The system includes 7 predefined locations:

- **Amsterdam Centraal** (`ams-cs`)
- **Utrecht Centraal** (`utc`)
- **Zwolle** (`zwl`)
- **Campus 2 Zwolle** (`campus-2`)
- **Amsterdam Oost** (`ams-oost`)
- **Amersfoort Centraal** (`amf`)
- **Schiphol Airport** (`shl`)

## 🚆 Predefined Routes

5 route templates with different characteristics:

| Route | From | To | Duration | Changes | Frequency | Price |
|-------|------|----|---------:|--------:|----------:|------:|
| Amsterdam-Zwolle Direct (RS22) | Amsterdam CS | Campus 2 | 81 min | 0 | 2/hour | €18.50 |
| Amsterdam-Zwolle via Utrecht | Amsterdam CS | Campus 2 | 73 min | 1 | 4/hour | €22.80 |
| Amsterdam-Zwolle via Amersfoort | Amsterdam CS | Campus 2 | 87 min | 2 | 2/hour | €16.90 |
| Utrecht-Amsterdam | Utrecht CS | Amsterdam CS | 28 min | 0 | 6/hour | €8.40 |
| Amsterdam-Schiphol | Amsterdam CS | Schiphol | 17 min | 0 | 8/hour | €5.10 |

## 🎯 Service API

### Search Methods

```typescript
// Get all routes between locations
getRoutesBetween(fromId: string, toId: string, departureTime?: string): RouteDataPoint[]

// Get fastest routes
getFastestRoutes(fromId: string, toId: string, limit?: number): RouteDataPoint[]

// Get cheapest routes
getCheapestRoutes(fromId: string, toId: string, limit?: number): RouteDataPoint[]

// Get direct routes (no changes)
getDirectRoutes(fromId: string, toId: string): RouteDataPoint[]

// Advanced search with filters
searchRoutes(filters: RouteSearchFilters): RouteDataPoint[]
```

### Filter Options

```typescript
interface RouteSearchFilters {
  from?: string;              // location ID
  to?: string;                // location ID
  departureTime?: string;     // HH:MM
  arrivalTime?: string;       // HH:MM
  maxChanges?: number;
  maxPrice?: number;
  minSeatsAvailable?: number;
  travelClass?: string;
  excludeDelayed?: boolean;
}
```

### Real-time Methods

```typescript
// Get current data (closest to now)
getCurrentData(routeId: string): RouteDataPoint | null

// Get data at specific time
getDataAtTime(routeId: string, time: Date): RouteDataPoint | null

// Get historical data
getHistoricalData(routeId: string, hoursBack?: number): RouteDataPoint[]
```

### Analytics Methods

```typescript
// Get average delay for a route
getAverageDelay(routeId: string, hoursBack?: number): number

// Get reliability score (0-100%)
getReliabilityScore(routeId: string, hoursBack?: number): number

// Get peak occupancy hours
getPeakOccupancyHours(routeId: string): number[]

// Get comprehensive statistics
getStatistics(): Statistics
```

### Utility Methods

```typescript
// Get all available routes
getAvailableRoutes(): RouteTemplate[]

// Get all available locations
getAvailableLocations(): Location[]

// Refresh data (regenerate)
refresh(): void

// Export to JSON
exportToJSON(routeId?: string): string
```

## 🎨 React Integration

### Custom Hooks

#### useRouteSearch

```typescript
import { useRouteSearch } from './examples/mockDataExamples';

function RouteSelector() {
  const { routes, loading } = useRouteSearch('ams-cs', 'campus-2');
  
  if (loading) return <div>Loading...</div>;
  
  return (
    <div>
      {routes.map(route => (
        <RouteCard key={route.dataPointId} route={route} />
      ))}
    </div>
  );
}
```

#### useRealtimeRoute

```typescript
import { useRealtimeRoute } from './examples/mockDataExamples';

function LiveRouteMonitor({ routeId }) {
  const data = useRealtimeRoute(routeId, 60000); // Update every minute
  
  if (!data) return <div>No data</div>;
  
  return (
    <div>
      <h3>{data.routeName}</h3>
      <p>Next Departure: {data.departureTime}</p>
      <p>Delay: {data.delay} minutes</p>
      <p>Occupancy: {data.occupancyLevel}</p>
    </div>
  );
}
```

#### useRouteAnalytics

```typescript
import { useRouteAnalytics } from './examples/mockDataExamples';

function RouteStats({ routeId }) {
  const { avgDelay, reliability, peakHours } = useRouteAnalytics(routeId);
  
  return (
    <div>
      <p>Average Delay: {avgDelay} min</p>
      <p>Reliability: {reliability}%</p>
      <p>Peak Hours: {peakHours.join(', ')}</p>
    </div>
  );
}
```

## 📈 Data Generation Features

### Dynamic Pricing

Prices vary based on:
- **Peak Hours**: +25% (7-9 AM, 5-7 PM weekdays)
- **Off-Peak**: -15% (9 AM-4 PM weekdays)
- **Night**: -30% (10 PM-6 AM)
- **Weekend**: -10%
- **High Occupancy**: +15%

### Realistic Delays

Delays are calculated based on:
- **Weather**: Snowy (10-30 min), Rainy (3-10 min), Foggy (5-15 min)
- **Rush Hour**: Additional 2-8 minutes
- **Technical Issues**: 5-20 minutes (10% probability)
- **Signal Issues**: 10-25 minutes (5% probability)

### Occupancy Levels

Determined by time of day and day of week:
- **Rush Hour** (weekdays 7-9 AM, 5-7 PM): Very High / High
- **Daytime** (weekdays 6 AM-8 PM): High / Medium
- **Night** (10 PM-5 AM): Low
- **Other Times**: Medium

### Weather Simulation

Seasonal weather patterns:
- **Winter** (Dec-Feb): More snow, rain, fog
- **Summer** (Jun-Aug): Mostly sunny
- **Spring/Fall**: Variable

## 🔧 Customization & Extension

### Adding New Locations

```typescript
// In mockDataGenerator.ts
export const LOCATIONS: Record<string, Location> = {
  // ... existing locations
  YOUR_NEW_LOCATION: {
    id: 'your-id',
    name: 'Your Location Name',
    type: 'station',
    coordinates: { lat: 52.3791, lng: 4.9003 },
    facilities: ['wifi', 'toilets'],
  },
};
```

### Adding New Routes

```typescript
// In mockDataGenerator.ts
export const ROUTE_TEMPLATES: RouteTemplate[] = [
  // ... existing routes
  {
    id: 'your-route-id',
    name: 'Your Route Name',
    from: LOCATIONS.START,
    to: LOCATIONS.END,
    travelClass: 'Intercity',
    baseDuration: 45,
    changes: 0,
    basePrice: 12.50,
    frequency: 4, // departures per hour
    baseSteps: [
      {
        type: 'train',
        description: 'Train description',
        from: 'start-id',
        to: 'end-id',
        distance: 35000,
        duration: 45,
        platform: 'Spoor 3',
        trainNumber: 'IC1234',
        operator: 'NS',
      },
    ],
  },
];
```

### Modifying Data Generation

```typescript
// Adjust the generation logic in mockDataGenerator.ts

// Change delay probability
export function calculateDelay(
  hour: number,
  weather: WeatherCondition,
  delayProbability: number  // Increase/decrease this
): { delay: number; reason?: string }

// Adjust pricing multipliers
export function calculateDynamicPrice(
  basePrice: number,
  hour: number,
  occupancy: OccupancyLevel,
  dayOfWeek: number
): { currentPrice: number; discount?: number }

// Modify occupancy algorithm
export function getOccupancyLevel(
  hour: number,
  dayOfWeek: number
): OccupancyLevel
```

## 📊 Performance

### Generation Stats

With default configuration (60 points/hour, 24 hours, 5 routes):

- **Total Data Points**: ~7,200
- **Generation Time**: ~100-300ms
- **Memory Usage**: ~5-10 MB
- **Includes**: Weather, delays, occupancy, pricing

### Optimization Tips

1. **Reduce Points Per Hour**: Lower `pointsPerHour` for less frequent updates
2. **Limit Hours**: Use `hoursToGenerate` for shorter time windows
3. **Lazy Loading**: Service only generates data when first accessed
4. **Caching**: Generated data is cached until refresh is called

## 🧪 Testing

```typescript
// Test data generation
import { mockDataService } from './services/mockDataService';

describe('Mock Data Service', () => {
  beforeEach(() => {
    mockDataService.initialize();
  });
  
  it('should generate data', () => {
    const routes = mockDataService.getAvailableRoutes();
    expect(routes.length).toBeGreaterThan(0);
  });
  
  it('should find routes', () => {
    const results = mockDataService.getRoutesBetween('ams-cs', 'zwl');
    expect(results.length).toBeGreaterThan(0);
  });
  
  it('should filter by price', () => {
    const cheap = mockDataService.searchRoutes({
      from: 'ams-cs',
      to: 'campus-2',
      maxPrice: 20,
    });
    expect(cheap.every(r => r.currentPrice <= 20)).toBe(true);
  });
});
```

## 📝 Best Practices

1. **Initialize Early**: Call `mockDataService.initialize()` when app starts
2. **Use Filters**: Leverage search filters for better performance
3. **Cache Results**: Store frequently accessed data in component state
4. **Real-time Updates**: Use intervals for live data simulation
5. **Error Handling**: Always check if data exists before using

## 🎓 Examples

See `/src/examples/mockDataExamples.ts` for 10 comprehensive examples covering:

1. Basic usage and statistics
2. Route searching
3. Fastest route queries
4. Cheapest route queries
5. Filtered searches
6. Direct routes
7. Real-time data
8. Analytics
9. Custom configuration
10. Data export

Run all examples:

```typescript
import { runAllExamples } from './examples/mockDataExamples';
runAllExamples();
```

## 🔮 Future Enhancements

Potential additions:

- Real API integration toggle
- Multiple transport types (bus, tram, metro)
- Multi-day planning
- Route preferences learning
- Carbon footprint calculations
- Price alerts
- Seat selection
- Group bookings
- Real-time push notifications

## 📄 License

Part of the Comuut application. For internal use.

---

**Last Updated**: October 8, 2025
**Version**: 1.0.0
