import nock from 'nock'
import { Duffel } from '../index'
import { MOCK_SEARCH_RESULT } from './mocks'
import { StaysSearchParams } from './StaysTypes'

const duffel = new Duffel({ token: 'mockToken' })
describe('Stays', () => {
  afterEach(() => {
    nock.cleanAll()
  })

  it('should post location params to /stays/search when `search` is called', async () => {
    const mockResponse = { data: { results: [MOCK_SEARCH_RESULT] } }
    const mockSearchParams: StaysSearchParams = {
      location: {
        radius: 5,
        geographic_coordinates: {
          latitude: 40.73061,
          longitude: -73.935242,
        },
      },
      check_in_date: '2023-10-20',
      check_out_date: '2023-10-24',
      guests: [{ type: 'adult' }, { type: 'adult' }, { type: 'child', age: 5 }],
      rooms: 1,
      mobile: false,
      free_cancellation_only: false,
      instant_payment: null,
    }

    nock(/(.*)/)
      .post('/stays/search', (body) => {
        expect(body.data).toEqual(mockSearchParams)
        return true
      })
      .reply(200, mockResponse)
    const response = await duffel.stays.search(mockSearchParams)
    expect(response.data).toEqual(mockResponse.data)
  })

  it('should post accommodation params to /stays/search when `search` is called', async () => {
    const mockResponse = { data: { results: [MOCK_SEARCH_RESULT] } }
    const mockSearchParams: StaysSearchParams = {
      accommodation: {
        ids: ['acc_12345'],
        fetch_rates: true,
      },
      check_in_date: '2023-10-20',
      check_out_date: '2023-10-24',
      guests: [{ type: 'adult' }, { type: 'adult' }, { type: 'child', age: 5 }],
      rooms: 1,
    }

    nock(/(.*)/)
      .post('/stays/search', (body) => {
        expect(body.data).toEqual(mockSearchParams)
        return true
      })
      .reply(200, mockResponse)
    const response = await duffel.stays.search(mockSearchParams)
    expect(response.data).toEqual(mockResponse.data)
  })

  it('should alternatively accept `guests` with `accommodation` as a search criteria and post it to /stays/search', async () => {
    const mockResponse = { data: { results: [MOCK_SEARCH_RESULT] } }
    const mockSearchParams: StaysSearchParams = {
      accommodation: {
        ids: ['acc_12345'],
        fetch_rates: true,
      },
      check_in_date: '2023-10-20',
      check_out_date: '2023-10-24',
      guests: [
        { type: 'adult' },
        { type: 'adult' },
        { type: 'child', age: 5 },
        { type: 'child', age: 11 },
      ],
      rooms: 2,
    }

    nock(/(.*)/)
      .post('/stays/search', (body) => {
        expect(body.data).toEqual(mockSearchParams)
        return true
      })
      .reply(200, mockResponse)
    const response = await duffel.stays.search(mockSearchParams)
    expect(response.data).toEqual(mockResponse.data)
  })

  it('should alternatively accept `guests` with `location` as a search criteria and post it to /stays/search', async () => {
    const mockResponse = { data: { results: [MOCK_SEARCH_RESULT] } }
    const mockSearchParams: StaysSearchParams = {
      location: {
        radius: 5,
        geographic_coordinates: {
          latitude: 40.73061,
          longitude: -73.935242,
        },
      },
      check_in_date: '2023-10-20',
      check_out_date: '2023-10-24',
      guests: [
        { type: 'adult' },
        { type: 'adult' },
        { type: 'child', age: 5 },
        { type: 'child', age: 11 },
      ],
      rooms: 2,
    }

    nock(/(.*)/)
      .post('/stays/search', (body) => {
        expect(body.data).toEqual(mockSearchParams)
        return true
      })
      .reply(200, mockResponse)
    const response = await duffel.stays.search(mockSearchParams)
    expect(response.data).toEqual(mockResponse.data)
  })

  it('should send `negotiated_rate_ids` and surface negotiated rate fields in the response', async () => {
    const mockResponse = { data: { results: [MOCK_SEARCH_RESULT] } }
    const mockSearchParams: StaysSearchParams = {
      accommodation: {
        ids: ['acc_12345'],
        fetch_rates: true,
      },
      check_in_date: '2023-10-20',
      check_out_date: '2023-10-24',
      guests: [{ type: 'adult' }, { type: 'adult' }],
      rooms: 1,
      negotiated_rate_ids: ['nre_0000AvtkNoC81yBytDM9PE'],
    }

    nock(/(.*)/)
      .post('/stays/search', (body) => {
        expect(body.data).toEqual(mockSearchParams)
        return true
      })
      .reply(200, mockResponse)
    const response = await duffel.stays.search(mockSearchParams)
    expect(response.data).toEqual(mockResponse.data)
  })

  it('should send `eligible_deal_types` and surface `deal_types` in the response', async () => {
    const [room] = MOCK_SEARCH_RESULT.accommodation.rooms
    const [publicRate, dealRate] = room.rates
    const mockResult = {
      ...MOCK_SEARCH_RESULT,
      accommodation: {
        ...MOCK_SEARCH_RESULT.accommodation,
        rooms: [
          {
            ...room,
            rates: [
              { ...publicRate, deal_types: [] },
              { ...dealRate, deal_types: ['government'] },
            ],
          },
        ],
      },
    }
    const mockResponse = { data: { results: [mockResult] } }
    const mockSearchParams: StaysSearchParams = {
      accommodation: {
        ids: ['acc_12345'],
        fetch_rates: true,
      },
      check_in_date: '2023-10-20',
      check_out_date: '2023-10-24',
      guests: [{ type: 'adult' }, { type: 'adult' }],
      rooms: 1,
      eligible_deal_types: ['government', 'military'],
    }

    nock(/(.*)/)
      .post('/stays/search', (body) => {
        expect(body.data).toEqual(mockSearchParams)
        return true
      })
      .reply(200, mockResponse)
    const response = await duffel.stays.search(mockSearchParams)
    expect(response.data).toEqual(mockResponse.data)
  })
})
