import type { FileChoice } from '/models/FileChoice.ts'
import type { MatrixData } from '/models/MatrixData.ts'
import type { OperationChoice } from '/models/OperationChoice.ts'
import type { Problem } from '/models/Problem.ts'

@Service
export default class CalculatorService {
  private static readonly MAXIMUM_BYTES = 60000

  @Needs
  readonly matrixClient!: MatrixClient

  private content = ''
  operation = 'echo'
  rows: string[][] = []
  problem = ''

  async choose(event: FileChoice): Promise<void> {
    this.clear()
    this.content = ''
    await this.report(async () => this.read(event.target.files))
  }

  select(event: OperationChoice): void {
    this.clear()
    this.operation = event.target.value
  }

  async run(): Promise<void> {
    this.clear()
    await this.report(async () => {
      this.rows = this.cells(await this.calculate())
    })
  }

  private clear(): void {
    this.rows = []
    this.problem = ''
  }

  private async read(files: File[]): Promise<void> {
    const small = files.filter((file) => file.size <= CalculatorService.MAXIMUM_BYTES)
    if (small.length < files.length) {
      throw new Error('The file is too large. The limit is 60,000 bytes.')
    }
    this.content = (await Promise.all(small.map((file) => file.text()))).join('')
  }

  private calculate(): Promise<unknown> {
    const matrix = { content: this.content }
    const operations: Record<string, () => Promise<unknown>> = {
      echo: () => this.matrixClient.echo(matrix),
      invert: () => this.matrixClient.invert(matrix),
      flatten: () => this.matrixClient.flatten(matrix),
      sum: () => this.matrixClient.sum(matrix),
      multiply: () => this.matrixClient.multiply(matrix),
    }
    return operations[this.operation]()
  }

  private cells(answer: unknown): string[][] {
    const data = (answer as MatrixData).data
    return data ? data.map((row) => row.map(String)) : this.lines(String(answer))
  }

  private lines(text: string): string[][] {
    return text.split('\n').map((line) => line.split(','))
  }

  private async report(action: () => Promise<void>): Promise<void> {
    try {
      await action()
    } catch (error) {
      const { message } = { message: (error as Error).message, ...Behaviors.errorBody<Problem>(error) }
      this.problem = message
    }
  }
}
