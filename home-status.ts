// =============================================================================
// WHAT THIS FILE IS
//   One small function. It picks the ONE status word a home monitoring screen
//   opens on, with a color, a shape and a plain sentence. Like the one-line
//   status at the top of a handoff report: the first thing to know, before any
//   numbers.
//
// HOW TO READ IT
//   You hand `homeStatus(...)` four plain facts that YOUR app already knows.
//   It asks seven questions in order and the first "yes" wins:
//     1. Is monitoring paused or stopped?      -> "Paused" / "Stopped"   (grey)
//     2. Is an emergency alert open?           -> "Emergency"            (red)
//     3. Is a needs-care alert open?           -> "Needs care"           (orange)
//     4. Is a watch alert open?                -> "Watch"                (yellow)
//     5. Is there no cuff reading yet?         -> "No reading yet"       (grey)
//     6. Is the last cuff reading old?         -> "Time to check"        (grey)
//     7. None of the above                     -> "In range"             (green)
//
// WHAT IT DOES NOT DO
//   It holds no clinical rule. It sets no blood pressure threshold, decides no
//   alert and does not decide how old "old" is. Your app decides those and
//   passes in the answers. It is not a medical device and gives no diagnosis.
//
// THE TWO SAFETY IDEAS
//   No data is never shown as normal. Green needs monitoring on, a recent cuff
//   reading and no open alert. Color never carries the meaning alone: every
//   word has its own shape.
//
//   Pure: same facts in, same word out. No screen, network or storage code.
// =============================================================================

/** The eight states the screen can open on. */
export type HomeStatusKey =
  | "paused" | "stopped" | "emergency" | "needs_care" | "watch" | "no_reading" | "time_to_check" | "in_range";

export type HomeStatusColor = "green" | "yellow" | "orange" | "red" | "grey";

/** The shape drawn beside the word, so the meaning never rests on color alone. */
export type HomeStatusShape = "tick" | "eye" | "triangle" | "alert" | "circle" | "clock" | "pause";

/** The four plain facts your app passes in. */
export interface HomeStatusFacts {
  /** The person's own monitoring switch. */
  monitoring: "on" | "paused" | "stopped";
  /** The most urgent alert open right now, as your own rules decided it. */
  openAlert: "none" | "watch" | "needs_care" | "emergency";
  /** Has a cuff reading ever been taken? */
  hasCuffReading: boolean;
  /** Is the latest cuff reading recent enough, by your own rule? Ignored when there is no cuff reading. */
  cuffReadingIsRecent: boolean;
}

export interface HomeStatus {
  key: HomeStatusKey;
  /** The word shown first, in large type. */
  word: string;
  color: HomeStatusColor;
  shape: HomeStatusShape;
  /** For a grey word, the sentence to show under it. For the other words your app already has its own sentence. */
  sentence: string | null;
  /** One plain line for a "What the words mean" list. */
  meaning: string;
}

/** THE WORDS, with each one's color, shape, sentence and meaning. */
export const HOME_STATUS_WORDS: Readonly<Record<HomeStatusKey, Omit<HomeStatus, "key">>> = {
  paused: {
    word: "Paused", color: "grey", shape: "pause",
    sentence: "Monitoring is paused. Nothing is watched.",
    meaning: "You paused monitoring. Nothing is watched until you turn it back on.",
  },
  stopped: {
    word: "Stopped", color: "grey", shape: "pause",
    sentence: "Monitoring is stopped. Nothing is watched.",
    meaning: "You stopped monitoring. Nothing is watched until you turn it back on.",
  },
  emergency: {
    word: "Emergency", color: "red", shape: "alert",
    sentence: null,
    meaning: "Get care now. Home tells you to call 911 or go to the hospital.",
  },
  needs_care: {
    word: "Needs care", color: "orange", shape: "triangle",
    sentence: null,
    meaning: "Something needs care today. Do what Home tells you to do.",
  },
  watch: {
    word: "Watch", color: "yellow", shape: "eye",
    sentence: null,
    meaning: "Something to keep an eye on. Home tells you what to do.",
  },
  no_reading: {
    word: "No reading yet", color: "grey", shape: "circle",
    sentence: "Take your first cuff reading when you are ready.",
    meaning: "You have not taken a cuff reading yet.",
  },
  time_to_check: {
    word: "Time to check", color: "grey", shape: "clock",
    sentence: "It's been a while since your last cuff reading. When you can, take one with your cuff.",
    meaning: "It has been a while since your last cuff reading. Take one when you can.",
  },
  in_range: {
    word: "In range", color: "green", shape: "tick",
    sentence: null,
    meaning: "You have a recent cuff reading and nothing needs attention right now.",
  },
};

/** Which state these facts describe. The order is the rule: the first "yes" wins. */
function keyFor(facts: HomeStatusFacts): HomeStatusKey {
  // 1. Monitoring off: nothing is being watched, so that is the first thing to say.
  if (facts.monitoring === "paused") return "paused";
  if (facts.monitoring === "stopped") return "stopped";
  // 2 to 4. An open alert, most urgent first.
  if (facts.openAlert === "emergency") return "emergency";
  if (facts.openAlert === "needs_care") return "needs_care";
  if (facts.openAlert === "watch") return "watch";
  // 5. No cuff reading yet. No data is never shown as normal.
  if (!facts.hasCuffReading) return "no_reading";
  // 6. A cuff reading exists, but it is old.
  if (!facts.cuffReadingIsRecent) return "time_to_check";
  // 7. Monitoring on, a recent cuff reading, nothing open.
  return "in_range";
}

/** THE MAIN FUNCTION. The one status word for these facts, with its color, shape, sentence and meaning. */
export function homeStatus(facts: HomeStatusFacts): HomeStatus {
  const key = keyFor(facts);
  return { key, ...HOME_STATUS_WORDS[key] };
}

/** The "What the words mean" list, calm to urgent. */
export const HOME_STATUS_KEY: readonly { word: string; meaning: string }[] = (
  ["in_range", "time_to_check", "no_reading", "paused", "stopped", "watch", "needs_care", "emergency"] as const
).map((key) => ({ word: HOME_STATUS_WORDS[key].word, meaning: HOME_STATUS_WORDS[key].meaning }));
