import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";

const source = readFileSync(new URL("../client.js", import.meta.url), "utf8");
const mark = "sidebar.brand.mark";
const name = "sidebar.brand.name";
function load() {
  let client;
  const warnings = [];
  vm.runInNewContext(source, {
    window: {
      __ModuleLoader__: {
        load({ id, factory }) {
          assert.equal(id, "@istrong/dsh-plugin-agent-brand");
          client = factory((module) => {
            assert.equal(module, "react");
            return { createElement: (tag, props, text) => ({ tag, props, text }) };
          });
        },
      },
    },
    console: { warn: (...args) => warnings.push(args) },
  });
  return { client, warnings };
}
function registry({ failOn, occupied = [], declared = [mark, name] } = {}) {
  const entries = new Map(occupied.map((key) => [key, () => "original"]));
  const disposers = [];
  return {
    entries,
    disposers,
    slots: {
      entries: (key) => entries.has(key) ? [entries.get(key)] : [],
      inject: (key, callback) => {
        if (!declared.includes(key)) return () => {};
        const dispose = callback();
        disposers.push(dispose);
        return dispose;
      },
      register({ name: key }, component) {
        if (key === failOn || entries.has(key)) throw new Error("incompatible slot");
        entries.set(key, component);
        return () => entries.delete(key);
      },
    },
  };
}
test("replaces both brand slots and removes them on unload", () => {
  const { client } = load();
  const r = registry();
  client.apply({ slots: r.slots });
  assert.equal(r.entries.get(mark)(), null);
  assert.equal(r.entries.get(name)().text, "智能体");
  r.disposers.at(-1)();
  assert.equal(r.entries.size, 0);
});
test("leaves an existing brand slot intact", () => {
  const { client, warnings } = load();
  const r = registry({ occupied: [name] });
  client.apply({ slots: r.slots });
  assert.equal(r.entries.get(name)(), "original");
  assert.equal(r.entries.has(mark), false);
  assert.equal(warnings.length, 1);
});
test("rolls back a partial registration", () => {
  const { client, warnings } = load();
  const r = registry({ failOn: name });
  client.apply({ slots: r.slots });
  assert.equal(r.entries.size, 0);
  assert.equal(warnings.length, 1);
});
test("missing declaration or future incompatible API does not throw", () => {
  const { client, warnings } = load();
  const r = registry({ declared: [mark] });
  client.apply({ slots: r.slots });
  assert.equal(r.entries.size, 0);
  client.apply({ slots: {} });
  assert.equal(warnings.length, 1);
});
