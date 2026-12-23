import type { FlightSearch } from '/models/FlightSearch.ts'
import type { Flight } from '/models/Flight.ts'

@Test(MatrixTestSetup, {"partition":"tests"})
export default class FlightServiceTest {
  private static readonly FLIGHTS: Flight[] = [
    { departureTime: '2017-06-01T10:00:00Z', arrivalTime: '2017-06-01T16:00:00Z', carrier: 'AA', origin: 'JFK', destination: 'SFO' },
    { departureTime: '2017-06-02T10:00:00Z', arrivalTime: '2017-06-02T11:00:00Z', carrier: 'DL', origin: 'SFO', destination: 'LAX' },
  ]

  @Fake
  flightSourceService!: FlightSourceService
  @Fake
  distanceService!: DistanceService

  async testSortsByScore(): Promise<void> {
    const flights = await this.service().search({})
    Assert.equals(['DL', 'AA'], flights.map((flight) => flight.carrier))
  }

  async testGivesTheSameAnswerTwice(): Promise<void> {
    const service = this.service()
    Assert.equals(await service.search({}), await service.search({}))
  }

  async testKeepsOnlyMatchingFlights(): Promise<void> {
    const service = this.service()
    Assert.equals(1, (await service.search({ hours: 2 })).length)
    Assert.equals(1, (await service.search({ carrier: 'AA' })).length)
    Assert.equals(1, (await service.search({ earliest: '2017-06-02T00:00:00Z' })).length)
    Assert.equals(1, (await service.search({ latest: '2017-06-02T00:00:00Z' })).length)
  }

  async testTreatsAMissingValueAsNoLimit(): Promise<void> {
    const search = { earliest: null, latest: undefined, hours: null, carrier: null } as unknown as FlightSearch
    Assert.equals(2, (await this.service().search(search)).length)
  }

  async testPrefersTheChosenCarrier(): Promise<void> {
    const flights = await this.service().search({ carrier: 'AA' })
    Assert.equals(5.4 + flights[0].distance / 100, flights[0].score)
  }

  async testRefusesATimeThatIsNotADate(): Promise<void> {
    const search = this.service().search({ earliest: 'soon' })
    const error = await search.catch((failure: Error) => failure) as Error
    Assert.equals('A departure time is not a date.', error.message)
  }

  private service(): FlightService {
    this.flightSourceService = { load: async () => FlightServiceTest.FLIGHTS } as FlightSourceService
    this.distanceService = new DistanceService()
    return this.construct(FlightService)
  }
}
