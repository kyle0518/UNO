import { useNavigate } from 'react-router'
import { useAuth } from '@/auth/useAuth'
import type { RuleConfig } from '@/generated/RuleConfig'
import { useTranslation } from '@/i18n'
import type { BotKind, SeatKind } from './GameClient'
import { clearPendingRemoteRoom } from './remoteSession'
import { generateSeed, getDailySeed, savePendingSoloMatch } from './soloSession'

/** The home shortcut and the mode picker must deal the same default match. */
export function useStartSolo() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const name = useAuth((state) => state.user?.name)
  return (config: RuleConfig, bots: BotKind[] = []) => {
    const daily = config.mode_id === 'daily'
    const seats: SeatKind[] = Array.from({ length: config.num_players }, (_, seat) =>
      seat === 0 ? 'human' : daily ? 'hard' : (bots[seat] ?? 'heuristic'),
    )
    const playerNames = seats.map((_, seat) =>
      seat === 0 ? (name ?? t('game.playerYou')) : t('game.playerAi', { seat }),
    )
    const seed = daily ? getDailySeed() : generateSeed()
    // An abandoned LAN tab can leave a room resume marker in this session.
    clearPendingRemoteRoom()
    savePendingSoloMatch({ config, seed, seats, playerNames })
    void navigate('/game')
  }
}
