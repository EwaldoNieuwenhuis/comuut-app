/**
 * Mock Data Service
 * 
 * Provides a simple API to access generated mock data for the Comuut app.
 * Acts as a singleton service that lazy-loads data when needed.
 */

import type {
  RouteDataPoint,
  DataGenerationConfig,
  RouteTemplate,
  Location,
} from '../utils/mockDataGenerator';
import {
  generateMockData,
  ROUTE_TEMPLATES,
  DEFAULT_CONFIG,
  LOCATIONS,
} from '../utils/mockDataGenerator';

/**
 * Search filters for querying route data
 */
export interface RouteSearchFilters {
  from?: string; // location ID
  to?: string; // location ID
  departureTime?: string; // HH:MM
  arrivalTime?: string; // HH:MM
  maxChanges?: number;
  maxPrice?: number;
  minSeatsAvailable?: number;
  travelClass?: string;
  excludeDelayed?: boolean;
}

/**
 * Service class for accessing mock travel data
 */
class MockDataService {
  private static instance: MockDataService;
  private dataCache: Map<string, RouteDataPoint[]> | null = null;
  private config: DataGenerationConfig = DEFAULT_CONFIG;

  private constructor() {}

  /**
   * Get singleton instance
   */
  public static getInstance(): MockDataService {
    if (!MockDataService.instance) {
      MockDataService.instance = new MockDataService();
    }
    return MockDataService.instance;
  }

  /**
   * Initialize the service with custom configuration
   */
  public initialize(customConfig?: Partial<DataGenerationConfig>): void {
    this.config = { ...DEFAULT_CONFIG, ...customConfig };
    this.dataCache = null; // Clear cache to regenerate with new config
  }

  /**
   * Get all generated data (lazy loads if not already generated)
   */
  private getAllData(): Map<string, RouteDataPoint[]> {
    if (!this.dataCache) {
      console.log('🔄 Generating mock data...');
      const startTime = performance.now();
      this.dataCache = generateMockData(this.config);
      const endTime = performance.now();
      console.log(`✅ Generated ${this.getTotalDataPoints()} data points in ${Math.round(endTime - startTime)}ms`);
    }
    return this.dataCache!;
  }

  /**
   * Get total number of generated data points
   */
  public getTotalDataPoints(): number {
    const data = this.getAllData();
    let total = 0;
    data.forEach(points => total += points.length);
    return total;
  }

  /**
   * Get all available routes (templates)
   */
  public getAvailableRoutes(): RouteTemplate[] {
    return ROUTE_TEMPLATES;
  }

  /**
   * Get all available locations
   */
  public getAvailableLocations(): Location[] {
    return Object.values(LOCATIONS);
  }

  /**
   * Get data for a specific route
   */
  public getRouteData(routeId: string): RouteDataPoint[] {
    const data = this.getAllData();
    return data.get(routeId) || [];
  }

  /**
   * Get data point at specific time
   */
  public getDataAtTime(routeId: string, time: Date): RouteDataPoint | null {
    const routeData = this.getRouteData(routeId);
    
    // Find the closest data point to the requested time
    let closest: RouteDataPoint | null = null;
    let minDiff = Infinity;
    
    routeData.forEach(point => {
      const diff = Math.abs(point.timestamp.getTime() - time.getTime());
      if (diff < minDiff) {
        minDiff = diff;
        closest = point;
      }
    });
    
    return closest;
  }

  /**
   * Get current data (closest to now)
   */
  public getCurrentData(routeId: string): RouteDataPoint | null {
    return this.getDataAtTime(routeId, new Date());
  }

  /**
   * Search for routes based on filters
   */
  public searchRoutes(filters: RouteSearchFilters): RouteDataPoint[] {
    const allData = this.getAllData();
    const results: RouteDataPoint[] = [];
    
    allData.forEach((routePoints) => {
      // Get the latest data point for this route
      const latest = routePoints[routePoints.length - 1];
      
      // Apply filters
      if (filters.from && latest.from.id !== filters.from) return;
      if (filters.to && latest.to.id !== filters.to) return;
      if (filters.maxChanges !== undefined && latest.changes > filters.maxChanges) return;
      if (filters.maxPrice && latest.currentPrice > filters.maxPrice) return;
      if (filters.minSeatsAvailable && (latest.seatsAvailable || 0) < filters.minSeatsAvailable) return;
      if (filters.travelClass && latest.travelClass !== filters.travelClass) return;
      if (filters.excludeDelayed && latest.delay > 0) return;
      
      // If departure time filter is set, find closest departure
      if (filters.departureTime) {
        const matching = routePoints.find(p => 
          p.departureTime === filters.departureTime
        );
        if (matching) {
          results.push(matching);
        }
      } else if (filters.arrivalTime) {
        const matching = routePoints.find(p => 
          p.arrivalTime === filters.arrivalTime
        );
        if (matching) {
          results.push(matching);
        }
      } else {
        results.push(latest);
      }
    });
    
    return results;
  }

  /**
   * Get routes between two locations
   */
  public getRoutesBetween(fromId: string, toId: string, departureTime?: string): RouteDataPoint[] {
    return this.searchRoutes({
      from: fromId,
      to: toId,
      departureTime,
    });
  }

