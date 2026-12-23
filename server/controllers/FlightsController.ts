import type { ScoredFlight } from '/models/ScoredFlight.ts'

@RequestRoute("/flights")
@Public
export default class FlightsController {
  @Needs
  flightService!: FlightService

  @GetRoute("/search")
  async getFlights(
    @FromQuery earliest?: string,
    @FromQuery latest?: string,
    @FromQuery hours?: number,
    @FromQuery carrier?: string,
  ): Promise<ScoredFlight[]> {
    return await this.flightService.search({ earliest, latest, hours, carrier })
  }
}
