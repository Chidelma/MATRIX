import type { FlightSearch } from '/models/FlightSearch.ts'

@Test(MatrixTestSetup, {"partition":"tests"})
export default class FlightsControllerTest {
  @Fake
  flightService!: FlightService

  async testPassesTheSearchOn(): Promise<void> {
    const searches: FlightSearch[] = []
    this.flightService = { search: async (search: FlightSearch) => { searches.push(search); return [] } } as unknown as FlightService
    await this.construct(FlightsController).getFlights('a', 'b', 3, 'AA')
    Assert.equals([{ earliest: 'a', latest: 'b', hours: 3, carrier: 'AA' }], searches)
  }
}
