/**
 * Example Usage of Mock Data Service
 * 
 * This file demonstrates how to use the mock data generation system
 * in the Comuut app.
 */

import { mockDataService } from '../services/mockDataService';
import type { RouteDataPoint } from '../utils/mockDataGenerator';

// ============================================================================
// BASIC USAGE EXAMPLES
// ============================================================================

/**
 * Example 1: Initialize and get basic stats
 */
export function exampleBasicUsage() {
  console.log('📊 Example 1: Basic Usage\n');
  
  // Initialize with default config
  mockDataService.initialize();
  
  // Get statistics
  const stats = mockDataService.getStatistics();
  console.log('Statistics:', {
    totalRoutes: stats.totalRoutes,
    totalDataPoints: stats.totalDataPoints,
    totalLocations: stats.totalLocations,
  });
  
  console.log('\nRoute Details:');
  stats.routeStats.forEach(route => {
    console.log(`- ${route.routeName}`);
    console.log(`  Data Points: ${route.dataPoints}`);
    console.log(`  Avg Delay: ${route.averageDelay} min`);
    console.log(`  Reliability: ${route.reliability}%`);
    console.log(`  Avg Price: €${route.averagePrice}`);
    console.log(`  Peak Hours: ${route.peakHours.join(', ')}\n`);
  });
}

/**
 * Example 2: Search for routes
 */
export function exampleSearchRoutes() {
  console.log('🔍 Example 2: Search Routes\n');
  
  // Search routes from Amsterdam to Campus 2
  const routes = mockDataService.getRoutesBetween('ams-cs', 'campus-2');
  
  console.log(`Found ${routes.length} routes from Amsterdam to Campus 2:`);
  routes.forEach(route => {
    console.log(`\n${route.routeName}`);
    console.log(`  Departure: ${route.departureTime}`);
    console.log(`  Arrival: ${route.arrivalTime}`);
    console.log(`  Duration: ${route.actualDuration} min`);
    console.log(`  Price: €${route.currentPrice}`);
    console.log(`  Delay: ${route.delay} min`);
    console.log(`  Changes: ${route.changes}`);
    console.log(`  Occupancy: ${route.occupancyLevel}`);
  });
}

/**
 * Example 3: Get fastest routes
 */
export function exampleFastestRoutes() {
  console.log('⚡ Example 3: Get Fastest Routes\n');
  
  const fastestRoutes = mockDataService.getFastestRoutes('ams-cs', 'campus-2', 3);
  
  console.log('Top 3 fastest routes:');
  fastestRoutes.forEach((route, index) => {
    console.log(`\n${index + 1}. ${route.routeName}`);
    console.log(`   Duration: ${route.actualDuration} min`);
    console.log(`   Price: €${route.currentPrice}`);
  });
}

/**
 * Example 4: Get cheapest routes
 */
export function exampleCheapestRoutes() {
  console.log('💰 Example 4: Get Cheapest Routes\n');
  
  const cheapestRoutes = mockDataService.getCheapestRoutes('ams-cs', 'campus-2', 3);
  
  console.log('Top 3 cheapest routes:');
  cheapestRoutes.forEach((route, index) => {
    console.log(`\n${index + 1}. ${route.routeName}`);
    console.log(`   Price: €${route.currentPrice}`);
    console.log(`   Duration: ${route.actualDuration} min`);
  });
}

/**
 * Example 5: Filter routes with specific criteria
 */
export function exampleFilteredSearch() {
  console.log('🎯 Example 5: Filtered Search\n');
  
  const routes = mockDataService.searchRoutes({
    from: 'ams-cs',
    to: 'campus-2',
    maxChanges: 1,
    maxPrice: 20,
    minSeatsAvailable: 50,
    excludeDelayed: true,
  });
  
  console.log('Routes with max 1 change, under €20, 50+ seats, no delays:');
  routes.forEach(route => {
    console.log(`\n${route.routeName}`);
    console.log(`  Price: €${route.currentPrice}`);
    console.log(`  Changes: ${route.changes}`);
    console.log(`  Seats: ${route.seatsAvailable}/${route.totalSeats}`);
    console.log(`  Delay: ${route.delay} min`);
  });
}

/**
 * Example 6: Get direct routes
 */
export function exampleDirectRoutes() {
  console.log('🚄 Example 6: Direct Routes Only\n');
  
  const directRoutes = mockDataService.getDirectRoutes('ams-cs', 'campus-2');
  
  console.log('Direct routes (no changes):');
  directRoutes.forEach(route => {
    console.log(`\n${route.routeName}`);
    console.log(`  Duration: ${route.actualDuration} min`);
    console.log(`  Price: €${route.currentPrice}`);
  });
}

/**
 * Example 7: Get current/real-time data
 */
export function exampleRealtimeData() {
  console.log('📡 Example 7: Real-time Data\n');
  
  const currentData = mockDataService.getCurrentData('rt-ams-zwl-direct');
  
  if (currentData) {
    console.log('Current data for Amsterdam-Zwolle Direct:');
    console.log(`  Current Time: ${new Date().toLocaleTimeString()}`);
    console.log(`  Next Departure: ${currentData.departureTime}`);
    console.log(`  Expected Arrival: ${currentData.arrivalTime}`);
    console.log(`  Delay: ${currentData.delay} min`);
    console.log(`  Occupancy: ${currentData.occupancyLevel}`);
    console.log(`  Seats Available: ${currentData.seatsAvailable}/${currentData.totalSeats}`);
    console.log(`  Weather: ${currentData.weather}`);
    console.log(`  Last Updated: ${currentData.lastUpdated.toLocaleTimeString()}`);
  }
}

