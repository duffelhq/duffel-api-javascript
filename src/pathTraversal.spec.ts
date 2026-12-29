import nock from 'nock'
import { Client } from './Client'
import { Duffel } from './index'

const duffel = new Duffel({ token: 'mockToken' })

const attempts: [string, () => Promise<unknown>][] = [
  ['orders.get with ../', () => duffel.orders.get('../orders')],
  [
    'orders.get with a percent-encoded dot segment',
    () => duffel.orders.get('%2e%2e'),
  ],
  ['orders.get with a backslash', () => duffel.orders.get('..\\orders')],
  [
    'orders.get with a dot segment split by a tab',
    () => duffel.orders.get('.\t.'),
  ],
  [
    'orderCancellations.confirm retargeted to a payment intent',
    () =>
      duffel.orderCancellations.confirm(
        '../../payments/payment_intents/pit_123',
      ),
  ],
  [
    'orderCancellations.confirm with the suffix cut off by ?',
    () => duffel.orderCancellations.confirm('ore_123?'),
  ],
  [
    'paymentIntents.confirm with the suffix cut off by #',
    () => duffel.paymentIntents.confirm('pit_123#'),
  ],
  [
    'identity.customerUsers.get with ../',
    () => duffel.identity.customerUsers.get('../users'),
  ],
  [
    'stays.bookings.cancel retargeted to another booking',
    () => duffel.stays.bookings.cancel('../bookings/bok_other'),
  ],
  [
    'offers.update with ../ in the passenger id',
    () =>
      duffel.offers.update('off_123', '../../../air/orders', {
        type: 'adult',
      } as any),
  ],
  ['webhooks.delete with ..', () => duffel.webhooks.delete('..')],
  ['orders.get with an empty id', () => duffel.orders.get('')],
]

describe('resource ids are confined to a single path segment', () => {
  let requestedPaths: string[]

  beforeEach(() => {
    requestedPaths = []
    const scope = nock(/(.*)/).persist()
    for (const method of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']) {
      scope.intercept(/.*/, method).reply(function (uri) {
        requestedPaths.push(`${method} ${uri}`)
        return [200, { data: [] }]
      })
    }
  })

  afterEach(() => {
    nock.cleanAll()
  })

  test.each(attempts)(
    'rejects %s without sending a request',
    async (_, call) => {
      await expect(call()).rejects.toThrow()
      expect(requestedPaths).toEqual([])
    },
  )

  test('valid ids still reach their own route', async () => {
    await duffel.orders.get('ord_00009hthhsUZ8W4LxQgkjo')
    await duffel.orderCancellations.confirm('ore_00009qzZWzjDipIkqpaUAj')
    expect(requestedPaths).toEqual([
      'GET /air/orders/ord_00009hthhsUZ8W4LxQgkjo',
      'POST /air/order_cancellations/ore_00009qzZWzjDipIkqpaUAj/actions/confirm',
    ])
  })

  test('Client.request refuses paths that would leave the requested route', async () => {
    const client = new Client({ token: 'mockToken' })
    for (const path of [
      'air/orders/../orders',
      '/air/orders/%2E%2e/orders',
      'air\\orders',
      'air/orders/x?y',
      '//attacker.example/air/orders',
    ]) {
      await expect(client.request({ method: 'GET', path })).rejects.toThrow()
    }
    expect(requestedPaths).toEqual([])
  })
})
