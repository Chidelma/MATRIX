# MATRIX

MATRIX is a small web app with two parts:

- **Matrix calculator.** You send a square matrix as CSV text, and you choose an operation: echo, invert, flatten, sum or multiply. A page in the browser does the same with a CSV file.
- **Flight search.** You filter a list of sample flights, and the app sorts them by a score.

It began as a programming exercise. Today it is also a small example of an app on two frameworks: [KYCKR](https://github.com/d31ma/KYCKR) runs the server (TypeScript) and [KWYCKR](https://github.com/d31ma/KWYCKR) builds the page. The page uses [DuVay](https://github.com/d31ma/DUVAY) components.

## Install

You need:

- [Bun](https://bun.sh/) 1.4 or newer, and Node.js
- Three programs, built from the `develop` branch of their projects, because there is no release with these features yet:
  - `yckr`, the launcher, from [YCKR](https://github.com/d31ma/YCKR): `cargo build --release --locked -p yckr --bin yckr`
  - `kwyckr` from [KWYCKR](https://github.com/d31ma/KWYCKR): `cargo build --release --locked -p kwyckr-cli`
  - `kyckr` from [KYCKR](https://github.com/d31ma/KYCKR): `cargo build --release --locked -p kyckr-cli --bin kyckr --features shipped`

Put `yckr` on your `PATH`. Tell the scripts of this project where the other two files are:

```bash
export KWYCKR_PATH=/path/to/kwyckr KYCKR_PATH=/path/to/kyckr
```

```bash
bun install
```

## Run

```bash
bun run start
```

Open <http://127.0.0.1:8080>. Choose `matrix.csv`, choose an operation, then press **Calculate**.

## Use the service

Every matrix route takes `POST` with a JSON body. The body has one field, `content`: the text of the CSV file.

```bash
curl -H 'content-type: application/json' -d '{"content":"1,2,3\n4,5,6\n7,8,9"}' http://127.0.0.1:8080/sum
```

| Route | Answer for the sample file `matrix.csv` |
| --- | --- |
| `POST /echo` | `"1,2,3\n4,5,6\n7,8,9"` |
| `POST /invert` | `{"data":[[1,4,7],[2,5,8],[3,6,9]],"size":3}` |
| `POST /flatten` | `"1,2,3,4,5,6,7,8,9"` |
| `POST /sum` | `45` |
| `POST /multiply` | `362880` |

"Invert" swaps rows and columns. It is not the inverse matrix of mathematics.

Rules for the matrix:

- It is square, every cell is a number, and it has at most 100 rows. Empty lines at the end are fine.
- The body has at most 64 KiB.
- The service never opens a file. It reads only the text that you send.

A matrix that breaks a rule gets `422` with `{"code":"matrix-rejected","message":"..."}`. A body with a wrong shape gets `400`, and a body that is too large gets `413`.

### Flight search

`GET /flights/search` takes four optional query values:

| Value | Meaning |
| --- | --- |
| `earliest`, `latest` | the range for the departure time, such as `2017-06-01T00:00:00Z` |
| `hours` | the longest flight time |
| `carrier` | the airline code, such as `AA` |

The flights are sample data. The server reads them from the address in `flights.source` in `server/application.json`, so this route needs the internet.

The lowest score comes first. The score is the flight time in hours (times 0.9 for the chosen airline) plus the distance in hundreds of kilometres. The distance is the great-circle distance between the two airports. The app knows the seven airports of the sample data.

## Test

```bash
bun run test
```

This runs the unit tests of the page and the server. Then it starts the app and calls every route.

The browser test needs Chromium once:

```bash
bunx playwright install chromium
```

```bash
bun run test:browser
```

## Project layout

| Path | Content |
| --- | --- |
| `server/` | controllers, services, models, errors and tests of the service |
| `client/` | the page, its components and its service |
| `tests/` | tests that use the running app |
| `vendor/duvay/`, `ui/` | the DuVay source and the copied `w-alert` component |
| `scripts/yckr.ts` | calls `yckr` with your local builds |
| `scripts/duvay.mjs` | builds the DuVay files in `client/shared/assets/duvay` (`bun run duvay`) |

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE). DuVay has its own MIT licence in `vendor/duvay/LICENSE`.
