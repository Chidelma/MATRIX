@Test(MatrixTestSetup, {"partition":"tests"})
export default class MatrixControllerTest {
  private static readonly MATRIX = { content: '1,2\n3,4' }

  @Fake
  matrixService!: MatrixService

  async testPassesTheContentToEachOperation(): Promise<void> {
    this.matrixService = {
      echo: (content: string) => `echo ${content}`,
      invert: () => ({ data: [[1]], size: 1 }),
      flatten: (content: string) => `flatten ${content}`,
      sum: () => 10,
      multiply: () => 24,
    } as unknown as MatrixService
    const controller = this.construct(MatrixController)
    Assert.equals('echo 1,2\n3,4', controller.postEcho(MatrixControllerTest.MATRIX))
    Assert.equals({ data: [[1]], size: 1 }, controller.postInvert(MatrixControllerTest.MATRIX))
    Assert.equals('flatten 1,2\n3,4', controller.postFlatten(MatrixControllerTest.MATRIX))
    Assert.equals(10, controller.postSum(MatrixControllerTest.MATRIX))
    Assert.equals(24, controller.postMultiply(MatrixControllerTest.MATRIX))
  }
}
