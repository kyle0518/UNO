import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/auth/useAuth'
import { AppShell } from '@/components/layout/AppShell'
import { GuestEntry } from '@/components/layout/GuestEntry'
import { useTranslation } from '@/i18n'

// Extract only an invite code. Never navigate to a supplied origin or silently
// truncate a longer string to a different, valid room.
function normalizeCode(input: string) {
  const value = input.trim()
  const invite = value.match(/^(?:https?:\/\/[^/?#]+)?\/r\/([a-z0-9]{6})\/?(?:[?#].*)?$/i)
  return (invite?.[1] ?? value.replace(/[\s-]/g, '')).toUpperCase()
}

export function JoinRoomPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuth((s) => s.user)
  const codeInput = useRef<HTMLInputElement>(null)
  const [code, setCode] = useState('')
  const valid = /^[A-Z0-9]{6}$/.test(code)
  const malformed = code.length > 6 || /[^A-Z0-9]/.test(code)

  return (
    <AppShell title={t('route.joinRoom')}>
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <GuestEntry onSuccess={() => codeInput.current?.focus()} />
        <form
          className="uno-page-panel grid min-w-0 gap-4 p-5 sm:p-6"
          onSubmit={(e) => {
            e.preventDefault()
            if (user && valid) void navigate(`/r/${code}`)
          }}
        >
          <label htmlFor="room-code" className="font-bold">{t('room.joinCode')}</label>
          <input
            id="room-code"
            ref={codeInput}
            value={code}
            onChange={(e) => setCode(normalizeCode(e.target.value))}
            placeholder={t('room.codePlaceholder')}
            inputMode="text"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={malformed}
            aria-describedby="room-code-hint"
            className="uno-field uno-code-input"
          />
          <p id="room-code-hint" className={malformed ? 'text-sm text-text-error' : 'text-sm text-text-muted'}>
            {malformed ? t('room.codeInvalid') : t('room.codeHelp')}
          </p>
          <button
            type="submit"
            disabled={!user || !valid}
            className="uno-primary-action min-h-12 rounded-2xl px-5 text-base font-bold"
          >
            {t('room.join')}
          </button>
        </form>
      </div>
    </AppShell>
  )
}
