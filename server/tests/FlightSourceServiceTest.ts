@Test(MatrixTestSetup, {"partition":"tests"})
export default class FlightSourceServiceTest {
  async testReadsTheFlightList(): Promise<void> {
    globalThis.fetch = async () => Response.json([{ carrier: 'AA' }])
    Assert.equals([{ carrier: 'AA' }], await new FlightSourceService().load())
  }

  async testReportsAFailedAnswer(): Promise<void> {
    globalThis.fetch = async () => new Response('', { status: 500 })
    const error = await new FlightSourceService().load().catch((failure: Error) => failure) as Error
    Assert.equals('The flight list could not be read.', error.message)
  }
}
