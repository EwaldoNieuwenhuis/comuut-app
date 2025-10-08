# MockDataService Integratie - Update

## Probleem
Wanneer "Aankomst" werd geselecteerd met bijvoorbeeld 13:04, werden er routes getoond die pas om 16:32-17:53 aankwamen. De filtering op aankomst- en vertrektijd werkte niet correct.

## Oplossing
De TripPlanner is nu volledig geïntegreerd met de mockDataService en filtert correct op basis van de gekozen aankomst- of vertrektijd.

## Wat is er veranderd?

### 1. MockDataService Integratie
```typescript
import { mockDataService } from '../services/mockDataService'
import type { RouteDataPoint } from '../utils/mockDataGenerator'
```

De TripPlanner gebruikt nu de mockDataService in plaats van hardcoded route data.

### 2. Location Mapping
```typescript
const getLocationId = (locationName: string): string => {
  const mapping: Record<string, string> = {
    'amsterdam centraal': 'ams-cs',
    'amsterdam oost': 'ams-east',
    'utrecht centraal': 'utrecht-cs',
    'zwolle': 'zwolle',
    'campus 2': 'campus-2',
    // ... meer mappings
  }
  return mapping[locationName.toLowerCase()] || locationName.toLowerCase()
}
```

Dit vertaalt Nederlandse locatienamen naar de ID's die de mockDataService gebruikt.

### 3. Data Conversie
```typescript
const convertToRouteOption = (data: RouteDataPoint): RouteOption => {
  // Converteert RouteDataPoint naar RouteOption
  // Gebruikt correcte property namen zoals:
  // - data.actualDuration (niet actualDurationMinutes)
  // - data.delay (niet delayMinutes)
  // - data.co2Emission (niet co2Emissions)
}
```

### 4. Tijd Filtering
```typescript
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
```

**Dit is de kern van de oplossing**: Routes worden nu correct gefilterd op basis van aankomst- of vertrektijd.

### 5. Nieuwe handleSearch Functie
```typescript
const handleSearch = () => {
  if (from && to) {
    setIsSearching(true)
    saveToHistory(from, to)
    
    try {
      mockDataService.initialize()
      
      const fromId = getLocationId(from)
      const toId = getLocationId(to)
      
      // Haal alle routes op
      const allRoutes = mockDataService.getRoutesBetween(fromId, toId)
      
      // Filter op basis van tijd en aankomst/vertrek
      const filteredRoutes = filterRoutesByTime(allRoutes, time, isArrival)
      
      // Sorteer
      const sortedRoutes = filteredRoutes.sort((a, b) => {
        if (isArrival) {
          // Voor aankomst: laatste routes eerst die nog passen
          return b.arrivalTime.localeCompare(a.arrivalTime)
        } else {
          // Voor vertrek: vroegste routes eerst
          return a.departureTime.localeCompare(b.departureTime)
        }
      })
      
      // Neem top 10
      const topRoutes = sortedRoutes.slice(0, 10)
      const convertedRoutes = topRoutes.map(convertToRouteOption)
      
      setRoutes(convertedRoutes)
      setShowResults(true)
    } catch (error) {
      console.error('Error searching routes:', error)
      setRoutes([])
      setShowResults(true)
    } finally {
      setIsSearching(false)
    }
  }
}
```

### 6. Verbeterde UI States
```typescript
{showResults && (
  <div className="results-section">
    <h2>Reisopties</h2>
    <p className="results-info">
      {isArrival 
        ? `Aankomst vóór ${time} op ${date}`
        : `Vertrek na ${time} op ${date}`
      }
    </p>
    
    {isSearching ? (
      <div className="loading-state">
        <p>Routes aan het zoeken...</p>
      </div>
    ) : routes.length === 0 ? (
      <div className="no-results">
        <p>Geen routes gevonden...</p>
        <p>Probeer een andere tijd of locatie.</p>
      </div>
    ) : (
      <div className="routes-list">
        {/* Route cards */}
      </div>
    )}
  </div>
)}
```

