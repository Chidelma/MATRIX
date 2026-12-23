import type { Flight } from '/models/Flight.ts'

@Service
export default class FlightSourceService {
  async load(): Promise<Flight[]> {
    const response = await fetch(this.address())
    this.requireSuccess(response)
    return await response.json() as Flight[]
  }

  private address(): string {
    const settings = JSON.parse(String(process.env.KYCKR_APPLICATION_JSON))
    return settings.yon.flights.source
  }

  private requireSuccess(response: Response): void {
    if (!response.ok) {
      throw new FlightSourceFailed('The flight list could not be read.')
    }
  }
}
