import { GameIcon } from '@/components/layout/GameIcon'
import { useTranslation } from '@/i18n'
import { playableModes, type PlayableMode } from './modes'

interface ModePickerProps {
  mode: PlayableMode
  onChange: (mode: PlayableMode) => void
  local?: boolean
}

export function ModePicker({ mode, onChange, local }: ModePickerProps) {
  const { t } = useTranslation()
  return (
    <section aria-labelledby="mode-picker-title">
      <h2 id="mode-picker-title" className="mb-3 text-sm font-bold text-text-muted">
        {t('solo.chooseMode')}
      </h2>
      <div className="uno-mode-grid">
        {playableModes.map((item) => {
          if (!local && item.id === 'daily') return null
          const active = mode.id === item.id
          return (
            <button
              type="button"
              key={item.id}
              data-mode={item.id}
              data-selected={active}
              aria-pressed={active}
              onClick={() => { if (!active) onChange(item) }}
              className="uno-mode-tile"
            >
              <GameIcon name={item.id === 'teams' ? 'people' : item.id} size={20} />
              <span>{t(`mode.${item.id}`)}</span>
              {active && <GameIcon name="check" size={17} />}
            </button>
          )
        })}
      </div>
      <p className="uno-mode-description" role="status">
        <strong>{t(`mode.${mode.id}`)}</strong>
        {t(mode.desc)}
      </p>
    </section>
  )
}

interface PlayersProps {
  id: string
  mode: PlayableMode
  count: number
  setCount: (count: number) => void
}

export function PlayerCount({ id, mode, count, setCount }: PlayersProps) {
  const { t } = useTranslation()
  return (
    <div className="uno-player-count">
      <label htmlFor={id}>{t('solo.players', { count })}</label>
      {mode.min !== mode.max && (
        <input
          id={id}
          type="range"
          min={mode.min}
          max={mode.max}
          step={mode.step}
          value={count}
          aria-valuetext={t('solo.players', { count })}
          onChange={(e) => setCount(Number(e.target.value))}
        />
      )}
    </div>
  )
}