  /**
   * Get fastest routes
   */
  public getFastestRoutes(fromId: string, toId: string, limit: number = 3): RouteDataPoint[] {
    const routes = this.getRoutesBetween(fromId, toId);
    return routes
      .sort((a, b) => a.actualDuration - b.actualDuration)
      .slice(0, limit);
  }

  /**
   * Get cheapest routes
   */
  public getCheapestRoutes(fromId: string, toId: string, limit: number = 3): RouteDataPoint[] {
    const routes = this.getRoutesBetween(fromId, toId);
    return routes
      .sort((a, b) => a.currentPrice - b.currentPrice)
      .slice(0, limit);
  }

  /**
   * Get routes with fewest changes
   */
  public getDirectRoutes(fromId: string, toId: string): RouteDataPoint[] {
    const routes = this.getRoutesBetween(fromId, toId);
    return routes
      .filter(r => r.changes === 0)
      .sort((a, b) => a.actualDuration - b.actualDuration);
  }

  /**
   * Get historical data for analytics
   */
  public getHistoricalData(routeId: string, hoursBack: number = 24): RouteDataPoint[] {
    const routeData = this.getRouteData(routeId);
    const now = new Date();
    const cutoff = new Date(now.getTime() - (hoursBack * 60 * 60 * 1000));
    
    return routeData.filter(point => point.timestamp >= cutoff);
  }

  /**
   * Get average delay for a route
   */
  public getAverageDelay(routeId: string, hoursBack: number = 24): number {
    const historicalData = this.getHistoricalData(routeId, hoursBack);
    if (historicalData.length === 0) return 0;
    
    const totalDelay = historicalData.reduce((sum, point) => sum + point.delay, 0);
    return Math.round(totalDelay / historicalData.length);
  }

  /**
   * Get reliability score (percentage of on-time arrivals)
   */
  public getReliabilityScore(routeId: string, hoursBack: number = 24): number {
    const historicalData = this.getHistoricalData(routeId, hoursBack);
    if (historicalData.length === 0) return 100;
    
    const onTimeCount = historicalData.filter(point => point.delay <= 5).length;
    return Math.round((onTimeCount / historicalData.length) * 100);
  }

  /**
   * Get peak occupancy times
   */
  public getPeakOccupancyHours(routeId: string): number[] {
    const routeData = this.getRouteData(routeId);
    const hourlyOccupancy = new Map<number, { total: number; count: number }>();
    
    routeData.forEach(point => {
      const hour = point.timestamp.getHours();
      const current = hourlyOccupancy.get(hour) || { total: 0, count: 0 };
      
      // Convert occupancy to number
      const occupancyValue = 
        point.occupancyLevel === 'very-high' ? 4 :
        point.occupancyLevel === 'high' ? 3 :
        point.occupancyLevel === 'medium' ? 2 : 1;
      
      current.total += occupancyValue;
      current.count++;
      hourlyOccupancy.set(hour, current);
    });
    
    // Find hours with highest average occupancy
    const hourlyAverages = Array.from(hourlyOccupancy.entries())
      .map(([hour, data]) => ({
        hour,
        average: data.total / data.count,
      }))
      .sort((a, b) => b.average - a.average);
    
    return hourlyAverages.slice(0, 3).map(h => h.hour);
  }

  /**
   * Clear cache and regenerate data
   */
  public refresh(): void {
    this.dataCache = null;
    this.getAllData();
  }

  /**
   * Export data as JSON
   */
  public exportToJSON(routeId?: string): string {
    if (routeId) {
      const routeData = this.getRouteData(routeId);
      return JSON.stringify(routeData, null, 2);
    }
    
    const allData = this.getAllData();
    const dataObject: Record<string, RouteDataPoint[]> = {};
    allData.forEach((points, routeId) => {
      dataObject[routeId] = points;
    });
    
    return JSON.stringify(dataObject, null, 2);
  }

  /**
   * Get statistics for all routes
   */
  public getStatistics() {
    const allData = this.getAllData();
    const stats = {
      totalRoutes: ROUTE_TEMPLATES.length,
      totalDataPoints: this.getTotalDataPoints(),
      totalLocations: Object.keys(LOCATIONS).length,
      routeStats: [] as Array<{
        routeId: string;
        routeName: string;
        dataPoints: number;
        averageDelay: number;
        reliability: number;
        averagePrice: number;
        peakHours: number[];
      }>,
    };
    
    allData.forEach((points, routeId) => {
      const template = ROUTE_TEMPLATES.find((t: RouteTemplate) => t.id === routeId);
      if (!template) return;
      
      const avgDelay = this.getAverageDelay(routeId);
      const reliability = this.getReliabilityScore(routeId);
      const avgPrice = points.reduce((sum, p) => sum + p.currentPrice, 0) / points.length;
      const peakHours = this.getPeakOccupancyHours(routeId);
      
      stats.routeStats.push({
        routeId,
        routeName: template.name,
        dataPoints: points.length,
        averageDelay: avgDelay,
        reliability,
        averagePrice: Math.round(avgPrice * 100) / 100,
        peakHours,
      });
    });
    
    return stats;
  }
}

// Export singleton instance
export const mockDataService = MockDataService.getInstance();

// Export for testing/debugging
export { MockDataService };
