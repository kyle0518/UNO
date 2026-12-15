import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/auth/useAuth'
import { AppShell } from '@/components/layout/AppShell'
import { DeckArt } from '@/components/layout/DeckArt'
import { GameIcon } from '@/components/layout/GameIcon'
import { loadLocalReplays } from '@/game/soloSession'
import { unlockAudio } from '@/game/sound'
import { useStartSolo } from '@/game/useStartSolo'
import type { RuleConfig } from '@/generated/RuleConfig'
import { useTranslation } from '@/i18n'
import { ensureWasmInit } from '@/wasm/init'
import { preset } from '@/wasm/pkg/uno_wasm'

export function HomePage() {
  const { t } = useTranslation()
  const online = useAuth((s) => s.serverStatus === 'online')
  const start = useStartSolo()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [hasReplay] = useState(() => Boolean(loadLocalReplays()?.[0]?.id))
  const pending = useRef(false)

  // Don't redirect away from settings or rules if the engine was still loading.
  useEffect(() => () => { pending.current = false }, [])

  async function quickStart() {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setFailed(false)
    try {
      unlockAudio()
      await ensureWasmInit()
      if (pending.current) start(preset('classic', 4) as RuleConfig)
    } catch {
      if (pending.current) {
        setFailed(true)
        setBusy(false)
        pending.current = false
      }
    }
  }

  return (
    <AppShell
      title={t('app.title')}
      showBack={false}
      rightSlot={
        <nav className="uno-home-tools">
          <Link to="/rules"><GameIcon name="rules" size={19} />{t('home.rules')}</Link>
          <Link to="/settings"><GameIcon name="settings" size={19} />{t('home.settings')}</Link>
        </nav>
      }
    >
      <section className="uno-home-hero">
        <DeckArt />
        <div className="uno-home-copy">
          <h2>{t('home.hero')}</h2>
          <p>{t('home.hint')}</p>
          <div className="uno-play-menu">
            <button
              type="button"
              className="uno-primary-action"
              data-testid="quick-start"
              onClick={() => void quickStart()}
              disabled={busy}
              aria-busy={busy}
            >
              <GameIcon name="play" />
              <span>
                <strong>{busy ? t('solo.starting') : t('home.deal')}</strong>
                <small>{t('home.classic')}</small>
              </span>
              <GameIcon name="arrow" />
            </button>
            {failed && <p role="alert" className="text-sm text-text-error">{t('solo.loadFailed')}</p>}
            <Link className="uno-quiet-action" to="/solo">
              <GameIcon name="classic" />
              <span>
                <strong>{t('home.quickSolo')}</strong>
                <small>{t('home.custom')}</small>
              </span>
              <GameIcon name="next" size={18} />
            </Link>
            {online && import.meta.env.BASE_URL === '/' && (
              <Link className="uno-quiet-action" to="/lan">
                <GameIcon name="people" />
                <span>
                  <strong>{t('lan.title')}</strong>
                  <small>{t('home.friends')}</small>
                </span>
                <GameIcon name="next" size={18} />
              </Link>
            )}
            {hasReplay && (
              <Link className="uno-replay-link" to="/replay/local">
                <GameIcon name="replay" size={18} />
                {t('home.replay')}
              </Link>
            )}
          </div>
        </div>
      </section>
    </AppShell>
  )
}
