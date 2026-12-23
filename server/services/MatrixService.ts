import type { MatrixData } from '/models/MatrixData.ts'

@Service
export default class MatrixService {
  private static readonly SEPARATOR = ','

  @Needs
  matrixParserService!: MatrixParserService

  echo(content: string): string {
    const matrix = this.matrixParserService.parse(content)
    return matrix.data.map((row) => row.join(MatrixService.SEPARATOR)).join('\n')
  }

  invert(content: string): MatrixData {
    const matrix = this.matrixParserService.parse(content)
    const data = matrix.data.map((row, index) => matrix.data.map((line) => line[index]))
    return { data, size: matrix.size }
  }

  flatten(content: string): string {
    return this.values(content).join(MatrixService.SEPARATOR)
  }

  sum(content: string): number {
    const total = this.values(content).reduce((result, value) => result + value, 0)
    return this.requireFinite(total)
  }

  multiply(content: string): number {
    const product = this.values(content).reduce((result, value) => result * value, 1)
    return this.requireFinite(product)
  }

  private values(content: string): number[] {
    return this.matrixParserService.parse(content).data.flat()
  }

  private requireFinite(value: number): number {
    if (!Number.isFinite(value)) {
      throw new MatrixRejected('The result is too large.')
    }
    return value
  }
}
