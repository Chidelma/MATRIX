@Test(MatrixTestSetup, {"partition":"tests"})
export default class ProblemErrorHandlerTest {
  async testNamesEachProblem(): Promise<void> {
    const handler = this.construct(ProblemErrorHandler)
    Assert.equals({ code: 'matrix-rejected', message: 'a' }, handler.refuseMatrix(new MatrixRejected('a')))
    Assert.equals({ code: 'search-rejected', message: 'b' }, handler.refuseSearch(new SearchRejected('b')))
    Assert.equals({ code: 'flight-source-failed', message: 'c' }, handler.reportSource(new FlightSourceFailed('c')))
  }
}
