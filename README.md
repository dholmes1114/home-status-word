# Home status word

One small function that picks the single status word a home blood pressure monitoring screen opens on.

I'm a critical care nurse. The first line of a handoff report tells you where the patient stands before any numbers. This function does that job for a phone screen.

## The two safety ideas

**No data is never shown as normal.** Green needs monitoring on, a recent cuff reading and no open alert. An empty chart gets its own grey word.

**Color never carries the meaning alone.** Every word has a shape beside it, so the screen reads the same in greyscale.

## The eight words

The function asks seven questions in order. The first "yes" wins.

| Order | Word | Color | Shape | When |
|---|---|---|---|---|
| 1 | Paused / Stopped | Grey | Pause bars | Monitoring is off |
| 2 | Emergency | Red | Filled alert mark | An emergency alert is open |
| 3 | Needs care | Orange | Triangle | A needs-care alert is open |
| 4 | Watch | Yellow | Eye | A watch alert is open |
| 5 | No reading yet | Grey | Empty circle | No cuff reading has been taken |
| 6 | Time to check | Grey | Clock | The last cuff reading is old |
| 7 | In range | Green | Tick | Everything else |

Each grey word comes with a sentence to show under it, and every word has one plain line for a "What the words mean" list.

## Use it

```ts
import { homeStatus } from "./home-status.ts";

const status = homeStatus({
  monitoring: "on",          // "on", "paused" or "stopped"
  openAlert: "none",         // "none", "watch", "needs_care" or "emergency"
  hasCuffReading: true,
  cuffReadingIsRecent: true,
});

status.word;   // "In range"
status.color;  // "green"
status.shape;  // "tick"
```

Your app supplies the four facts. Your own rules decide what opens an alert and how old a reading can be.

## Run the stories

You need Node 24 or newer. There is nothing to install.

```bash
npm run check
```

Look for a green ✓ and "All clear" on the last line. A red ✗ means one story got a different answer than it expects.

The stories are in `home-status.test.ts`. Each one is a single made-up situation, such as "monitoring paused with a fine reading on file: 'Paused', never green".

## Limits

- This is one piece of a screen. It is not a medical device and it gives no diagnosis or medical advice.
- It holds no blood pressure thresholds and no alert rules.
- Every example and test uses made-up facts. There is no patient data here.
- The words have not been studied with patients.

## License

Apache 2.0. See `LICENSE`.
