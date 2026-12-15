const paths = {
  chat: 'M3 4h18v13H9l-6 4Zm5 5h8m-8 4h5',
  sort: 'M8 4v16m-4-4 4 4 4-4M16 20V4m-4 4 4-4 4 4',
  play: 'M6 3.5 20 12 6 20.5Z',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  settings: 'M3 6h4m4 0h10M3 18h10m4 0h4M9 3v6m6 6v6',
  rules: 'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14',
  people: 'M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M9 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7Zm7 1a3 3 0 0 1 0 6m2 4a4 4 0 0 1 3 4v2',
  code: 'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
  plus: 'M4 12h16M12 4v16',
  replay: 'M4 10a8 8 0 1 1 1 7M3 4v6h6m2-2v5l3 2',
  refresh: 'M4 9a8 8 0 0 1 14-2l2 3V4m0 6h-6M20 15a8 8 0 0 1-14 2l-2-3v6m0-6h6',
  check: 'm4 13 5 5L20 6',
  classic: 'M9 3h11v16H9zm-4 4H3v14h10',
  party: 'm5 9 10 10-13 3Zm7 0 3-5m1 9 5-2m-3-4 3-3M6 3v2m13 13h2',
  flip: 'M4 6h12v9H4zM9 18l-2 2 2 2m-2-2h13v-9m-6-9 2 2-2 2',
  no_mercy: 'M13 2c2 6-2 7-2 9-2-1-3-3-3-4-7 8-3 14 4 14s11-7 1-19Zm-1 19c-2 0-4-2 0-6 4 4 2 6 0 6Z',
  elimination: 'M7 3h10v6a5 5 0 0 1-10 0Zm0 2H3v2q0 4 5 4m9-6h4v2q0 4-5 4m-4 3v6m-5 1h10',
  blitz: 'M14 2 4 14h7l-1 8 10-12h-7Z',
  daily: 'M4 5h16v16H4zm4-3v5m8-5v5M4 10h16m-12 5 3 3 5-5',
  next: 'm8 5 7 7-7 7',
  prev: 'm16 5-7 7 7 7',
} as const

export function GameIcon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill={name === 'play' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
