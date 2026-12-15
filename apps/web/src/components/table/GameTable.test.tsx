import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import type { PlayerView } from '@/generated/PlayerView'
import { GameTable } from './GameTable'

function sampleView(): PlayerView {
  return {
    me: 0,
    config: {
      mode_id: 'classic',
      mode: 'classic',
      num_players: 4,
      hand_size: 7,
      deck_count: 1,
      stack_draw: 'none',
      seven_zero: false,
      jump_in: false,
      draw_to_match: false,
      force_play: false,
      wild4_rule: 'challenge',
      uno_rule: 'manual',
      uno_penalty: 2,
      scoring: { type: 'points', target: 500 },
      teams: null,
      elimination: false,
      turn_seconds: 30,
      game_seconds: 0,
    },
    phase: 'play',
    decision_player: 0,
    current: 0,
    direction: 1,
    side: 'light',
    top_card: { id: 1, light: { color: 'red', face: { k: 'number', v: 5 } }, dark: null },
    active_color: 'red',
    pending_draw: 2,
    draw_pile_size: 62,
    draw_pile_top_back: null,
    discard: [{ id: 1, light: { color: 'red', face: { k: 'number', v: 5 } }, dark: null }],
    my_hand: [
      { id: 10, light: { color: 'red', face: { k: 'number', v: 8 } }, dark: null },
      { id: 11, light: { color: 'blue', face: { k: 'number', v: 2 } }, dark: null },
    ],
    drawn_card: null,
    players: [
      { seat: 0, hand_size: 2, hand_backs: null, uno_called: false, eliminated: false, team: null, score: 0 },
      { seat: 1, hand_size: 5, hand_backs: null, uno_called: false, eliminated: false, team: null, score: 0 },
      { seat: 2, hand_size: 1, hand_backs: null, uno_called: false, eliminated: false, team: null, score: 0 },
      { seat: 3, hand_size: 6, hand_backs: null, uno_called: true, eliminated: false, team: null, score: 0 },
    ],
    uno_window: 2,
    round: 1,
    turn: 5,
    dealer: 0,
    legal: [
      { type: 'play', card: 10 },
      { type: 'draw' },
      { type: 'call_uno' },
      { type: 'catch_uno', target: 2 },
    ],
    rankings: null,
  }
}

