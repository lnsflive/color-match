export const segmentCount = 9;
export function interval(completed) { return 1000 - 82 * completed; }
export function initialState() {
  return { phase: 'idle', target: null, active: null, completed: 0, history: [] };
}
export function cycle(state, paletteSize, random = Math.random) {
  if (state.phase !== 'playing') return state;
  const recent = state.history.slice(-3);
  const available = Array.from({ length: paletteSize }, (_, index) => index).filter(index => !recent.includes(index));
  const active = available[Math.floor(random() * available.length)];
  return { ...state, active, history: [...recent, active] };
}
export function start(paletteSize, random = Math.random) {
  return cycle({ ...initialState(), phase: 'playing' }, paletteSize, random);
}
export function match(state) {
  if (state.phase !== 'playing') return state;
  if (state.target !== null && state.target !== state.active) return { ...state, phase: 'lost' };
  const completed = state.completed + 1;
  return { ...state, target: state.target ?? state.active, completed, active: null, history: [], phase: completed === segmentCount ? 'won' : 'playing' };
}
export function pause(state) { return state.phase === 'playing' ? { ...state, phase: 'paused' } : state; }
export function resume(state) { return state.phase === 'paused' ? { ...state, phase: 'playing' } : state; }
