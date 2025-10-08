#!/usr/bin/env tsx

/**
 * Demo Script for Mock Data Generator
 * 
 * Run this to see the mock data generation in action:
 * npx tsx src/scripts/demoMockData.ts
 */

import { mockDataService } from '../services/mockDataService';

console.log('╔══════════════════════════════════════════════════════╗');
console.log('║   COMUUT MOCK DATA GENERATOR DEMO                   ║');
console.log('╚══════════════════════════════════════════════════════╝\n');

// Initialize
console.log('🔧 Initializing mock data service...\n');
mockDataService.initialize({
  pointsPerHour: 60,
  hoursToGenerate: 24,
  includeWeather: true,
  includeOccupancy: true,
  includeDelays: true,
  delayProbability: 0.25,
});

// Get statistics
console.log('📊 GENERATION STATISTICS');
console.log('─'.repeat(54));
const stats = mockDataService.getStatistics();
console.log(`Total Routes:        ${stats.totalRoutes}`);
console.log(`Total Data Points:   ${stats.totalDataPoints.toLocaleString()}`);
console.log(`Total Locations:     ${stats.totalLocations}`);
console.log(`\n`);

// Show route details
console.log('🚆 ROUTE DETAILS');
console.log('─'.repeat(54));
stats.routeStats.forEach((route, index) => {
  console.log(`\n${index + 1}. ${route.routeName}`);
  console.log(`   Data Points:   ${route.dataPoints.toLocaleString()}`);
  console.log(`   Avg Delay:     ${route.averageDelay} min`);
  console.log(`   Reliability:   ${route.reliability}%`);
  console.log(`   Avg Price:     €${route.averagePrice}`);
  console.log(`   Peak Hours:    ${route.peakHours.map(h => `${h}:00`).join(', ')}`);
});
console.log(`\n`);

// Search example
console.log('🔍 SEARCH EXAMPLE: Amsterdam → Campus 2');
console.log('─'.repeat(54));
const routes = mockDataService.getRoutesBetween('ams-cs', 'campus-2');
console.log(`Found ${routes.length} routes:\n`);

routes.slice(0, 3).forEach((route, index) => {
  console.log(`${index + 1}. ${route.routeName}`);
  console.log(`   ${route.departureTime} → ${route.arrivalTime}`);
  console.log(`   Duration: ${route.actualDuration} min | Price: €${route.currentPrice}`);
  console.log(`   Changes: ${route.changes} | Delay: ${route.delay} min`);
  console.log(`   Occupancy: ${route.occupancyLevel} | Seats: ${route.seatsAvailable}/${route.totalSeats}`);
  console.log(`   Weather: ${route.weather}`);
  console.log('');
});

// Fastest routes
console.log('⚡ FASTEST ROUTES: Amsterdam → Campus 2');
console.log('─'.repeat(54));
const fastest = mockDataService.getFastestRoutes('ams-cs', 'campus-2', 3);
fastest.forEach((route, index) => {
  console.log(`${index + 1}. ${route.routeName}`);
  console.log(`   Duration: ${route.actualDuration} min | €${route.currentPrice}`);
});
console.log(`\n`);

// Cheapest routes
console.log('💰 CHEAPEST ROUTES: Amsterdam → Campus 2');
console.log('─'.repeat(54));
const cheapest = mockDataService.getCheapestRoutes('ams-cs', 'campus-2', 3);
cheapest.forEach((route, index) => {
  console.log(`${index + 1}. ${route.routeName}`);
  console.log(`   Price: €${route.currentPrice} | Duration: ${route.actualDuration} min`);
});
console.log(`\n`);

// Direct routes
console.log('🚄 DIRECT ROUTES (No Changes): Amsterdam → Campus 2');
console.log('─'.repeat(54));
const direct = mockDataService.getDirectRoutes('ams-cs', 'campus-2');
if (direct.length > 0) {
  direct.forEach((route, index) => {
    console.log(`${index + 1}. ${route.routeName}`);
    console.log(`   ${route.departureTime} → ${route.arrivalTime} | ${route.actualDuration} min | €${route.currentPrice}`);
  });
} else {
  console.log('No direct routes available');
}
console.log(`\n`);

// Filtered search
console.log('🎯 FILTERED SEARCH: Max 1 change, under €20, 50+ seats');
console.log('─'.repeat(54));
const filtered = mockDataService.searchRoutes({
  from: 'ams-cs',
  to: 'campus-2',
  maxChanges: 1,
  maxPrice: 20,
  minSeatsAvailable: 50,
});
console.log(`Found ${filtered.length} matching routes\n`);
filtered.slice(0, 2).forEach((route, index) => {
  console.log(`${index + 1}. ${route.routeName}`);
  console.log(`   Price: €${route.currentPrice} | Changes: ${route.changes} | Seats: ${route.seatsAvailable}`);
});
console.log(`\n`);

// Real-time data
console.log('📡 REAL-TIME DATA: Current Status');
console.log('─'.repeat(54));
const current = mockDataService.getCurrentData('rt-ams-zwl-direct');
if (current) {
  console.log(`Route:         ${current.routeName}`);
  console.log(`Current Time:  ${new Date().toLocaleTimeString()}`);
  console.log(`Next Depart:   ${current.departureTime}`);
  console.log(`Arrival:       ${current.arrivalTime}`);
  console.log(`Delay:         ${current.delay} min ${current.delayReason ? `(${current.delayReason})` : ''}`);
  console.log(`Occupancy:     ${current.occupancyLevel}`);
  console.log(`Seats:         ${current.seatsAvailable}/${current.totalSeats}`);
  console.log(`Weather:       ${current.weather}`);
  console.log(`Updated:       ${current.lastUpdated.toLocaleTimeString()}`);
}
console.log(`\n`);

// Analytics
console.log('📈 ANALYTICS: Amsterdam-Zwolle Direct (24h)');
console.log('─'.repeat(54));
const avgDelay = mockDataService.getAverageDelay('rt-ams-zwl-direct', 24);
const reliability = mockDataService.getReliabilityScore('rt-ams-zwl-direct', 24);
const peakHours = mockDataService.getPeakOccupancyHours('rt-ams-zwl-direct');
console.log(`Average Delay:       ${avgDelay} minutes`);
console.log(`Reliability Score:   ${reliability}%`);
console.log(`Peak Hours:          ${peakHours.map(h => `${h}:00`).join(', ')}`);
console.log(`\n`);

// Location list
console.log('📍 AVAILABLE LOCATIONS');
console.log('─'.repeat(54));
const locations = mockDataService.getAvailableLocations();
locations.forEach(loc => {
  console.log(`• ${loc.name} (${loc.id}) - ${loc.type}`);
});
console.log(`\n`);

console.log('╔══════════════════════════════════════════════════════╗');
console.log('║   DEMO COMPLETE!                                     ║');
console.log('╚══════════════════════════════════════════════════════╝');
console.log('\n💡 Tip: Import mockDataService in your components to use this data!');
console.log('📖 See MOCK_DATA_DOCUMENTATION.md for full API documentation\n');
