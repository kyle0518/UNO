import { UnoCard } from '@/components/card/UnoCard'
import type { PublicPlayer } from '@/generated/PublicPlayer'
import { useTranslation } from '@/i18n'

export interface OpponentAvatarProps {
  player: PublicPlayer
  name: string
  isCurrent: boolean
  isNext?: boolean
  isSkipped: boolean
  canCatch: boolean
  isTargetable: boolean
  compact?: boolean
  onCatch?: (seat: number) => void
  onSelectTarget?: (seat: number) => void
}

// A seat keeps its shape even if names repeat or the turn order reverses.
function SeatFace({ seat }: { seat: number }) {
  const variant = seat % 4
  return (
    <svg className="uno-seat-avatar" aria-hidden="true" viewBox="0 0 48 48">
      {variant === 0 && <circle cx="24" cy="24" r="21" fill="#65e7b4" />}
      {variant === 1 && <rect x="4" y="4" width="40" height="40" rx="11" fill="#ff927a" />}
      {variant === 2 && <path d="M20 5q4-4 8 0l16 30q4 7-4 7H8q-8 0-4-7Z" fill="#ffdb66" />}
      {variant === 3 && <path d="M19 4q5-4 10 0l15 15q4 5 0 10L29 44q-5 4-10 0L4 29q-4-5 0-10Z" fill="#7ac6ff" />}
      <g
        transform={variant === 2 ? 'translate(0 4)' : undefined}
        stroke="#172e36"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      >
        <path d="M17 20v3" />
        <path d={variant === 1 ? 'M29 22l3-2' : 'M31 20v3'} />
        <path d={variant === 3 ? 'M20 28h8' : 'M20 28q4 5 8 0'} />
      </g>
    </svg>
  )
}

export function OpponentAvatar({
  player,
  name,
  isCurrent,
  isNext = false,
  isSkipped,
  canCatch,
  isTargetable,
  compact = false,
  onCatch,
  onSelectTarget,
}: OpponentAvatarProps) {
  const { t } = useTranslation()
  const backPreview = player.hand_backs?.[0] ?? null

  return (
    <div
      className="uno-seat"
      role="group"
      aria-label={name}
      aria-current={isCurrent ? 'step' : undefined}
      data-seat={player.seat}
      data-current={isCurrent}
      data-next={isNext}
      data-eliminated={player.eliminated}
      data-compact={compact}
      data-targetable={isTargetable}
    >
      <div className="uno-seat-portrait">
        <SeatFace seat={player.seat} />
        <span
          className="uno-seat-hand-count"
        >
          <span className="sr-only">{t('game.cardsCount', { count: player.hand_size })}</span>
          <span aria-hidden="true">{player.hand_size}</span>
        </span>
        {backPreview && !player.eliminated && (
          <span className="uno-seat-back-preview" aria-hidden="true">
            <UnoCard face={null} back={backPreview} size="xs" />
          </span>
        )}
        {isCurrent && <span className="uno-seat-turn-dot" aria-hidden="true">▶</span>}
      </div>

      <div className="uno-seat-meta">
        <strong className="uno-seat-name" title={name}>{name}</strong>
        {player.team !== null && (
          <span className="uno-seat-team">
            {t('game.teamShort', { team: player.team + 1 })}
          </span>
        )}
        {player.uno_called && !player.eliminated && (
          <span className="uno-seat-uno">{t('game.unoBadge')}</span>
        )}
        {player.eliminated && (
          <span className="uno-seat-eliminated">{t('game.eliminated')}</span>
        )}
      </div>

      {isSkipped && (
        <span className="uno-seat-skipped" aria-label={t('game.skipPopup')}>⊘</span>
      )}

      {canCatch && onCatch && (
        <button
          type="button"
          className="uno-seat-action uno-seat-action--catch"
          onClick={() => onCatch(player.seat)}
        >
          {t('game.catchButton')}
        </button>
      )}

      {isTargetable && onSelectTarget && (
        <button
          type="button"
          className="uno-seat-action uno-seat-action--target"
          aria-label={name}
          onClick={() => onSelectTarget(player.seat)}
        >
          ⇄
        </button>
      )}
    </div>
  )
}
