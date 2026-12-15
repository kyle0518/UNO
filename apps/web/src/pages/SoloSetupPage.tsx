import { useEffect, useState } from 'react'
import { useAuth } from '@/auth/useAuth'
import { AppShell } from '@/components/layout/AppShell'
import { SoloHouseRules } from '@/components/solo/SoloHouseRules'
import { ModePicker, PlayerCount } from '@/components/solo/ModePicker'
import { playableModes, type PlayableMode } from '@/components/solo/modes'
import type { BotKind } from '@/game/GameClient'
import { unlockAudio } from '@/game/sound'
import { useStartSolo } from '@/game/useStartSolo'
import type { RuleConfig } from '@/generated/RuleConfig'
import { useTranslation } from '@/i18n'
import { ensureWasmInit } from '@/wasm/init'
import { preset, validate_config } from '@/wasm/pkg/uno_wasm'

export function SoloSetupPage() {
  const { t } = useTranslation()
  const start = useStartSolo()
  const user = useAuth((s) => s.user)

  const [mode, setMode] = useState<PlayableMode>(playableModes[0])
  const modeId = mode.id
  const [numPlayers, setNumPlayers] = useState<number>(4)
  const [botKinds, setBotKinds] = useState<BotKind[]>(() =>
    Array.from({ length: 10 }, () => 'heuristic' as BotKind),
  )
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [config, setConfig] = useState<RuleConfig | null>(null)
  const [revision, setRevision] = useState(0)
  const [loadFailed, setLoadFailed] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const ready = !loadFailed && config?.mode_id === modeId && config.num_players === numPlayers

  useEffect(() => {
    let active = true
    void ensureWasmInit()
      .then(() => {
        if (!active) return
        setLoadFailed(false)
        const fresh = preset(modeId, numPlayers) as RuleConfig
        setConfig((prev) => {
          if (!prev || prev.mode_id !== modeId) {
            return fresh
          }
          if (prev.num_players === numPlayers) {
            return prev
          }
          try {
            return validate_config({
              ...prev,
              num_players: numPlayers,
              teams: fresh.teams,
            }) as RuleConfig
          } catch {
            return fresh
          }
        })
        setErrorMsg(null)
      })
      .catch(() => {
        if (active) setLoadFailed(true)
      })
    return () => {
      active = false
    }
  }, [modeId, numPlayers, revision])

  const updateRule = (patch: Partial<RuleConfig>) => {
    if (!ready) return
    try {
      const next = validate_config({ ...config, ...patch }) as RuleConfig
      setConfig(next)
      setErrorMsg(null)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err))
    }
  }

  return (
    <AppShell title={t('solo.title')} showBack>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <ModePicker local mode={mode} onChange={(nextMode) => {
          setMode(nextMode)
          setNumPlayers(4)
        }} />
        <section className="uno-page-panel p-4 sm:p-5">
          <PlayerCount id="solo-players" count={numPlayers} mode={mode} setCount={setNumPlayers} />
          <ul className="mt-3 flex flex-col gap-2">
            {Array.from({ length: numPlayers }, (_, seat) => (
              <li
                key={seat}
                className="uno-seat-row"
              >
                <span className="font-semibold text-text-primary">
                  {seat === 0
                    ? t('solo.seatYou', { seat: 1 })
                    : t('solo.seatBot', { seat: seat + 1, num: seat })}
                </span>
                {seat === 0 ? (
                  <span className="rounded-full bg-accent/25 px-2.5 py-0.5 text-xs font-bold text-accent">
                    {user?.name ?? t('game.playerYou')}
                  </span>
                ) : (
                  <select
                    aria-label={t('solo.seatBot', { seat: seat + 1, num: seat })}
                    disabled={modeId === 'daily'}
                    value={modeId === 'daily' ? 'hard' : (botKinds[seat] ?? 'heuristic')}
                    onChange={(e) => {
                      const val = e.target.value as BotKind
                      setBotKinds((prev) => {
                        const next = [...prev]
                        next[seat] = val
                        return next
                      })
                    }}
                    className="uno-select"
                  >
                    <option value="random">{t('solo.botRandom')}</option>
                    <option value="heuristic">{t('solo.botHeuristic')}</option>
                    <option value="hard">{t('solo.botHard')}</option>
                    <option value="hell">{t('solo.botHell')}</option>
                  </select>
                )}
              </li>
            ))}
          </ul>
        </section>

        {ready && (
          <SoloHouseRules
            config={config}
            open={drawerOpen}
            onToggleOpen={() => setDrawerOpen((o) => !o)}
            onUpdate={updateRule}
          />
        )}

        {errorMsg && (
          <p role="alert" className="text-center text-sm font-semibold text-text-error">
            {errorMsg}
          </p>
        )}

        <div className="uno-start-bar">
          {loadFailed ? (
            <>
              <p role="alert" className="mb-2 text-sm text-text-error">{t('solo.loadFailed')}</p>
              <button type="button" className="uno-primary-action" onClick={() => {
                setLoadFailed(false)
                setRevision((n) => n + 1)
              }}>{t('solo.retry')}</button>
            </>
          ) : (
            <button
              type="button"
              data-testid="start-solo-game"
              disabled={!ready}
              onClick={() => {
                if (!ready) return
                unlockAudio()
                start(config, botKinds)
              }}
              className="uno-primary-action"
            >
              {ready ? t('solo.startGame') : t('solo.starting')}
            </button>
          )}
        </div>
      </div>
    </AppShell>
  )
}
