import type { FlightBounds } from '/models/FlightBounds.ts'
import type { Flight } from '/models/Flight.ts'
import type { FlightLimits } from '/models/FlightLimits.ts'
import type { FlightSearch } from '/models/FlightSearch.ts'
import type { ScoredFlight } from '/models/ScoredFlight.ts'

@Service
export default class FlightService {
  private static readonly PREFERRED_CARRIER_FACTOR = 0.9
  private static readonly KILOMETRES_PER_POINT = 100
  private static readonly MILLISECONDS_PER_HOUR = 3600000
  private static readonly NO_LIMITS: FlightBounds = {
    earliest: '0000-01-01T00:00:00Z',
    latest: '9999-12-31T23:59:59Z',
    hours: Number.MAX_VALUE,
  }

  @Needs
  flightSourceService!: FlightSourceService
  @Needs
  distanceService!: DistanceService

  async search(search: FlightSearch): Promise<ScoredFlight[]> {
    const limits = this.limits(search)
    this.requireNumbers(limits)
    const flights = await this.flightSourceService.load()
    const matches = flights.filter((flight) => this.matches(flight, limits))
    const scored = matches.map((flight) => this.score(flight, search.carrier))
    return scored.sort((first, second) => first.score - second.score)
  }

  private limits(search: FlightSearch): FlightLimits {
    const values: FlightBounds = { ...FlightService.NO_LIMITS, ...this.given(search) }
    return {
      earliest: new Date(values.earliest).getTime(),
      latest: new Date(values.latest).getTime(),
      hours: values.hours,
      carrier: values.carrier,
    }
  }

  private given(search: FlightSearch): FlightSearch {
    const entries = Object.entries(search).filter(([, value]) => value != null)
    return Object.fromEntries(entries)
  }

  private requireNumbers(limits: FlightLimits): void {
    if ([limits.earliest, limits.latest, limits.hours].some(Number.isNaN)) {
      throw new SearchRejected('A departure time is not a date.')
    }
  }

  private matches(flight: Flight, limits: FlightLimits): boolean {
    const departure = Date.parse(flight.departureTime)
    const answers = [
      departure >= limits.earliest,
      departure <= limits.latest,
      this.hours(flight) <= limits.hours,
      [undefined, flight.carrier].includes(limits.carrier),
    ]
    return answers.every(Boolean)
  }

  private score(flight: Flight, carrier?: string): ScoredFlight {
    const distance = this.distanceService.kilometres(flight.origin, flight.destination)
    const factor = flight.carrier === carrier ? FlightService.PREFERRED_CARRIER_FACTOR : 1
    const score = this.hours(flight) * factor + distance / FlightService.KILOMETRES_PER_POINT
    return { ...flight, distance, score }
  }

  private hours(flight: Flight): number {
    const time = Date.parse(flight.arrivalTime) - Date.parse(flight.departureTime)
    return Math.abs(time) / FlightService.MILLISECONDS_PER_HOUR
  }
}
