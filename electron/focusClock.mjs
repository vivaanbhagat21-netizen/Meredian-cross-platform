export const POMODORO_PRESETS = {
  focus: 25 * 60_000,
  shortBreak: 5 * 60_000,
  longBreak: 15 * 60_000
};

export function createFocusState() {
  return {
    active: false, mode: "pomodoro", phase: "focus", initialMs: POMODORO_PRESETS.focus,
    remainingMs: POMODORO_PRESETS.focus, running: false, deadline: null,
    blockedApps: [], blockedSites: [], enforce: false
  };
}

export function updateFocus(state, patch, now = Date.now()) {
  const next = { ...state, ...patch };
  if (Object.hasOwn(patch, "remainingMs") || Object.hasOwn(patch, "running")) {
    const remaining = Number.isFinite(next.remainingMs) ? Math.max(0, next.remainingMs) : 0;
    next.remainingMs = remaining;
    next.deadline = next.running && next.mode !== "stopwatch" ? now + remaining : null;
    next.startedAt = next.running && next.mode === "stopwatch" ? now - remaining : null;
  }
  return next;
}

export function advanceFocus(state, now = Date.now()) {
  if (!state.active || !state.running) return state;
  if (state.mode === "stopwatch") return { ...state, remainingMs: Math.max(0, now - state.startedAt) };
  const remainingMs = Math.max(0, (state.deadline ?? now) - now);
  return { ...state, remainingMs, running: remainingMs > 0, deadline: remainingMs > 0 ? state.deadline : null };
}

export function selectPomodoroPreset(state, phase, now = Date.now()) {
  const duration = POMODORO_PRESETS[phase];
  if (!duration) return state;
  return updateFocus(state, {
    active: true, mode: phase === "focus" ? "pomodoro" : "timer", phase,
    initialMs: duration, remainingMs: duration, running: false
  }, now);
}

export function formatFocusTime(ms) {
  const seconds = Math.ceil(Math.max(0, ms) / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
