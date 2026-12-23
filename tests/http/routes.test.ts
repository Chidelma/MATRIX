import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import RunningApp from '../support/RunningApp'

const sample = await Bun.file(join(import.meta.dir, '../../matrix.csv')).text()
let app: RunningApp

const post = (operation: string, body: unknown) =>
  fetch(`${app.address}/${operation}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })

beforeAll(async () => {
  app = await RunningApp.start(18474)
}, 30000)

afterAll(async () => {
  await app?.stop()
})

describe('matrix routes', () => {
  test.each([
    ['echo', '1,2,3\n4,5,6\n7,8,9'],
    ['invert', { data: [[1, 4, 7], [2, 5, 8], [3, 6, 9]], size: 3 }],
    ['flatten', '1,2,3,4,5,6,7,8,9'],
    ['sum', 45],
    ['multiply', 362880],
  ])('%s answers for the sample file', async (operation, expected) => {
    for (const content of [sample, `${sample}\n`]) {
      const answer = await post(operation, { content })
      expect(answer.status).toBe(200)
      expect(await answer.json()).toEqual(expected)
    }
  })

  test.each([
    ['not square', '1,2\n3'],
    ['not numbers', '1,x\n3,4'],
    ['empty', ''],
  ])('refuses a matrix that is %s', async (_name, content) => {
    for (const operation of ['echo', 'invert', 'flatten', 'sum', 'multiply']) {
      const answer = await post(operation, { content })
      expect(answer.status).toBe(422)
      expect((await answer.json()).code).toBe('matrix-rejected')
    }
  })

  test('refuses a body that is too large', async () => {
    expect((await post('sum', { content: '1'.repeat(70000) })).status).toBe(413)
  })

  test('does not open a path', async () => {
    const path = join(import.meta.dir, '../../matrix.csv')
    expect(await Bun.file(path).exists()).toBe(true)
    expect((await post('echo', { file: path })).status).toBe(400)
    const answer = await post('echo', { content: path })
    expect(answer.status).toBe(422)
    expect(await answer.text()).not.toContain('1,2,3')
  })
})

describe('flight search', () => {
  test('sorts by score and gives the same answer again', async () => {
    const first = await (await fetch(`${app.address}/flights/search`)).json()
    const second = await (await fetch(`${app.address}/flights/search`)).json()
    expect(first.map((flight: { carrier: string }) => flight.carrier)).toEqual(['DL', 'AA'])
    expect(second).toEqual(first)
  })

  test('filters by hours and carrier', async () => {
    const answer = await fetch(`${app.address}/flights/search?hours=8&carrier=AA`)
    expect((await answer.json()).length).toBe(1)
  })

  test('refuses a time that is not a date', async () => {
    expect((await fetch(`${app.address}/flights/search?earliest=soon`)).status).toBe(422)
  })

  test('refuses hours that are not a number', async () => {
    expect((await fetch(`${app.address}/flights/search?hours=many`)).status).toBe(400)
  })
})
