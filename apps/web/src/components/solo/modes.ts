/** UI choices shared by local setup and LAN hosting. WASM validates the config. */
export const playableModes = [
  { id: 'classic', desc: 'solo.modeClassicDesc', min: 2, max: 10, step: 1 },
  { id: 'party', desc: 'solo.modePartyDesc', min: 2, max: 10, step: 1 },
  { id: 'flip', desc: 'solo.modeFlipDesc', min: 2, max: 10, step: 1 },
  { id: 'no_mercy', desc: 'solo.modeNoMercyDesc', min: 2, max: 6, step: 1 },
  { id: 'teams', desc: 'solo.modeTeamsDesc', min: 4, max: 6, step: 2 },
  { id: 'elimination', desc: 'solo.modeEliminationDesc', min: 3, max: 10, step: 1 },
  { id: 'blitz', desc: 'solo.modeBlitzDesc', min: 2, max: 10, step: 1 },
  { id: 'daily', desc: 'solo.modeDailyDesc', min: 4, max: 4, step: 1 },
] as const

export type PlayableMode = (typeof playableModes)[number]
