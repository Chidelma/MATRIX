@Test(MatrixTestSetup, {"partition":"tests"})
export default class MatrixServiceTest {
  private static readonly SAMPLE = '1,2,3\n4,5,6\n7,8,9'

  @Fake
  matrixParserService!: MatrixParserService

  async testEchoReturnsTheMatrix(): Promise<void> {
    const service = this.service()
    Assert.equals(MatrixServiceTest.SAMPLE, service.echo(MatrixServiceTest.SAMPLE))
  }

  async testInvertSwapsRowsAndColumns(): Promise<void> {
    const service = this.service()
    const expected = { data: [[1, 4, 7], [2, 5, 8], [3, 6, 9]], size: 3 }
    Assert.equals(expected, service.invert(MatrixServiceTest.SAMPLE))
  }

  async testFlattenReturnsOneLine(): Promise<void> {
    const service = this.service()
    Assert.equals('1,2,3,4,5,6,7,8,9', service.flatten(MatrixServiceTest.SAMPLE))
  }

  async testSumAddsEveryNumber(): Promise<void> {
    const service = this.service()
    Assert.equals(45, service.sum(MatrixServiceTest.SAMPLE))
  }

  async testMultiplyMultipliesEveryNumber(): Promise<void> {
    const service = this.service()
    Assert.equals(362880, service.multiply(MatrixServiceTest.SAMPLE))
  }

  @ValueSource(["1,2\n3,4\n", "1,2\r\n3,4\r\n", "1, 2\n3 ,4\n\n"])
  async testAcceptsLineEnds(content: string): Promise<void> {
    const service = this.service()
    Assert.equals('1,2,3,4', service.flatten(content))
  }

  @ValueSource(["", "\n", "1,2\n3", "1,2,3\n4,5,6", "1,x\n3,4", "1,\n3,4", "1,Infinity\n3,4", "/etc/hosts", "matrix.csv"])
  async testRefusesBadContent(content: string): Promise<void> {
    const service = this.service()
    const error = Assert.throws(() => service.echo(content))
    Assert.isTrue(error instanceof MatrixRejected)
  }

  async testRefusesAResultThatIsTooLarge(): Promise<void> {
    const service = this.service()
    const error = Assert.throws(() => service.multiply('1e200,1e200\n1,1')) as Error
    Assert.equals('The result is too large.', error.message)
  }

  async testRefusesTooManyRows(): Promise<void> {
    const service = this.service()
    const error = Assert.throws(() => service.echo('1\n'.repeat(101))) as Error
    Assert.equals('The matrix has more than 100 rows.', error.message)
  }

  private service(): MatrixService {
    this.matrixParserService = new MatrixParserService()
    return this.construct(MatrixService)
  }
}
