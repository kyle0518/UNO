import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { apiClient } from '@/api/client'
import { useAuth } from '@/auth/useAuth'
import { AppShell } from '@/components/layout/AppShell'
import { GameIcon } from '@/components/layout/GameIcon'
import type { RoomInfo } from '@/generated/RoomInfo'
import { useTranslation, type TranslationKey } from '@/i18n'
import { gameSocket } from '@/net/socket'

const action = 'inline-flex min-h-12 items-center justify-center rounded-2xl px-4 text-sm font-bold'
const quiet = 'uno-quiet-action ' + action

type Directory = 'loading' | 'error' | RoomInfo[]

export function LanPage() {
  const { t } = useTranslation()
  const user = useAuth((state) => state.user)
  const loading = useAuth((state) => state.loading)
  const logout = useAuth((state) => state.logout)
  const [rooms, setRooms] = useState<Directory>('loading')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    void apiClient.publicRooms(signal).then(
      (result) => {
        if (signal.aborted) return
        setRooms(result
          .filter((room) => room.public && room.status === 'waiting')
          .sort((a, b) => a.code.localeCompare(b.code)))
      },
      () => { if (!signal.aborted) setRooms('error') },
    )
    return () => controller.abort()
  }, [revision])

  return (
    <AppShell title={t('lan.title')}>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
        <p className="text-sm text-text-muted">{t('lan.hint')}</p>
        <nav className="uno-lan-actions" aria-label={t('lan.title')}>
          <Link className="uno-primary-action" to="/create">
            <GameIcon name="plus" size={26} />
            <strong>{t('home.createRoom')}</strong>
            <small>{t('lan.hostHint')}</small>
          </Link>
          <Link className="uno-quiet-action" to="/join">
            <GameIcon name="code" size={26} />
            <strong>{t('home.joinRoom')}</strong>
            <small>{t('lan.codeHint')}</small>
          </Link>
        </nav>
        <section className="uno-page-panel flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">{t('lan.roomList')}</h2>
            <button
              className={quiet + ' gap-1.5'}
              type="button"
              disabled={rooms === 'loading'}
              onClick={() => {
                setRooms('loading')
                setRevision((n) => n + 1)
              }}
            >
              <GameIcon name="refresh" size={17} />
              {t('lan.refresh')}
            </button>
          </div>
          {rooms === 'loading' && <p role="status">{t('common.loading')}</p>}
          {rooms === 'error' && <p role="alert">{t('lan.loadFailed')}</p>}
          {Array.isArray(rooms) && (rooms.length === 0 ? (
            <p role="status" className="text-sm leading-6 text-text-muted">{t('lan.empty')}</p>
          ) : (
            <ul className="grid gap-2">
              {rooms.map((room) => (
                <li key={room.code}>
                  <Link
                    className="uno-quiet-action flex min-h-14 flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm"
                    to={`/r/${room.code}`}
                  >
                    <strong className="tracking-widest">{room.code}</strong>
                    <span>{t(`mode.${room.config.mode_id}` as TranslationKey) ?? room.config.mode_id}</span>
                    <span>{t('lan.seats', {
                      used: room.seats.filter((seat) => seat.occupant.type !== 'empty').length,
                      total: room.seats.length,
                    })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </section>
        <nav aria-label={t('lan.account')} className="flex flex-wrap items-center gap-3">
          <Link className={quiet} to="/leaderboard">{t('home.leaderboard')}</Link>
          <Link className={quiet} to="/daily">{t('home.daily')}</Link>
          {user && <Link className={quiet} to="/stats">{t('home.stats')}</Link>}
          {user ? (
            <>
              <span className="break-all text-sm">{t('home.signedInAs', { name: user.name })}</span>
              {user.is_guest && <Link className={quiet} to="/register">{t('home.upgradeAccount')}</Link>}
              <button
                type="button"
                className={quiet}
                disabled={loading}
                onClick={() => {
                  gameSocket.disconnect()
                  void logout()
                }}
              >
                {t('home.logout')}
              </button>
            </>
          ) : !loading && <Link className={quiet} to="/login">{t('home.login')}</Link>}
        </nav>
      </div>
    </AppShell>
  )
}
