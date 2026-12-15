/** A small four-pip mark and the front-page illustration use the same palette. */
export function DeckMark() {
  return (
    <svg viewBox="0 0 40 40" width="33" height="33" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="8" fill="#ff765f" />
      <path d="M29 1 39 18H19Z" fill="#ffd861" />
      <rect x="2" y="22" width="16" height="16" rx="4" fill="#63b9ff" />
      <path d="m30 20 10 10-10 10-10-10Z" fill="#65e7b4" />
    </svg>
  )
}

export function DeckArt() {
  return (
    <svg
      className="uno-deck-art"
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 500 400"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g stroke="currentColor" opacity=".2">
        <ellipse cx="249" cy="202" rx="234" ry="113" transform="rotate(-23 249 202)" />
        <ellipse cx="249" cy="202" rx="217" ry="147" transform="rotate(29 249 202)" strokeDasharray="4 10" />
      </g>
      <g fill="var(--accent)">
        <path d="m104 56 6 19 19 5-19 6-6 19-5-19-19-6 19-5Z" />
        <path d="m420 293 5 13 14 4-14 5-5 14-4-14-14-5 14-4Z" />
        <circle cx="44" cy="254" r="4" />
      </g>
      <g strokeWidth="7">
        <path d="m145 61-8-19m24 10-2-14M74 302l-14 9" stroke="#65e7b4" />
        <path d="m356 75 6-18m9 26 13-11M117 344l-7 8" stroke="#ff765f" />
        <path d="M438 107q-15-26-21-4t-20-2" stroke="#63b9ff" />
      </g>
      <g transform="translate(48 174) rotate(-26)">
        <rect y="6" width="146" height="211" rx="16" fill="#c7b9a2" />
        <rect width="146" height="211" rx="16" fill="#ff755e" stroke="#fff9e9" strokeWidth="8" />
        <path d="M20 21h16l-12 11c19-4 13 19-5 11" stroke="#321f29" strokeWidth="5" />
        <g fill="#ae3046">
          {[0, 45, 90, 135].map((deg) => (
            <rect key={deg} x="61" y="50" width="24" height="114" rx="12" transform={`rotate(${deg} 73 107)`} />
          ))}
        </g>
        <circle cx="73" cy="107" r="25" fill="#ffb798" />
      </g>
      <g transform="translate(304 86) rotate(22)">
        <rect y="6" width="146" height="211" rx="16" fill="#c7b9a2" />
        <rect width="146" height="211" rx="16" fill="#63b9ff" stroke="#fff9e9" strokeWidth="8" />
        <path d="M105 21h20l-13 24M20 168h20l-13 24" stroke="#142953" strokeWidth="5" />
        {[0, 1, 2].map((n) => (
          <path key={n} d="M18 85q17-25 35 0t35 0 35 0" transform={`translate(0 ${n * 24})`} stroke="#1b559b" strokeWidth="12" />
        ))}
      </g>
      <g transform="translate(157 59) rotate(-6 90 124)">
        <rect y="9" width="180" height="254" rx="20" fill="#beaa8a" />
        <rect width="180" height="254" rx="20" fill="#ffd861" stroke="#fff9e9" strokeWidth="9" />
        <path d="m21 31 10-8v27m-10 0h20m118 173-10 8v-27m10 0h-20" stroke="#302036" strokeWidth="6" />
        <path d="m90 54 18 48 51 5-39 33 11 51-41-27-44 27 14-51-39-33 51-5Z" fill="#fff9e9" stroke="#f0a231" strokeWidth="5" />
        <g stroke="#232f3a" strokeWidth="6">
          <path d="M76 118v7m28-7v7m-24 12q10 12 20 0" />
        </g>
        <path d="M43 71 32 62m105 10 10-12m-87 151-7 9m62-9 7 9" stroke="#fff9e9" strokeWidth="6" />
      </g>
      <path d="m252 348 7 15 17 2-17 6-3 16-6-15-17-2 16-5Z" fill="#65e7b4" />
    </svg>
  )
}
