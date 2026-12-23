@Test(CalculatorTestSetup, {"partition":"tests"})
export default class CalculatorServiceTest {
  private static readonly SAMPLE = '1,2\n3,4'

  @Fake
  matrixClient!: MatrixClient

  async testShowsTheAnswerOfTheChosenOperation(): Promise<void> {
    const calculator = this.calculator()
    await calculator.choose({ target: { files: [new File([CalculatorServiceTest.SAMPLE], 'matrix.csv')] } })
    await calculator.run()
    Assert.equals([['1', '2'], ['3', '4']], calculator.rows)
    calculator.select({ target: { value: 'invert' } })
    Assert.equals([], calculator.rows)
    await calculator.run()
    Assert.equals([['1', '3'], ['2', '4']], calculator.rows)
  }

  async testRefusesALargeFile(): Promise<void> {
    const calculator = this.calculator()
    await calculator.choose({ target: { files: [new File(['1'.repeat(60001)], 'large.csv')] } })
    Assert.equals('The file is too large. The limit is 60,000 bytes.', calculator.problem)
  }

  private calculator(): CalculatorService {
    this.matrixClient = {
      echo: async (matrix: MatrixText) => matrix.content,
      invert: async () => ({ data: [[1, 3], [2, 4]], size: 2 }),
    } as unknown as MatrixClient
    return this.construct(CalculatorService)
  }
}
