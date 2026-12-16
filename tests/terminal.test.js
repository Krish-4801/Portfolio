import test from "node:test";
import assert from "node:assert/strict";
import { appNames, runStationCommand } from "../src/components/stationCommands.js";

test("lists apps and opens only known apps", () => {
  assert.match(runStationCommand("list").reply, /projects/);
  for (const app of appNames) {
    assert.deepEqual(runStationCommand(`OPEN ${app}`), {
      action: "open", target: app, reply: `Opened ${app}.`
    });
  }
  assert.match(runStationCommand("open missing").reply, /Usage/);
  assert.equal(runStationCommand("open missing").action, undefined);
});

test("clear and reset return interface actions", () => {
  assert.equal(runStationCommand(" clear ").action, "clear");
  assert.equal(runStationCommand("reset").action, "reset");
});

test("night shift secret requires coffee and a duck encounter", () => {
  const initial = {};
  assert.match(runStationCommand("secret", initial).reply, /pending/);
  const coffee = runStationCommand("coffee", initial).state;
  assert.deepEqual(initial, {});
  assert.match(runStationCommand("secret", coffee).reply, /pending/);
  const duck = runStationCommand("quack", coffee);
  assert.match(duck.reply, /accepts your coffee/);
  assert.match(runStationCommand("secret", duck.state).reply, /ACCESS GRANTED/);
});

test("duck and quack preserve the station duck drawing", () => {
  const art = ["  Cc__", "c( o   )____", " ( ._>    / ", "   `----'  "].join("\n");
  const happyArt = ["  Cc__", "c( ^   )____", " ( ._>    / ", "   `----'  "].join("\n");
  for (const command of ["duck", "quack"]) {
    assert.ok(runStationCommand(command).reply.startsWith(`${art}\n`));
    assert.ok(runStationCommand(command, { sharedCoffee: true }).reply.startsWith(`${happyArt}\n`));
  }
});

test("unknown commands and sudo never execute anything", () => {
  assert.match(runStationCommand("rm -rf /").reply, /not found/);
  assert.match(runStationCommand("sudo").reply, /Permission denied/);
  assert.equal(runStationCommand("rm -rf /").action, undefined);
});

test("help and station lore remain available", () => {
  assert.match(runStationCommand("help").reply, /open <app>/);
  assert.match(runStationCommand("scan").reply, /5 applications/);
  assert.match(runStationCommand("lore").reply, /Fieldstation/);
});

test("fictional git log never executes commands", () => {
  const log = runStationCommand("Git LOG");
  assert.match(log.reply, /fictional log/);
  assert.match(log.reply, /duck to deploy/);
  assert.equal(log.action, undefined);
  assert.match(runStationCommand("git status").reply, /Try "git log"/);
});

test("game-inspired encounters and save points stay in station state", () => {
  const initial = { sharedCoffee: true };
  const encounter = runStationCommand("encounter", initial);
  assert.match(encounter.reply, /Lantern Moth/);
  assert.deepEqual(encounter.state, { sharedCoffee: true, mothSeen: true });
  const save = runStationCommand("save", encounter.state);
  assert.equal(save.action, "save");
  assert.equal(save.state.savePoint, true);
  assert.equal(initial.mothSeen, undefined);
});

test("game inspirations are described without executing actions", () => {
  const result = runStationCommand("inspirations");
  assert.match(result.reply, /Pokémon/);
  assert.match(result.reply, /original Fieldstation/);
  assert.equal(result.action, undefined);
});
