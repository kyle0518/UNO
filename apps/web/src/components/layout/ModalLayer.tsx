import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'

const controls = 'button:enabled, a[href], input:enabled, select:enabled, textarea:enabled'

/** Keep Tab inside required game decisions and return to the opener when possible. */
export function ModalLayer({
  onEscape,
  ...props
}: ComponentPropsWithoutRef<'div'> & { onEscape?: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const previous = document.activeElement
    const modal = root.current
    if (!modal) return
    modal.focus({ preventScroll: true })
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus({ preventScroll: true })
      }
    }
  }, [])

  return (
    <div
      {...props}
      ref={root}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && onEscape) {
          event.preventDefault()
          event.stopPropagation()
          onEscape()
          return
        }
        if (event.key !== 'Tab') return
        const modal = event.currentTarget
        const items = [...modal.querySelectorAll<HTMLElement>(controls)]
          .filter((item) => item.tabIndex >= 0 && item.getClientRects().length)
        const first = items[0]
        const last = items.at(-1)
        if (!first || !last) {
          event.preventDefault()
          return
        }
        if (event.shiftKey && (event.target === first || event.target === modal)) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && (event.target === last || event.target === modal)) {
          event.preventDefault()
          first.focus()
        }
      }}
    />
  )
}
