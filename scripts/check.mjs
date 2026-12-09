// The narrated check: one step, said in plain words. It changes nothing and sends nothing.
// Run it with:  npm run check
import { spawn } from "node:child_process";

console.log("\nHome status word: pre-shift check  (1 step; nothing is changed or sent)\n");
console.log("Step 1 of 1: Tests");
console.log("  Like a skills check-off: each test is one small story, and the function has to answer the way the story says.");
process.stdout.write("  running ");

const started = Date.now();
const dots = setInterval(() => process.stdout.write("."), 500);
const run = spawn(process.execPath, ["--test"], { stdio: ["ignore", "pipe", "pipe"] });
let out = "";
run.stdout.on("data", (d) => (out += d));
run.stderr.on("data", (d) => (out += d));
run.on("close", (code) => {
  clearInterval(dots);
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  const passed = out.match(/pass (\d+)/)?.[1] ?? "?";
  const failed = out.match(/fail (\d+)/)?.[1] ?? "?";
  if (code === 0) {
    console.log(` ✓ passed (${seconds} s)`);
    console.log(`  ${passed} passed, ${failed} failed`);
    console.log("\nAll clear.\n");
  } else {
    console.log(` ✗ failed (${seconds} s)`);
    console.log(`  ${passed} passed, ${failed} failed`);
    console.log(out.split("\n").filter((l) => l.includes("\u2716") || l.includes("not ok") || l.includes("Error")).slice(0, 20).join("\n"));
    console.log("\nLook at step 1 (Tests). A red ✗ means one story got a different answer than it expects.\n");
  }
  process.exit(code ?? 1);
});
