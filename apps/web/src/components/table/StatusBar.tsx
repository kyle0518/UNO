import type { ReactNode } from 'react'
import { GameIcon } from '@/components/layout/GameIcon'
import type { Phase } from '@/generated/Phase'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useTranslation } from '@/i18n'
import { useSettings } from '@/settings/useSettings'

export interface StatusBarProps {
  isMyTurn: boolean
  activePlayerName: string
  playerName?: string
  handCount?: number
  phase: Phase
  lastError: string | null
  selected: boolean
  legalCount: number
  canDraw: boolean
  meEliminated: boolean
  myTeam: number | null
  dealingRound: number | null
  onCycle: (delta: -1 | 1) => void
  children: ReactNode
}

export function StatusBar({
  isMyTurn,
  activePlayerName,
  playerName,
  handCount,
  phase,
  lastError,
  selected,
  legalCount,
  canDraw,
  meEliminated,
  myTeam,
  dealingRound,
  onCycle,
  children,
}: StatusBarProps) {
  const { t } = useTranslation()
  const handSort = useSettings((s) => s.handSort)
  const setHandSort = useSettings((s) => s.setHandSort)
  const coarse = useMediaQuery('(pointer: coarse)')
  const sort = t('game.sortToggle', {
    mode: handSort === 'color' ? t('settings.sortColor') : t('settings.sortNumber'),
  })
  const canCycle = phase === 'play' && legalCount > 0 && !meEliminated && dealingRound === null
  const myTurn = isMyTurn && !meEliminated
  let status = myTurn ? t('game.myTurn') : t('game.playerTurn', { name: activePlayerName })
  let detail = ''

  if (lastError) {
    status = lastError
  } else if (dealingRound !== null) {
    status = t('game.dealingRound', { round: dealingRound })
  } else if (phase === 'round_over') {
    status = t('game.phaseRoundOver')
  } else if (phase === 'game_over') {
    status = t('game.phaseGameOver')
  } else if (meEliminated) {
    detail = t('game.eliminated')
  } else if (canCycle) {
    detail = selected
      ? t(coarse ? 'game.swipeShort' : 'game.selectWithKeys')
      : t(myTurn ? 'game.legalCount' : 'game.jumpCount', { count: legalCount })
  } else if (myTurn) {
    switch (phase) {
      case 'choose_color':
        status = t('game.phaseChooseColor')
        break
      case 'choose_target':
        status = t('game.phaseChooseTarget')
        break
      case 'challenge':
        status = t('game.phaseChallenge')
        break
      case 'drawn_card_decision':
        status = t('game.phaseDrawnDecision')
        break
      case 'play':
        if (canDraw) detail = t('game.noCards')
        break
    }
  }

  return (
    <div className="uno-player-status">
      {handCount === undefined ? (
        <strong>{playerName}</strong>
      ) : (
        <button
          className="uno-sort-control"
          type="button"
          title={sort}
          onClick={() => setHandSort(handSort === 'color' ? 'number' : 'color')}
        >
          <span className="sr-only">{sort}</span>
          <GameIcon name="sort" size={17} />
          <span>
            <strong>
              <span className="uno-player-name">{playerName || t('game.playerYou')} · </span>
              {t('game.cardsCount', { count: handCount })}
            </strong>
            {myTeam !== null
              ? t('game.myTeamBadge', { team: myTeam + 1 })
              : t(handSort === 'color' ? 'game.sortedByColor' : 'game.sortedByNumber')}
          </span>
        </button>
      )}
      <div className="uno-turn-tools">
        {canCycle && (
          <button
            type="button"
            aria-keyshortcuts="ArrowLeft"
            aria-label={t('game.previousPlayable')}
            title={t('game.previousPlayable')}
            onClick={() => onCycle(-1)}
          ><GameIcon name="prev" /></button>
        )}
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-active={(myTurn || canCycle) && !lastError}
          data-error={Boolean(lastError)}
          className="uno-status-pill"
        >
          <strong title={status}>{status}</strong>
          {detail && <span>{detail}</span>}
        </p>
        {canCycle && (
          <button
            type="button"
            aria-keyshortcuts="ArrowRight"
            aria-label={t('game.nextPlayable')}
            title={t('game.nextPlayable')}
            onClick={() => onCycle(1)}
          ><GameIcon name="next" /></button>
        )}
      </div>
      {children}
    </div>
  )
}