describe('GameTable', () => {
  it('renders opponents, draw pile, pending draw, UNO & Catch buttons, and emits actions', () => {
    const onSendAction = vi.fn()
    render(
      <MemoryRouter>
        <GameTable
          view={sampleView()}
          playerNames={['You', 'AI 1', 'AI 2', 'AI 3']}
          selectedCardId={null}
          timer={null}
          lastError={null}
          activeFx={null}
          unoPopup={null}
          skippedSeat={null}
          colorRipple={null}
          flipping={false}
          confettiSeq={0}
          onSelectCard={vi.fn()}
          onSendAction={onSendAction}
          onNextRound={vi.fn()}
          onLeaveRequest={vi.fn()}
        />
      </MemoryRouter>,
    )

    expect(screen.getByTestId('pending-draw-badge')).toHaveTextContent('+2')
    expect(screen.getAllByText('AI 1').length).toBeGreaterThan(0)
    expect(screen.getAllByText('AI 2').length).toBeGreaterThan(0)
    expect(screen.getByRole('complementary', { name: /出牌方向|Turn order/i })).toBeInTheDocument()

    // Legal cards have an exposed visual cue; illegal cards must not.
    const playableHint = screen.getByTestId('playable-indicator')
    expect(playableHint).toHaveTextContent(/可出|PLAY/)
    expect(playableHint.closest('[data-card-id]')).toHaveAttribute('data-card-id', '10')
    expect(screen.getByTestId('player-hand').querySelectorAll('[data-playable="false"] [data-testid="playable-indicator"]')).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: /紅色 8|Red 8/i }))
    expect(onSendAction).toHaveBeenCalledWith({ type: 'play', card: 10 })

    fireEvent.click(screen.getByTestId('draw-pile'))
    expect(onSendAction).toHaveBeenCalledWith({ type: 'draw' })

    fireEvent.click(screen.getByTestId('uno-button'))
    expect(onSendAction).toHaveBeenCalledWith({ type: 'call_uno' })

    fireEvent.click(screen.getByRole('button', { name: /抓!|Catch!/i }))
    expect(onSendAction).toHaveBeenCalledWith({ type: 'catch_uno', target: 2 })
  })

  it('renders a readable direction guide and updates route order after a reverse', () => {
    const view = sampleView()
    const { rerender } = render(
      <MemoryRouter>
        <GameTable
          view={view}
          playerNames={['You', 'AI 1', 'AI 2', 'AI 3']}
          selectedCardId={null}
          timer={null}
          lastError={null}
          activeFx={null}
          unoPopup={null}
          skippedSeat={null}
          colorRipple={null}
          flipping={false}
          confettiSeq={0}
          onSelectCard={vi.fn()}
          onSendAction={vi.fn()}
          onNextRound={vi.fn()}
          onLeaveRequest={vi.fn()}
        />
      </MemoryRouter>,
    )

    let guide = screen.getByRole('complementary', { name: /出牌方向|Turn order/i })
    expect(guide).toHaveAttribute('data-direction', 'clockwise')
    expect(guide.textContent).toMatch(/順時針|Clockwise/)
    expect(guide.textContent).toMatch(/AI 1/)
    expect(guide).toHaveAttribute('data-next-seat', '1')

    view.direction = -1
    rerender(
      <MemoryRouter>
        <GameTable
          view={view}
          playerNames={['You', 'AI 1', 'AI 2', 'AI 3']}
          selectedCardId={null}
          timer={null}
          lastError={null}
          activeFx={null}
          unoPopup={null}
          skippedSeat={null}
          colorRipple={null}
          flipping={false}
          confettiSeq={0}
          onSelectCard={vi.fn()}
          onSendAction={vi.fn()}
          onNextRound={vi.fn()}
          onLeaveRequest={vi.fn()}
        />
      </MemoryRouter>,
    )
    guide = screen.getByRole('complementary', { name: /出牌方向|Turn order/i })
    expect(guide).toHaveAttribute('data-direction', 'counter-clockwise')
    expect(guide.textContent).toMatch(/逆時針|Counter-clockwise/)
    expect(guide.textContent).toMatch(/AI 3/)
    expect(guide).toHaveAttribute('data-next-seat', '3')
  })

  it('deselects card when clicking empty table background and shows team / eliminated notices', () => {
    const view = sampleView()
    view.decision_player = 1
    view.players[0] = { ...view.players[0]!, team: 0, eliminated: true }
    view.players[1] = { ...view.players[1]!, team: 1 }
    const onSelectCard = vi.fn()

    const { container } = render(
      <MemoryRouter>
        <GameTable
          view={view}
          playerNames={['You', 'AI 1', 'AI 2', 'AI 3']}
          selectedCardId={10}
          timer={null}
          lastError={null}
          activeFx={null}
          unoPopup={null}
          skippedSeat={null}
          colorRipple={null}
          flipping={false}
          confettiSeq={0}
          onSelectCard={onSelectCard}
          onSendAction={vi.fn()}
          onNextRound={vi.fn()}
          onLeaveRequest={vi.fn()}
        />
      </MemoryRouter>,
    )

    expect(screen.getByText(/第 1 隊|Team 1/i)).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/淘汰|eliminated/i)
    const main = container.querySelector('main')
    expect(main).not.toBeNull()
    expect(screen.getByTestId('game-arena')).toBeInTheDocument()
    expect(screen.getByTestId('player-dock')).toBeInTheDocument()
    expect(container.querySelector('.uno-arena-felt')).not.toBeNull()
    expect(container.querySelector('.uno-table-felt')).not.toBeNull()
    expect(container.querySelectorAll('.uno-table-seat')).toHaveLength(3)
    expect(container.querySelector('.uno-route-panel')).toBeNull()
    fireEvent.click(main!)
    expect(onSelectCard).toHaveBeenCalledWith(null)
  })
  it('supports touch two-tap select-then-play and single-gesture swipe-up play', () => {
    const onSelectCard = vi.fn()
    const onSendAction = vi.fn()
    const view = sampleView()

    const { rerender } = render(
      <MemoryRouter>
        <GameTable
          view={view}
          playerNames={['You', 'AI 1', 'AI 2', 'AI 3']}
          selectedCardId={null}
          timer={null}
          lastError={null}
          activeFx={null}
          unoPopup={null}
          skippedSeat={null}
          colorRipple={null}
          flipping={false}
          confettiSeq={0}
          onSelectCard={onSelectCard}
          onSendAction={onSendAction}
          onNextRound={vi.fn()}
          onLeaveRequest={vi.fn()}
        />
      </MemoryRouter>,
    )

    const cardBtn = screen.getByRole('button', { name: /紅色 8|Red 8/i })
    const cardWrap = cardBtn.closest('[data-card-id="10"]')!

    // Touch tap 1: selects card
    fireEvent.pointerDown(cardWrap, { pointerId: 1, pointerType: 'touch', clientX: 100, clientY: 200 })
    fireEvent.pointerUp(cardWrap, { pointerId: 1, pointerType: 'touch', clientX: 100, clientY: 200 })
    fireEvent.click(cardBtn)
    expect(onSelectCard).toHaveBeenCalledWith(10)
    expect(onSendAction).not.toHaveBeenCalled()

    // Touch tap 2 (when selected): plays card
    rerender(
      <MemoryRouter>
        <GameTable
          view={view}
          playerNames={['You', 'AI 1', 'AI 2', 'AI 3']}
          selectedCardId={10}
          timer={null}
          lastError={null}
          activeFx={null}
          unoPopup={null}
          skippedSeat={null}
          colorRipple={null}
          flipping={false}
          confettiSeq={0}
          onSelectCard={onSelectCard}
          onSendAction={onSendAction}
          onNextRound={vi.fn()}
          onLeaveRequest={vi.fn()}
        />
      </MemoryRouter>,
    )
    fireEvent.pointerDown(cardWrap, { pointerId: 2, pointerType: 'touch', clientX: 100, clientY: 200 })
    fireEvent.pointerUp(cardWrap, { pointerId: 2, pointerType: 'touch', clientX: 100, clientY: 200 })
    fireEvent.click(cardBtn)
    expect(onSendAction).toHaveBeenCalledTimes(1)
    expect(onSendAction).toHaveBeenCalledWith({ type: 'play', card: 10 })

    // Touch swipe-up without prior selection: plays once and ignores trailing click
    onSendAction.mockClear()
    fireEvent.pointerDown(cardWrap, { pointerId: 3, pointerType: 'touch', clientX: 100, clientY: 200 })
    fireEvent.pointerMove(cardWrap, { pointerId: 3, pointerType: 'touch', clientX: 102, clientY: 185 })
    fireEvent.pointerMove(cardWrap, { pointerId: 3, pointerType: 'touch', clientX: 102, clientY: 150 })
    fireEvent.pointerUp(cardWrap, { pointerId: 3, pointerType: 'touch', clientX: 102, clientY: 150 })
    fireEvent.click(cardBtn)
    expect(onSendAction).toHaveBeenCalledTimes(1)
    expect(onSendAction).toHaveBeenCalledWith({ type: 'play', card: 10 })
  })

  it('disables Next Round button while nextRoundPending is true', () => {
    const view = sampleView()
    view.phase = 'round_over'
    view.decision_player = null
    view.legal = []
    const onNextRound = vi.fn()

    render(
      <MemoryRouter>
        <GameTable
          view={view}
          playerNames={['You', 'AI 1', 'AI 2', 'AI 3']}
          selectedCardId={null}
          timer={null}
          lastError={null}
          activeFx={null}
          unoPopup={null}
          skippedSeat={null}
          colorRipple={null}
          flipping={false}
          confettiSeq={0}
          nextRoundPending={true}
          onSelectCard={vi.fn()}
          onSendAction={vi.fn()}
          onNextRound={onNextRound}
          onLeaveRequest={vi.fn()}
        />
      </MemoryRouter>,
    )

    const nextBtn = screen.getByRole('button', { name: /進入下一輪|Next Round/i })
    expect(nextBtn).toBeDisabled()
    fireEvent.click(nextBtn)
    expect(onNextRound).not.toHaveBeenCalled()
  })

  it('allows calling UNO inside DrawnCardDialog, during play animation override, and opening settings in-place', () => {
    const onSendAction = vi.fn()
    const onOpenSettings = vi.fn()
    const view = sampleView()
    view.phase = 'drawn_card_decision'
    view.drawn_card = 10
    view.legal = [
      { type: 'play', card: 10 },
      { type: 'pass' },
    ]

    const { rerender } = render(
      <MemoryRouter>
        <GameTable
          view={view}
          playerNames={['You', 'AI 1', 'AI 2', 'AI 3']}
          selectedCardId={null}
          timer={null}
          gameTimer={{ deadline_ms: Date.now() + 90_000, total_ms: 180_000 }}
          lastError={null}
          activeFx={null}
          canCallUnoOverride={true}
          unoPopup={null}
          skippedSeat={null}
          colorRipple={null}
          flipping={false}
          confettiSeq={0}
          onSelectCard={vi.fn()}
          onSendAction={onSendAction}
          onNextRound={vi.fn()}
          onLeaveRequest={vi.fn()}
          onOpenSettings={onOpenSettings}
        />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /喊 UNO|Call UNO/i }))
    expect(onSendAction).toHaveBeenCalledWith({ type: 'call_uno' })

    fireEvent.click(screen.getByRole('button', { name: /設定|Settings/i }))
    expect(onOpenSettings).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/1:30/)).toBeInTheDocument()

    // Simulate round_over with activeFx === null (after FX finishes or animSpeed=off)
    const roundOverView = sampleView()
    roundOverView.phase = 'round_over'
    roundOverView.decision_player = null
    roundOverView.legal = []
    rerender(
      <MemoryRouter>
        <GameTable
          view={roundOverView}
          playerNames={['You', 'AI 1', 'AI 2', 'AI 3']}
          selectedCardId={null}
          timer={null}
          lastError={null}
          activeFx={null}
          lastRoundResult={{ round: 1, winner: 0, scores: [75, 0, 0, 0] }}
          unoPopup={null}
          skippedSeat={null}
          colorRipple={null}
          flipping={false}
          confettiSeq={0}
          onSelectCard={vi.fn()}
          onSendAction={onSendAction}
          onNextRound={vi.fn()}
          onLeaveRequest={vi.fn()}
        />
      </MemoryRouter>,
    )
    expect(screen.getByText(/\+75/)).toBeInTheDocument()
  })
})

