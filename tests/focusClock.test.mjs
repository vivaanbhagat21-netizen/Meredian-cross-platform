import test from "node:test";
import assert from "node:assert/strict";
import { createFocusState, updateFocus, advanceFocus, selectPomodoroPreset, formatFocusTime } from "../electron/focusClock.mjs";

test("Pomodoro uses elapsed wall time and pauses without losing the remaining time", () => {
  let state = selectPomodoroPreset(createFocusState(), "shortBreak", 1000);
  state = updateFocus(state, { running: true }, 1000);
  state = advanceFocus(state, 61_000);
  assert.equal(state.remainingMs, 240_000);
  state = updateFocus(state, { running: false }, 61_000);
  assert.equal(advanceFocus(state, 300_000).remainingMs, 240_000);
  state = updateFocus(state, { running: true }, 300_000);
  state = advanceFocus(state, 540_000);
  assert.equal(state.running, false);
  assert.equal(state.remainingMs, 0);
});

test("presets and stopwatch retain their durations", () => {
  const state = selectPomodoroPreset(createFocusState(), "longBreak", 0);
  assert.equal(state.initialMs, 900_000);
  assert.equal(formatFocusTime(899_001), "15:00");
  assert.equal(formatFocusTime(0), "00:00");
  const stopwatch = updateFocus(state, { mode: "stopwatch", active: true, remainingMs: 0, running: true }, 1000);
  assert.equal(advanceFocus(stopwatch, 4500).remainingMs, 3500);
});
