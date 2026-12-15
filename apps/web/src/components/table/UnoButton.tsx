import { useTranslation } from '@/i18n'

export interface UnoButtonProps {
  enabled: boolean
  urgent: boolean
  layout?: 'portrait' | 'short' | 'desktop'
  onClick: () => void
}

const POSITION_CLASSES: Record<'portrait' | 'short' | 'desktop', string> = {
  portrait: 'h-12 w-16',
  short: 'h-11 w-14',
  desktop: 'h-12 w-24',
}

export function UnoButton({
  enabled,
  urgent,
  layout = 'desktop',
  onClick,
}: UnoButtonProps) {
  const { t } = useTranslation()

  return (
    <button
      type="button"
      data-testid="uno-button"
      aria-keyshortcuts="U"
      disabled={!enabled}
      onClick={onClick}
      className={[
        'uno-action-button relative z-30 flex shrink-0 items-center justify-center rounded-2xl border text-base font-black tracking-tight transition-transform duration-150 active:scale-95',
        POSITION_CLASSES[layout],
        enabled
          ? urgent
            ? 'uno-action-button--urgent border-accent bg-btn-red text-white'
            : 'border-white/15 bg-btn-red text-white hover:-translate-y-1'
          : 'cursor-not-allowed border-surface-border bg-surface text-text-muted',
      ].join(' ')}
      aria-label={t('game.unoButton')}
    >
      {t('game.unoButton')}
    </button>
  )
}
