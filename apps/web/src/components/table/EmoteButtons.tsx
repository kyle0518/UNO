import { useTranslation } from '@/i18n'

const emotes = ['thumbs_up', 'laugh', 'angry', 'cry', 'fire', 'uno'] as const

export function EmoteButtons({
  disabled,
  onEmote,
}: {
  disabled?: boolean
  onEmote: (emote: string) => void
}) {
  const { t } = useTranslation()
  return (
    <div role="group" aria-label={t('room.emotes')} className="flex flex-wrap gap-1.5">
      {emotes.map((emote) => (
        <button
          key={emote}
          type="button"
          disabled={disabled}
          onClick={() => onEmote(emote)}
          className="min-h-11 min-w-11 flex-1 rounded-xl bg-surface-strong px-1 text-xs font-semibold disabled:opacity-50"
        >
          {t(`room.${emote}`)}
        </button>
      ))}
    </div>
  )
}
