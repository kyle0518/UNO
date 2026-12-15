import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { UnoCard } from '@/components/card/UnoCard'
import { activeCardFace, backCardFace, sortHand } from '@/game/handSort'
import type { Action } from '@/generated/Action'
import type { Card } from '@/generated/Card'
import type { Side } from '@/generated/Side'
import { useSettings } from '@/settings/useSettings'
import { useTranslation } from '@/i18n'

export interface HandControls {
  cycle: (delta: -1 | 1) => void
}

export interface HandProps {
  ref?: Ref<HandControls>
  cards: Card[]
  side: Side
  cardActions: ReadonlyMap<number, Action>
  canDraw: boolean
  canCallUno: boolean
  selectedCardId: number | null
  compact?: boolean
  cardSize?: 'sm' | 'md' | 'lg'
  onSelectCard: (cardId: number | null) => void
  onPlayAction: (action: Action) => void
  onDraw: () => void
  onCallUno: () => void
}

export function Hand({
  cards,
  side,
  ref,
  cardActions,
  canDraw,
  canCallUno,
  selectedCardId,
  compact = true,
  cardSize,
  onSelectCard,
  onPlayAction,
  onDraw,
  onCallUno,
}: HandProps) {
  const { t } = useTranslation()
  const handSort = useSettings((s) => s.handSort)
  const animSpeed = useSettings((s) => s.animSpeed)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const [containerWidth, setContainerWidth] = useState(360)
  const reducedMotion = useReducedMotion()

  const pointerStartRef = useRef<{
    cardId: number
    pointerId: number
    x: number
    y: number
    capturing: boolean
  } | null>(null)
  const lastPointerTypeRef = useRef<string>('mouse')
  const swipedCardRef = useRef<number | null>(null)
  const [dragState, setDragState] = useState<{
    cardId: number
    offsetY: number
  } | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const updateWidth = () => {
      if (el.clientWidth > 0) setContainerWidth(el.clientWidth)
    }
    updateWidth()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width
      if (w && w > 0) setContainerWidth(w)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const sortedCards = useMemo(
    () => sortHand(cards, side, handSort),
    [cards, side, handSort],
  )

  const playable = useMemo(
    () => sortedCards.flatMap((card, index) => cardActions.has(card.id) ? [index] : []),
    [sortedCards, cardActions],
  )

  const reveal = useCallback((index: number) => {
    const rail = containerRef.current
    const item = cardRefs.current[index]
    if (!rail || !item || rail.scrollWidth <= rail.clientWidth) return
    const outer = rail.getBoundingClientRect()
    const card = item.getBoundingClientRect()
    // Only scroll the hand: never move the viewport or a parent dialog.
    if (card.left < outer.left + 6) rail.scrollLeft += card.left - outer.left - 6
    else if (card.right > outer.right - 6) rail.scrollLeft += card.right - outer.right + 6
  }, [])

  const selectedIndex = sortedCards.findIndex((card) => card.id === selectedCardId)
  const firstToShow = playable.includes(selectedIndex) ? selectedIndex : playable[0]
  useEffect(() => {
    if (firstToShow !== undefined) reveal(firstToShow)
  }, [firstToShow, reveal, containerWidth, sortedCards.length])

  const focusPlayable = useCallback((delta: -1 | 1, edge = false) => {
    if (!playable.length) return
    const focused = cardRefs.current.findIndex((node) => node?.contains(document.activeElement))
    const active = playable.indexOf(focused >= 0 ? focused : selectedIndex)
    const position = edge || active < 0
      ? (delta > 0 ? 0 : playable.length - 1)
      : (active + delta + playable.length) % playable.length
    const index = playable[position]!
    const id = sortedCards[index]!.id
    onSelectCard(id)
    reveal(index)
    cardRefs.current[index]?.querySelector('button')?.focus({ preventScroll: true })
  }, [onSelectCard, playable, reveal, selectedIndex, sortedCards])

  useImperativeHandle(ref, () => ({ cycle: focusPlayable }), [focusPlayable])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target instanceof HTMLElement ? e.target : null
      if (target?.isContentEditable || target?.closest('input, textarea, select')) return
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return

      // Let native buttons, links and form controls keep their own keyboard actions.
      const inHand = target !== null && containerRef.current?.contains(target)
      const free = !target || target === document.body || target === document.documentElement
      if ((inHand || free) && playable.length &&
          ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
        e.preventDefault()
        focusPlayable(e.key === 'ArrowLeft' || e.key === 'End' ? -1 : 1,
          e.key === 'Home' || e.key === 'End')
      } else if (e.key === 'Escape' && selectedCardId !== null) {
        e.preventDefault()
        onSelectCard(null)
      } else if (inHand && (e.key === 'Enter' || e.key === ' ')) {
        // A hybrid device may have selected this card using touch first.
        lastPointerTypeRef.current = 'keyboard'
        swipedCardRef.current = null
        if (e.repeat) e.preventDefault()
      } else if (e.key === 'Enter' && free && !e.repeat && selectedCardId !== null) {
        const action = cardActions.get(selectedCardId)
        if (!action) return
        e.preventDefault()
        onPlayAction(action)
      } else if (e.key.toLowerCase() === 'd' && canDraw && !e.repeat) {
        e.preventDefault()
        onDraw()
      } else if (e.key.toLowerCase() === 'u' && canCallUno && !e.repeat) {
        e.preventDefault()
        onCallUno()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [
    playable, selectedCardId, cardActions, focusPlayable, canDraw, canCallUno,
    onSelectCard, onPlayAction, onDraw, onCallUno,
  ])

  const resolvedSize = cardSize ?? (compact ? 'md' : 'lg')
  const cardWidth = resolvedSize === 'sm' ? 56 : resolvedSize === 'md' ? 80 : 110
  const n = sortedCards.length
  const availWidth = Math.max(containerWidth - 16, cardWidth)
  const rawStep = n <= 1 ? cardWidth : (availWidth - cardWidth) / (n - 1)
  // A horizontally overlapping phone hand still needs a touchable exposed
  // edge on every card (at least 44 CSS pixels); enable scrolling if needed.
  const minStep = Math.min(cardWidth, 44)
  const maxStep = cardWidth * 0.86
  const scrollable = n > 1 && rawStep < minStep
  const step =
    n <= 1 ? cardWidth : scrollable ? minStep : Math.min(maxStep, rawStep)
  const overlapMargin = step - cardWidth
  const useAnim = animSpeed !== 'off' && !reducedMotion
  // Fan only when the complete hand fits. Horizontal scrolling stays flat and usable.
  // Touch hands stay level; desktop fans are deliberately subtle.
  // A playable card must not jump vertically relative to its neighbors.
  const fanAmount = compact || scrollable ? 0 : 3
  const fanDenom = Math.max(1, (n - 1) / 2)

  return (
    <div
      ref={containerRef}
      data-testid="player-hand"
      data-scrollable={scrollable}
      role="group"
      aria-label={t('game.yourHand')}
      onClick={(e) => {
        if (e.target === e.currentTarget && selectedCardId !== null) {
          onSelectCard(null)
        }
      }}
      className={[
        'uno-hand-rail relative flex w-full shrink-0 overflow-x-auto px-2 select-none',
        resolvedSize === 'sm'
          ? 'pb-2 pt-4'
          : resolvedSize === 'md'
            ? 'pb-3 pt-5'
            : 'pb-4 pt-7',
      ].join(' ')}
      style={{
        // The player dock owns the phone safe-area inset. Applying it here as
        // well would double the bottom gap and shrink the playable table.
        paddingBottom: resolvedSize === 'sm' ? '0.5rem' : '0.75rem',
      }}
    >
      <div
        className={[
          'flex items-end',
          scrollable ? 'justify-start' : 'mx-auto justify-center',
        ].join(' ')}
      >
        {sortedCards.map((card, idx) => {
          const action = cardActions.get(card.id)
          const isPlayable = Boolean(action)
          const isSelected = selectedCardId === card.id && isPlayable
          const state = !isPlayable
            ? 'disabled'
            : isSelected
              ? 'selected'
              : 'playable'

          const isDragging = dragState?.cardId === card.id
          const dragOffsetY = isDragging ? dragState.offsetY : 0
          const fanOffset = n <= 1 ? 0 : (idx - (n - 1) / 2) / fanDenom
          const fanRotation = fanOffset * fanAmount

          const releaseCapture = (el: HTMLDivElement, pointerId: number) => {
            try {
              if (el.hasPointerCapture?.(pointerId)) {
                el.releasePointerCapture(pointerId)
              }
            } catch {
              // ignore in environments without pointer capture
            }
          }

          const handleTrigger = () => {
            if (!action) return
            if (swipedCardRef.current === card.id) {
              swipedCardRef.current = null
              return
            }
            const pointerType = lastPointerTypeRef.current
            pointerStartRef.current = null
            if (pointerType === 'touch' || pointerType === 'pen') {
              if (isSelected) {
                onPlayAction(action)
              } else {
                onSelectCard(card.id)
              }
            } else {
              onPlayAction(action)
            }
          }

          return (
            <motion.div
              key={card.id}
              ref={(el) => {
                cardRefs.current[idx] = el
              }}
              layoutId={useAnim ? `card-${card.id}` : undefined}
              animate={{
                y: dragOffsetY,
                rotate: fanRotation,
              }}
              transition={isDragging || !useAnim ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 30 }}
              data-card-id={card.id}
              data-playable={isPlayable ? 'true' : 'false'}
              data-selected={isSelected ? 'true' : 'false'}
              style={{
                marginLeft: idx === 0 ? 0 : `${overlapMargin}px`,
                zIndex: isDragging ? 60 : isSelected ? 50 : idx + 1,
                touchAction: action ? 'pan-x' : undefined,
              }}
              onPointerDown={(e) => {
                lastPointerTypeRef.current = e.pointerType || 'mouse'
                swipedCardRef.current = null
                if (!action) {
                  pointerStartRef.current = null
                  return
                }
                pointerStartRef.current = {
                  cardId: card.id,
                  pointerId: e.pointerId,
                  x: e.clientX,
                  y: e.clientY,
                  capturing: false,
                }
              }}
              onPointerMove={(e) => {
                const start = pointerStartRef.current
                if (!start || start.pointerId !== e.pointerId || start.cardId !== card.id || !action) return
                const dy = start.y - e.clientY
                const dx = Math.abs(e.clientX - start.x)
                if (!start.capturing && dx > 10 && dx >= dy) {
                  // Lock horizontal scrolling before it can become a diagonal play.
                  swipedCardRef.current = card.id
                  pointerStartRef.current = null
                  return
                }
                if (!start.capturing && dy > 10 && dy > dx) {
                  start.capturing = true
                  try {
                    e.currentTarget.setPointerCapture?.(e.pointerId)
                  } catch {
                    // ignore in environments without pointer capture
                  }
                }
                if (start.capturing) {
                  if (dy > 14) {
                    swipedCardRef.current = card.id
                  }
                  setDragState({
                    cardId: card.id,
                    offsetY: -Math.min(Math.max(0, dy), 72),
                  })
                }
                if (start.capturing && dy > 40 && dy > dx) {
                  swipedCardRef.current = card.id
                  pointerStartRef.current = null
                  setDragState(null)
                  releaseCapture(e.currentTarget, e.pointerId)
                  onPlayAction(action)
                }
              }}
              onPointerUp={(e) => {
                const start = pointerStartRef.current
                if (start && start.pointerId === e.pointerId && start.cardId === card.id) {
                  if (start.capturing) {
                    releaseCapture(e.currentTarget, e.pointerId)
                  }
                  pointerStartRef.current = null
                }
                setDragState((prev) => (prev?.cardId === card.id ? null : prev))
              }}
              onPointerCancel={(e) => {
                const start = pointerStartRef.current
                if (start && start.pointerId === e.pointerId && start.cardId === card.id) {
                  if (start.capturing) {
                    releaseCapture(e.currentTarget, e.pointerId)
                  }
                  pointerStartRef.current = null
                }
                if (swipedCardRef.current === card.id) {
                  swipedCardRef.current = null
                }
                setDragState((prev) => (prev?.cardId === card.id ? null : prev))
              }}
              className="uno-hand-card relative shrink-0"
            >
              <UnoCard
                face={activeCardFace(card, side)}
                back={backCardFace(card, side)}
                size={resolvedSize}
                state={state}
                selected={isSelected}
                onClick={handleTrigger}
              />
              {isPlayable && (
                <span
                  data-testid="playable-indicator"
                  className="uno-hand-playable-flag"
                  aria-hidden="true"
                >
                  {t(action?.type === 'jump_in' ? 'game.jumpFlag' : 'game.playableHint')}
                </span>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
