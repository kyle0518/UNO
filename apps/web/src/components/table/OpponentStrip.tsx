import { useEffect, useRef } from 'react'
import type { PublicPlayer } from '@/generated/PublicPlayer'
import { useTranslation } from '@/i18n'
import { OpponentAvatar } from './OpponentAvatar'

export interface OpponentItem {
  player: PublicPlayer
  name: string
}

export interface OpponentStripProps {
  opponents: OpponentItem[]
  currentSeat: number
  nextSeat?: number | null
  skippedSeat: number | null
  catchableSeats: Set<number>
  targetableSeats: Set<number>
  compact?: boolean
  onCatch: (seat: number) => void
  onSelectTarget: (seat: number) => void
}

export function OpponentStrip({
  opponents,
  currentSeat,
  nextSeat = null,
  skippedSeat,
  catchableSeats,
  targetableSeats,
  compact = false,
  onCatch,
  onSelectTarget,
}: OpponentStripProps) {
  const { t } = useTranslation()
  const rail = useRef<HTMLElement>(null)

  useEffect(() => {
    // 'center' overflows before the first seat on a long row. Align safely and
    // reveal only the current seat inside this rail, not the whole document.
    const root = rail.current
    const seat = root?.querySelector<HTMLElement>('[data-current="true"]')
    if (!root || !seat) return
    const item = seat.getBoundingClientRect()
    const box = root.getBoundingClientRect()
    if (item.left < box.left) root.scrollLeft += item.left - box.left
    if (item.right > box.right) root.scrollLeft += item.right - box.right
    if (item.top < box.top) root.scrollTop += item.top - box.top
    if (item.bottom > box.bottom) root.scrollTop += item.bottom - box.bottom
  }, [currentSeat, opponents.length])
  return (
    <section
      ref={rail}
      tabIndex={0}
      aria-label={t('game.opponents')}
      className={[
        'mx-auto flex w-full shrink-0 items-center gap-2 overflow-x-auto px-3',
        compact ? 'py-2' : 'py-3',
      ].join(' ')}
    >
      {opponents.map(({ player, name }) => (
        <OpponentAvatar
          key={player.seat}
          player={player}
          name={name}
          compact={compact}
          isCurrent={currentSeat === player.seat}
          isNext={nextSeat === player.seat}
          isSkipped={skippedSeat === player.seat}
          canCatch={catchableSeats.has(player.seat)}
          isTargetable={targetableSeats.has(player.seat)}
          onCatch={onCatch}
          onSelectTarget={onSelectTarget}
        />
      ))}
    </section>
  )
}
