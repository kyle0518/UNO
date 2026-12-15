import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '@/auth/useAuth'
import { AppRoutes } from '@/routes'
import { useSettings } from '@/settings/useSettings'

function visit(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

describe('Self-hosted multiplayer directory', () => {
  beforeEach(() => {
    useAuth.getState().resetAuthForTest()
    useSettings.getState().resetSettings()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps home playable without a server and defers the directory request', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json([]))
    vi.stubGlobal('fetch', fetch)
    useAuth.setState({ serverStatus: 'offline' })
    const offline = visit('/')
    expect(screen.getByRole('link', { name: /^快速 vs AI\s*模式、難度與房規$/ })).toBeVisible()
    expect(screen.queryByRole('link', { name: /^區網多人/ })).toBeNull()
    offline.unmount()
    useAuth.setState({ serverStatus: 'online' })
    visit('/')
    expect(fetch).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('link', { name: /^區網多人\s*開房或輸入代碼$/ }))
    expect(await screen.findByText(/目前沒有等待中的公開房間/)).toBeVisible()
    expect(fetch).toHaveBeenCalledWith('/api/rooms', expect.any(Object))
    expect(screen.getByRole('link', { name: /^加入房間\s*輸入 6 碼代碼$/ })).toHaveAttribute('href', '/join')
  })

  it('accepts a pasted invite without navigating to its origin or truncating a typo', () => {
    visit('/join')
    const field = screen.getByLabelText('房間代碼')
    fireEvent.change(field, { target: { value: '  aBc-234 ' } })
    expect(field).toHaveValue('ABC234')
    fireEvent.change(field, { target: { value: 'ABC2345' } })
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveValue('ABC2345')
    fireEvent.change(field, { target: { value: 'http://example.test:8787/r/aBc234?invite' } })
    expect(field).toHaveValue('ABC234')
    expect(field).toHaveAttribute('aria-invalid', 'false')
    expect(screen.getByRole('button', { name: '加入房間' })).toBeDisabled()
  })

  it('retries a failed request without exposing private or in-progress rooms', async () => {
    const publicRoom = {
      code: 'ABC123',
      status: 'waiting',
      public: true,
      config: { mode_id: 'classic' },
      seats: [{ occupant: { type: 'bot' } }, { occupant: { type: 'empty' } }],
    }
    vi.stubGlobal('fetch', vi.fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(Response.json([
        publicRoom,
        { ...publicRoom, code: 'HIDDEN', public: false },
        { ...publicRoom, code: 'ACTIVE', status: 'playing' },
      ])))
    visit('/lan')
    expect(await screen.findByRole('alert')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: '重新整理' }))
    const link = await screen.findByRole('link', { name: /ABC123/ })
    expect(link).toHaveAttribute('href', '/r/ABC123')
    expect(link).toHaveTextContent('已入座 1/2')
    expect(screen.queryByText(/HIDDEN|ACTIVE/)).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
