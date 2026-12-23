import type { MatrixData } from '/models/MatrixData.ts'

@Service
export default class MatrixParserService {
  private static readonly MAXIMUM_SIZE = 100
  private static readonly LINE_END = /\r?\n/
  private static readonly LAST_LINE_END = /(\r?\n)+$/

  parse(content: string): MatrixData {
    const cells = this.split(content)
    this.requireSize(cells.length)
    this.requireSquare(cells)
    const data = cells.map((row) => row.map((cell) => this.toNumber(cell)))
    return { data, size: data.length }
  }

  private split(content: string): string[][] {
    const text = content.replace(MatrixParserService.LAST_LINE_END, '')
    return text.split(MatrixParserService.LINE_END).map((line) => line.split(','))
  }

  private requireSize(size: number): void {
    if (size > MatrixParserService.MAXIMUM_SIZE) {
      throw new MatrixRejected(`The matrix has more than ${MatrixParserService.MAXIMUM_SIZE} rows.`)
    }
  }

  private requireSquare(cells: string[][]): void {
    if (cells.some((row) => row.length !== cells.length)) {
      throw new MatrixRejected('The matrix is not square.')
    }
  }

  private toNumber(cell: string): number {
    const value = Number(cell)
    if (![value, Number.parseFloat(cell)].every(Number.isFinite)) {
      throw new MatrixRejected('A cell of the matrix is not a number.')
    }
    return value
  }
}