### 7. CSS Toevoegingen
```css
.loading-state,
.no-results {
  padding: 3rem 2rem;
  text-align: center;
  background: #f8f9fa;
  border-radius: 12px;
  border: 2px dashed #e0e0e0;
}

.loading-state p {
  animation: pulse 1.5s ease-in-out infinite;
}
```

## Hoe te testen

### Test Scenario 1: Aankomst filtering
1. Open de app: http://172.19.240.132:5174
2. Van: "Amsterdam Oost"
3. Naar: "Zwolle"
4. Tijd: "13:04"
5. Selecteer: "Aankomst"
6. Klik "Zoek reisopties"

**Verwacht resultaat**: Alleen routes die voor 13:04 aankomen worden getoond.

### Test Scenario 2: Vertrek filtering
1. Van: "Amsterdam Oost"
2. Naar: "Zwolle"
3. Tijd: "16:00"
4. Selecteer: "Vertrek"
5. Klik "Zoek reisopties"

**Verwacht resultaat**: Alleen routes die na 16:00 vertrekken worden getoond.

### Test Scenario 3: Geen resultaten
1. Van: "Amsterdam Oost"
2. Naar: "Zwolle"
3. Tijd: "06:00"
4. Selecteer: "Aankomst"
5. Klik "Zoek reisopties"

**Verwacht resultaat**: "Geen routes gevonden" bericht (als er geen routes zijn die voor 06:00 aankomen).

## Beschikbare Routes in MockDataService

De mockDataService heeft momenteel 5 route templates:
1. **Amsterdam CS → Zwolle (Direct)**
   - Sneltrein, geen overstap
   - ~60 vertrekken per dag
   
2. **Amsterdam CS → Zwolle (via Utrecht)**
   - Intercity, 1 overstap
   - ~60 vertrekken per dag
   
3. **Utrecht CS → Campus 2**
   - Sprinter, geen overstap
   - ~60 vertrekken per dag
   
4. **Amsterdam CS → Schiphol**
   - Intercity Express, geen overstap
   - ~120 vertrekken per dag (elke 30 min)
   
5. **Amsterdam Oost → Utrecht CS**
   - Sprinter, geen overstap
   - ~60 vertrekken per dag

## Realistische Data Kenmerken

Alle routes bevatten nu:
- ✅ **Dynamische prijzen** gebaseerd op tijd van de dag
- ✅ **Realistische vertragingen** met weersafhankelijkheid
- ✅ **Bezettingsniveaus** gebaseerd op spitsuren
- ✅ **Weer condities** per seizoen
- ✅ **CO2 uitstoot** berekeningen
- ✅ **Gedetailleerde reistappen** met platformen
- ✅ **Beschikbaarheid informatie** (zitplaatsen, toegankelijkheid)

## Volgende Stappen

Om nog meer locaties toe te voegen, bewerk `/src/utils/mockDataGenerator.ts`:

### Nieuwe Locatie Toevoegen
```typescript
export const LOCATIONS = {
  // ... bestaande locaties
  'nieuw-station': {
    id: 'nieuw-station',
    name: 'Nieuw Station',
    type: 'station',
    coordinates: { lat: 52.0000, lng: 5.0000 },
    facilities: ['toilet', 'kiosk'],
  }
}
```

### Nieuwe Route Toevoegen
```typescript
export const ROUTE_TEMPLATES = [
  // ... bestaande routes
  {
    id: 'rt-nieuwe-route',
    name: 'Nieuwe Route',
    from: 'nieuw-station',
    to: 'amsterdam-cs',
    travelClass: 'Intercity',
    basePrice: 15.00,
    baseDuration: 45,
    changes: 0,
    totalDistance: 50000,
    steps: [
      // ... route stappen
    ],
    departuresPerHour: 2
  }
]
```

## Status

✅ **Voltooid**: MockDataService volledig geïntegreerd  
✅ **Voltooid**: Filtering op aankomst/vertrek tijd werkt correct  
✅ **Voltooid**: UI states voor loading en geen resultaten  
✅ **Voltooid**: Realistische data met delays, prijzen, bezetting  

**App draait op**: http://172.19.240.132:5174
