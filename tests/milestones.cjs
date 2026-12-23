// The arcade milestones the browser page announces (web/index.html): each at its
// moment, not before, and once. Runs the page's own block under Node.
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const page = fs.readFileSync(path.join(__dirname, "..", "web", "index.html"), "utf8");
const block = page.split("// BEGIN milestones")[1].split("// END milestones")[0];

function load(bench) {
  const sent = [];
  const window = { dispatchEvent: e => sent.push(e.detail), StrataBench: { requested: !!bench } };
  class CustomEvent { constructor(type, init) { assert.strictEqual(type, "arcade:reached"); this.detail = init.detail; } }
  const api = new Function("window", "StrataBench", "CustomEvent",
    block + "; return { reached, scrubbed, played };")(window, window.StrataBench, CustomEvent);
  return { sent, ...api };
}

const watched = load();
watched.played(0, 30);
watched.played(28, 30);
assert.deepStrictEqual(watched.sent, []);
watched.played(29, 30);
watched.played(29, 30);
assert.deepStrictEqual(watched.sent, ["watched-to-end"]);

const used = load();
used.scrubbed();
used.played(29, 30);  // dragged there, not watched
used.reached("changed-speed");
used.reached("switched-replay");
assert.deepStrictEqual(used.sent, ["used-timeline", "changed-speed", "switched-replay"]);

const bench = load(true);
bench.played(29, 30);
assert.deepStrictEqual(bench.sent, []);

console.log("ok   arcade milestones");
