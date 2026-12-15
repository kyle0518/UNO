import { afterEach, expect, it, vi } from 'vitest'
import { GameSocket } from './socket'

class FakeSocket {
  static readonly OPEN = 1
  static readonly sockets: FakeSocket[] = []
  readyState = FakeSocket.OPEN
  onclose?: () => void
  onmessage?: (event: { data: string }) => void
  close = vi.fn()
  constructor() {
    FakeSocket.sockets.push(this)
  }
  welcome(id: number) {
    this.onmessage?.({ data: JSON.stringify({ type: 'welcome', user: { id } }) })
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  FakeSocket.sockets.length = 0
})

it('ignores stale messages and closes when an account changes', () => {
  vi.stubGlobal('WebSocket', FakeSocket)
  vi.useFakeTimers()
  const client = new GameSocket()
  client.connect('token-a')
  const old = FakeSocket.sockets[0]!
  old.welcome(1)
  client.connect('token-b')
  expect(old.close).toHaveBeenCalledOnce()
  expect(client.user).toBeNull()
  FakeSocket.sockets[1]!.welcome(2)
  old.welcome(1)
  old.onclose?.()
  vi.advanceTimersByTime(15_000)
  expect(FakeSocket.sockets).toHaveLength(2)
  expect(client.user?.id).toBe(2)
  expect(client.status).toBe('connected')
  client.disconnect()
  expect(client.user).toBeNull()
})

it('does not reconnect twice when a new screen reconnects before the retry timer', () => {
  vi.stubGlobal('WebSocket', FakeSocket)
  vi.useFakeTimers()
  const client = new GameSocket()
  client.connect('token')
  FakeSocket.sockets[0]!.onclose?.()
  client.connect('token')
  vi.advanceTimersByTime(15_000)
  expect(FakeSocket.sockets).toHaveLength(2)
  client.disconnect()
})
