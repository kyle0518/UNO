import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/auth/useAuth'
import { AppShell } from '@/components/layout/AppShell'
import { GuestEntry } from '@/components/layout/GuestEntry'
import { ModePicker, PlayerCount } from '@/components/solo/ModePicker'
import { playableModes, type PlayableMode } from '@/components/solo/modes'
import type { RuleConfig } from '@/generated/RuleConfig'
import { useTranslation } from '@/i18n'
import { gameSocket } from '@/net/socket'
import { ensureWasmInit } from '@/wasm/init'
import { preset } from '@/wasm/pkg/uno_wasm'

export function CreateRoomPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuth((s) => s.user)
  const token = useAuth((s) => s.token)
  const [mode, setMode] = useState<PlayableMode>(playableModes[0])
  const modeId = mode.id
  const [numPlayers, setNumPlayers] = useState(4)
  const [isPublic, setIsPublic] = useState(true)
  const [busy, setBusy] = useState(false)
  const [connected, setConnected] = useState(gameSocket.status === 'connected')
  const [error, setError] = useState<string | null>(null)
  const pendingRef = useRef(false)
  const loadingEngine = useRef(false)

  useEffect(() => () => { loadingEngine.current = false }, [])

  useEffect(() => {
    if (token) gameSocket.connect(token)
  }, [token])

  useEffect(() => gameSocket.subscribeStatus((status) => {
    setConnected(status === 'connected')
    if (status !== 'connected' && pendingRef.current) {
      pendingRef.current = false
      setBusy(false)
      setError(t('room.serverOffline'))
    }
  }), [t])

  useEffect(
    () =>
      gameSocket.subscribe((msg) => {
        if (!pendingRef.current) return
        if (msg.type === 'room_state') {
          pendingRef.current = false
          void navigate(`/r/${msg.room.code}`)
        } else if (msg.type === 'error') {
          pendingRef.current = false
          setBusy(false)
          setError(msg.message)
        }
      }),
    [navigate],
  )

  const handleCreate = async () => {
    if (loadingEngine.current || pendingRef.current) return
    loadingEngine.current = true
    setBusy(true)
    setError(null)
    try {
      await ensureWasmInit()
      if (!loadingEngine.current) return
      const config = preset(modeId, numPlayers) as RuleConfig
      pendingRef.current = true
      const sent = gameSocket.send({
        type: 'create_room',
        mode_id: modeId,
        config,
        public: isPublic,
      })
      if (!sent) {
        pendingRef.current = false
        setBusy(false)
        setError(t('room.serverOffline'))
      }
    } catch (e) {
      setBusy(false)
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      loadingEngine.current = false
    }
  }

  return (
    <AppShell title={t('route.createRoom')}>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
        <GuestEntry />
        <ModePicker mode={mode} onChange={(next) => {
          setMode(next)
          setNumPlayers(4)
        }} />

        <section className="uno-page-panel grid gap-3 p-4 sm:p-5">
          <PlayerCount id="room-players" count={numPlayers} mode={mode} setCount={setNumPlayers} />
          <button
            type="button"
            role="switch"
            aria-checked={isPublic}
            aria-describedby="visibility-note"
            onClick={() => setIsPublic((v) => !v)}
            className="uno-quiet-action flex min-h-12 items-center justify-between rounded-xl px-4 text-sm font-semibold"
          >
            <span>{t('room.public')}</span>
            <span aria-hidden="true" className="text-accent">{isPublic ? t('common.on') : t('common.off')}</span>
          </button>
          <p id="visibility-note" className="text-sm text-text-muted">
            {isPublic ? t('room.visible') : `${t('room.private')} · ${t('room.hidden')}`}
          </p>
        </section>

        <div className="uno-start-bar">
          {error && <p role="alert" className="mb-2 text-sm text-text-error">{error}</p>}
          {user && !connected && !error && <p role="status" className="mb-2 text-sm">{t('room.connecting')}</p>}
          <button
            type="button"
            disabled={!user || !connected || busy}
            onClick={() => void handleCreate()}
            className="uno-primary-action"
          >
            {busy ? t('room.creating') : t('room.create')}
          </button>
        </div>
      </div>
    </AppShell>
  )
}
