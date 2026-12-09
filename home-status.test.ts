// =============================================================================
// THE STORIES. Each test is one small story with made-up facts, and the function
// has to answer the way the story says. Like a skills check-off.
// Run them with:  npm test
// =============================================================================
import { test } from "node:test";
import assert from "node:assert/strict";
import { HOME_STATUS_KEY, HOME_STATUS_WORDS, homeStatus, type HomeStatusFacts } from "./home-status.ts";

/** A calm day: monitoring on, nothing open, a recent cuff reading. Each story changes one thing. */
const calm: HomeStatusFacts = { monitoring: "on", openAlert: "none", hasCuffReading: true, cuffReadingIsRecent: true };

test("a calm day with a recent cuff reading: 'In range', green, with a tick", () => {
  const s = homeStatus(calm);
  assert.equal(s.word, "In range");
  assert.equal(s.color, "green");
  assert.equal(s.shape, "tick");
});

test("no cuff reading yet: 'No reading yet' in grey, never green", () => {
  const s = homeStatus({ ...calm, hasCuffReading: false, cuffReadingIsRecent: false });
  assert.equal(s.word, "No reading yet");
  assert.equal(s.color, "grey");
  assert.equal(s.sentence, "Take your first cuff reading when you are ready.");
});

test("no cuff reading, and the caller wrongly says 'recent': still 'No reading yet'", () => {
  assert.equal(homeStatus({ ...calm, hasCuffReading: false, cuffReadingIsRecent: true }).key, "no_reading");
});

test("an old cuff reading: 'Time to check' in grey, with a clock", () => {
  const s = homeStatus({ ...calm, cuffReadingIsRecent: false });
  assert.equal(s.word, "Time to check");
  assert.equal(s.color, "grey");
  assert.equal(s.shape, "clock");
});

test("monitoring paused with a fine reading on file: 'Paused', never green", () => {
  const s = homeStatus({ ...calm, monitoring: "paused" });
  assert.equal(s.word, "Paused");
  assert.equal(s.color, "grey");
  assert.equal(s.sentence, "Monitoring is paused. Nothing is watched.");
});

test("monitoring stopped: 'Stopped', in grey", () => {
  const s = homeStatus({ ...calm, monitoring: "stopped" });
  assert.equal(s.word, "Stopped");
  assert.equal(s.color, "grey");
});

test("paused comes first, even with an emergency alert open", () => {
  assert.equal(homeStatus({ ...calm, monitoring: "paused", openAlert: "emergency" }).key, "paused");
});

test("a watch alert: 'Watch', yellow, with an eye", () => {
  const s = homeStatus({ ...calm, openAlert: "watch" });
  assert.deepEqual([s.word, s.color, s.shape], ["Watch", "yellow", "eye"]);
});

test("a needs-care alert: 'Needs care', orange, with a triangle", () => {
  const s = homeStatus({ ...calm, openAlert: "needs_care" });
  assert.deepEqual([s.word, s.color, s.shape], ["Needs care", "orange", "triangle"]);
});

test("an emergency alert: 'Emergency', red, with a filled alert mark", () => {
  const s = homeStatus({ ...calm, openAlert: "emergency" });
  assert.deepEqual([s.word, s.color, s.shape], ["Emergency", "red", "alert"]);
});

test("an open alert wins over a missing or old cuff reading", () => {
  assert.equal(homeStatus({ ...calm, openAlert: "watch", hasCuffReading: false, cuffReadingIsRecent: false }).key, "watch");
  assert.equal(homeStatus({ ...calm, openAlert: "needs_care", cuffReadingIsRecent: false }).key, "needs_care");
});

test("green shows only with monitoring on, a recent cuff reading and no open alert (all 48 combinations)", () => {
  for (const monitoring of ["on", "paused", "stopped"] as const)
    for (const openAlert of ["none", "watch", "needs_care", "emergency"] as const)
      for (const hasCuffReading of [true, false])
        for (const cuffReadingIsRecent of [true, false]) {
          const s = homeStatus({ monitoring, openAlert, hasCuffReading, cuffReadingIsRecent });
          const shouldBeGreen = monitoring === "on" && openAlert === "none" && hasCuffReading && cuffReadingIsRecent;
          assert.equal(s.color === "green", shouldBeGreen, JSON.stringify({ monitoring, openAlert, hasCuffReading, cuffReadingIsRecent }));
        }
});

test("color never carries the meaning alone: two words that share a color never share a shape, except Paused and Stopped", () => {
  const seen = new Map<string, string>();
  for (const [key, w] of Object.entries(HOME_STATUS_WORDS)) {
    if (key === "stopped") continue; // Paused and Stopped share the pause bars on purpose; the word tells them apart.
    const pair = `${w.color}/${w.shape}`;
    assert.equal(seen.has(pair), false, `${key} looks the same as ${seen.get(pair)}`);
    seen.set(pair, key);
  }
});

test("every grey word has its own sentence; green and the alert words leave the sentence to the app", () => {
  for (const w of Object.values(HOME_STATUS_WORDS)) assert.equal(w.sentence !== null, w.color === "grey", w.word);
});

test("'What the words mean' lists all eight words, calm to urgent, and gives no number of days", () => {
  assert.equal(HOME_STATUS_KEY.length, 8);
  assert.equal(HOME_STATUS_KEY[0]!.word, "In range");
  assert.equal(HOME_STATUS_KEY[7]!.word, "Emergency");
  for (const line of HOME_STATUS_KEY) assert.doesNotMatch(line.meaning, /\d+\s*days?/);
});

test("same facts in, same word out", () => {
  assert.deepEqual(homeStatus(calm), homeStatus({ ...calm }));
});