/**
 * Example 8: Get analytics data
 */
export function exampleAnalytics() {
  console.log('📈 Example 8: Analytics\n');
  
  const routeId = 'rt-ams-zwl-direct';
  
  const avgDelay = mockDataService.getAverageDelay(routeId, 24);
  const reliability = mockDataService.getReliabilityScore(routeId, 24);
  const peakHours = mockDataService.getPeakOccupancyHours(routeId);
  
  console.log('Analytics for Amsterdam-Zwolle Direct (last 24h):');
  console.log(`  Average Delay: ${avgDelay} minutes`);
  console.log(`  Reliability Score: ${reliability}%`);
  console.log(`  Peak Occupancy Hours: ${peakHours.map(h => `${h}:00`).join(', ')}`);
}

/**
 * Example 9: Custom configuration
 */
export function exampleCustomConfig() {
  console.log('⚙️ Example 9: Custom Configuration\n');
  
  // Initialize with custom settings
  mockDataService.initialize({
    pointsPerHour: 120, // 2 data points per minute
    hoursToGenerate: 48, // 2 days of data
    includeDelays: false, // No delays
    delayProbability: 0,
  });
  
  const stats = mockDataService.getStatistics();
  console.log('Generated with custom config:');
  console.log(`  Total Data Points: ${stats.totalDataPoints}`);
  console.log(`  Hours of Data: 48`);
  console.log(`  Points per Hour: 120`);
}

/**
 * Example 10: Export data to JSON
 */
export function exampleExportData() {
  console.log('💾 Example 10: Export Data\n');
  
  // Export specific route
  const routeJson = mockDataService.exportToJSON('rt-ams-zwl-direct');
  console.log('Exported route data (first 500 chars):');
  console.log(routeJson.substring(0, 500) + '...\n');
  
  // You can save this to a file or send to an API
  // Example: localStorage.setItem('routeData', routeJson);
}

// ============================================================================
// REACT INTEGRATION EXAMPLES
// ============================================================================

/**
 * React Hook Example: Use in components
 */
export function useRouteSearch(from: string, to: string) {
  const [routes, setRoutes] = React.useState<RouteDataPoint[]>([]);
  const [loading, setLoading] = React.useState(true);
  
  React.useEffect(() => {
    setLoading(true);
    
    // Simulate async operation
    setTimeout(() => {
      const results = mockDataService.getRoutesBetween(from, to);
      setRoutes(results);
      setLoading(false);
    }, 300);
  }, [from, to]);
  
  return { routes, loading };
}

/**
 * React Hook Example: Real-time updates
 */
export function useRealtimeRoute(routeId: string, updateInterval: number = 60000) {
  const [data, setData] = React.useState<RouteDataPoint | null>(null);
  
  React.useEffect(() => {
    const updateData = () => {
      const current = mockDataService.getCurrentData(routeId);
      setData(current);
    };
    
    updateData(); // Initial load
    const interval = setInterval(updateData, updateInterval);
    
    return () => clearInterval(interval);
  }, [routeId, updateInterval]);
  
  return data;
}

/**
 * React Hook Example: Route analytics
 */
export function useRouteAnalytics(routeId: string) {
  const [analytics, setAnalytics] = React.useState({
    avgDelay: 0,
    reliability: 100,
    peakHours: [] as number[],
  });
  
  React.useEffect(() => {
    const avgDelay = mockDataService.getAverageDelay(routeId);
    const reliability = mockDataService.getReliabilityScore(routeId);
    const peakHours = mockDataService.getPeakOccupancyHours(routeId);
    
    setAnalytics({ avgDelay, reliability, peakHours });
  }, [routeId]);
  
  return analytics;
}

// ============================================================================
// RUN ALL EXAMPLES
// ============================================================================

export function runAllExamples() {
  console.log('='.repeat(60));
  console.log('COMUUT MOCK DATA GENERATOR - EXAMPLES');
  console.log('='.repeat(60) + '\n');
  
  exampleBasicUsage();
  console.log('\n' + '-'.repeat(60) + '\n');
  
  exampleSearchRoutes();
  console.log('\n' + '-'.repeat(60) + '\n');
  
  exampleFastestRoutes();
  console.log('\n' + '-'.repeat(60) + '\n');
  
  exampleCheapestRoutes();
  console.log('\n' + '-'.repeat(60) + '\n');
  
  exampleFilteredSearch();
  console.log('\n' + '-'.repeat(60) + '\n');
  
  exampleDirectRoutes();
  console.log('\n' + '-'.repeat(60) + '\n');
  
  exampleRealtimeData();
  console.log('\n' + '-'.repeat(60) + '\n');
  
  exampleAnalytics();
  console.log('\n' + '-'.repeat(60) + '\n');
  
  console.log('='.repeat(60));
  console.log('All examples completed!');
  console.log('='.repeat(60));
}

// Add React import for hooks
import * as React from 'react';
