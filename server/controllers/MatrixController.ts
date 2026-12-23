import type { MatrixData } from '/models/MatrixData.ts'
import type { MatrixText } from '/models/MatrixText.ts'

@RequestRoute("")
@Public
export default class MatrixController {
  @Needs
  matrixService!: MatrixService

  @PostRoute("/echo")
  postEcho(@FromBody matrix: MatrixText): string {
    return this.matrixService.echo(matrix.content)
  }

  @PostRoute("/invert")
  postInvert(@FromBody matrix: MatrixText): MatrixData {
    return this.matrixService.invert(matrix.content)
  }

  @PostRoute("/flatten")
  postFlatten(@FromBody matrix: MatrixText): string {
    return this.matrixService.flatten(matrix.content)
  }

  @PostRoute("/sum")
  postSum(@FromBody matrix: MatrixText): number {
    return this.matrixService.sum(matrix.content)
  }

  @PostRoute("/multiply")
  postMultiply(@FromBody matrix: MatrixText): number {
    return this.matrixService.multiply(matrix.content)
  }
}
