import { useState } from 'react'
import { useAuth } from '@/auth/useAuth'
import { useTranslation } from '@/i18n'

/** Common guest step for hosting, entering a code, and following an invite URL. */
export function GuestEntry({ onSuccess }: { onSuccess?: () => void }) {
  const { t } = useTranslation()
  const user = useAuth((s) => s.user)
  const guestLogin = useAuth((s) => s.guestLogin)
  const loading = useAuth((s) => s.loading)
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function enter() {
    if (!nickname.trim() || loading) return
    setError(null)
    try {
      await guestLogin(nickname.trim())
      onSuccess?.()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  if (user) return null

  return (
    <form
      className="uno-page-panel grid gap-3 p-4 sm:p-5"
      onSubmit={(e) => {
        e.preventDefault()
        void enter()
      }}
    >
      <label htmlFor="guest-name" className="text-sm font-bold">{t('room.needLogin')}</label>
      <div className="flex min-w-0 items-center gap-2">
        <input
          id="guest-name"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder={t('room.nickname')}
          autoComplete="nickname"
          className="uno-field min-w-0 flex-1"
          required
        />
        <button
          type="submit"
          disabled={loading || !nickname.trim()}
          className="uno-primary-action min-h-12 rounded-xl px-5 text-sm font-bold"
        >
          {t('room.enter')}
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-text-error">{error}</p>}
    </form>
  )
}
