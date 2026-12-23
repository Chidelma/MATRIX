@Test(MatrixTestSetup, {"partition":"tests"})
export default class DistanceServiceTest {
  async testMeasuresTheGreatCircle(): Promise<void> {
    const distance = this.construct(DistanceService).kilometres('JFK', 'SFO')
    Assert.isTrue(Math.abs(distance - 4152) < 10)
  }

  async testMeasuresNothingForTheSameAirport(): Promise<void> {
    Assert.equals(0, this.construct(DistanceService).kilometres('SFO', 'SFO'))
  }

  async testRefusesAnUnknownAirport(): Promise<void> {
    const service = this.construct(DistanceService)
    const error = Assert.throws(() => service.kilometres('SFO', 'XXX')) as Error
    Assert.equals('The flight list names an unknown airport.', error.message)
  }
}