describe('Action dock', () => {
  function setup(view: PlayerView) {
    const onSelectCard = vi.fn()
    const onSendAction = vi.fn()
    render(
      <MemoryRouter>
        <GameTable
          view={view}
          playerNames={['You', 'AI 1', 'AI 2', 'AI 3']}
          selectedCardId={null}
          timer={null}
          lastError={null}
          activeFx={null}
          unoPopup={null}
          skippedSeat={null}
          colorRipple={null}
          flipping={false}
          confettiSeq={0}
          onSelectCard={onSelectCard}
          onSendAction={onSendAction}
          onNextRound={vi.fn()}
          onLeaveRequest={vi.fn()}
        />
      </MemoryRouter>,
    )
    return { onSelectCard, onSendAction }
  }

  it('counts unique legal cards, skips blocked cards and wraps from either end', () => {
    const view = sampleView()
    view.my_hand.push({ id: 12, light: { color: 'blue', face: { k: 'number', v: 5 } }, dark: null })
    view.legal.push({ type: 'jump_in', card: 10 }, { type: 'play', card: 12 })
    const { onSelectCard, onSendAction } = setup(view)
    const red = screen.getByRole('button', { name: /紅色 8/ })
    const blue = screen.getByRole('button', { name: /藍色 5/ })
    expect(screen.getByRole('status')).toHaveTextContent('可出 2 張')
    fireEvent.click(screen.getByRole('button', { name: '下一張可出的牌' }))
    expect(red).toHaveFocus()
    fireEvent.keyDown(red, { key: 'ArrowLeft' })
    expect(blue).toHaveFocus()
    expect(onSelectCard).toHaveBeenLastCalledWith(12)
    fireEvent.keyDown(blue, { key: 'ArrowRight' })
    expect(red).toHaveFocus()
    fireEvent.keyDown(red, { key: 'End' })
    expect(blue).toHaveFocus()
    fireEvent.keyDown(blue, { key: 'Home' })
    expect(red).toHaveFocus()
    expect(onSendAction).not.toHaveBeenCalled()
    fireEvent.click(red)
    expect(onSendAction).toHaveBeenCalledWith({ type: 'play', card: 10 })
  })

  it('keeps browser shortcuts, other buttons and diagonal hand scrolling from playing cards', () => {
    const { onSendAction } = setup(sampleView())
    const draw = screen.getByTestId('draw-pile')
    const card = screen.getByRole('button', { name: /紅色 8/ })
    expect(fireEvent.keyDown(draw, { key: 'Enter' })).toBe(true)
    fireEvent.keyDown(document.body, { key: 'd', ctrlKey: true })
    fireEvent.keyDown(document.body, { key: 'u', metaKey: true })
    fireEvent.keyDown(document.body, { key: 'd', repeat: true })
    const pointer = { pointerId: 7, pointerType: 'touch' }
    fireEvent.pointerDown(card, { ...pointer, clientX: 130, clientY: 180 })
    fireEvent.pointerMove(card, { ...pointer, clientX: 45, clientY: 120 })
    fireEvent.pointerUp(card, pointer)
    fireEvent.click(card)
    expect(onSendAction).not.toHaveBeenCalled()
    fireEvent.keyDown(document.body, { key: 'D' })
    fireEvent.keyDown(document.body, { key: 'u' })
    expect(onSendAction.mock.calls).toEqual([[{ type: 'draw' }], [{ type: 'call_uno' }]])
  })

  it('shows draw-only instructions without card controls', () => {
    const view = sampleView()
    view.legal = [{ type: 'draw' }]
    setup(view)
    expect(screen.getByRole('status')).toHaveTextContent('請抽牌')
    expect(screen.queryByRole('button', { name: '下一張可出的牌' })).toBeNull()
    expect(screen.queryByTestId('playable-indicator')).toBeNull()
  })

  it('keeps jump-in available on another player’s turn', () => {
    const view = sampleView()
    view.decision_player = 2
    view.legal = [{ type: 'jump_in', card: 10 }]
    const { onSendAction } = setup(view)
    expect(screen.getByRole('status')).toHaveTextContent('AI 2')
    expect(screen.getByRole('status')).toHaveTextContent('可搶出 1 張')
    expect(screen.getByTestId('playable-indicator')).toHaveTextContent('搶出')
    fireEvent.click(screen.getByRole('button', { name: /紅色 8/ }))
    expect(onSendAction).toHaveBeenCalledWith({ type: 'jump_in', card: 10 })
  })

  it('shows all seats, without a personal hand or call button, to a spectator', () => {
    const view = sampleView()
    view.me = null
    view.my_hand = []
    view.legal = []
    setup(view)
    expect(document.querySelectorAll('[data-seat]')).toHaveLength(view.players.length)
    expect(screen.queryByTestId('player-hand')).toBeNull()
    expect(screen.queryByTestId('uno-button')).toBeNull()
    expect(screen.getByText('觀戰中')).toBeVisible()
  })
})
