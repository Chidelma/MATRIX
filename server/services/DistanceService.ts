import type { Airport } from '/models/Airport.ts'

@Service
export default class DistanceService {
  private static readonly EARTH_RADIUS_KILOMETRES = 6371
  private static readonly HALF_CIRCLE_DEGREES = 180
  private static readonly AIRPORTS: Record<string, Airport> = {
    AUS: { latitude: 30.1945, longitude: -97.6699 },
    BUR: { latitude: 34.2007, longitude: -118.3587 },
    DEN: { latitude: 39.8617, longitude: -104.6732 },
    JFK: { latitude: 40.6398, longitude: -73.7789 },
    LAX: { latitude: 33.9425, longitude: -118.4081 },
    SFO: { latitude: 37.619, longitude: -122.3749 },
    SJC: { latitude: 37.3626, longitude: -121.9291 },
  }

  kilometres(origin: string, destination: string): number {
    const start = this.airport(origin)
    const end = this.airport(destination)
    const cosine = this.cosineBetween(start, end)
    return Math.round(Math.acos(Math.min(1, cosine)) * DistanceService.EARTH_RADIUS_KILOMETRES)
  }

  private airport(code: string): Airport {
    const airport = DistanceService.AIRPORTS[code]
    if (!airport) {
      throw new FlightSourceFailed('The flight list names an unknown airport.')
    }
    return airport
  }

  private cosineBetween(start: Airport, end: Airport): number {
    const startLatitude = this.radians(start.latitude)
    const endLatitude = this.radians(end.latitude)
    const turn = this.radians(end.longitude - start.longitude)
    return Math.sin(startLatitude) * Math.sin(endLatitude)
      + Math.cos(startLatitude) * Math.cos(endLatitude) * Math.cos(turn)
  }

  private radians(degrees: number): number {
    return degrees * Math.PI / DistanceService.HALF_CIRCLE_DEGREES
  }
}
