import type { Problem } from '/models/Problem.ts'

@ErrorHandler
export default class ProblemErrorHandler {
  @HandlesError
  @ResponseStatus(422)
  refuseMatrix(error: MatrixRejected): Problem {
    return { code: 'matrix-rejected', message: error.message }
  }

  @HandlesError
  @ResponseStatus(422)
  refuseSearch(error: SearchRejected): Problem {
    return { code: 'search-rejected', message: error.message }
  }

  @HandlesError
  @ResponseStatus(502)
  reportSource(error: FlightSourceFailed): Problem {
    return { code: 'flight-source-failed', message: error.message }
  }
}
