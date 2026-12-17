import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/api/http', () => ({
  http: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

import { http } from '@/api/http'
import { announcementService } from '@/services/announcementService'

describe('announcementService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('getAll() GETs /announcements and returns .data', async () => {
    const payload = [{ id: 1, title: 'A' }]
    http.get.mockResolvedValueOnce({ data: payload })
    const result = await announcementService.getAll()
    expect(http.get).toHaveBeenCalledWith('/announcements')
    expect(result).toEqual(payload)
  })

  it('get(id) GETs /announcements/:id and returns .data', async () => {
    const payload = { id: 7, title: 'A' }
    http.get.mockResolvedValueOnce({ data: payload })
    const result = await announcementService.get(7)
    expect(http.get).toHaveBeenCalledWith('/announcements/7')
    expect(result).toEqual(payload)
  })

  it('create(data) POSTs /announcements and returns .data', async () => {
    const body = { title: 'New' }
    const payload = { message: 'created', data: { id: 3, title: 'New' } }
    http.post.mockResolvedValueOnce({ data: payload })
    const result = await announcementService.create(body)
    expect(http.post).toHaveBeenCalledWith('/announcements', body)
    expect(result).toEqual(payload)
  })

  it('update(id, data) PUTs /announcements/:id and returns .data', async () => {
    const body = { title: 'Edit' }
    const payload = { message: 'updated', data: { id: 5, title: 'Edit' } }
    http.put.mockResolvedValueOnce({ data: payload })
    const result = await announcementService.update(5, body)
    expect(http.put).toHaveBeenCalledWith('/announcements/5', body)
    expect(result).toEqual(payload)
  })

  it('delete(id) DELETEs /announcements/:id and returns .data', async () => {
    const payload = { message: 'deleted' }
    http.delete.mockResolvedValueOnce({ data: payload })
    const result = await announcementService.delete(9)
    expect(http.delete).toHaveBeenCalledWith('/announcements/9')
    expect(result).toEqual(payload)
  })

  it('getActive() GETs /announcements/active and returns .data', async () => {
    const payload = { title: 'Active', content: 'Hi' }
    http.get.mockResolvedValueOnce({ data: payload })
    const result = await announcementService.getActive()
    expect(http.get).toHaveBeenCalledWith('/announcements/active')
    expect(result).toEqual(payload)
  })
})
