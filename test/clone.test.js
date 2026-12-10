import assert from "node:assert/strict";
import test from "node:test";
import { reactive } from "vue";

import { cloneForWorker, deepClone, deepEqual } from "../src/utils/clone.js";

const makeGraph = () => {
  const first = { name: "first", neighbours: new Set() };
  const second = { name: "second", neighbours: new Set() };
  first.neighbours.add(second);
  second.neighbours.add(first);
  return { start: first, nodes: [first, second], repeated: first };
};

test("deepClone preserves circular and shared graph references", () => {
  const graph = makeGraph();
  const clone = deepClone(graph);

  assert.notEqual(clone, graph);
  assert.equal(clone.start, clone.nodes[0]);
  assert.equal(clone.repeated, clone.start);
  assert.equal([...clone.start.neighbours][0], clone.nodes[1]);
  assert.equal([...clone.nodes[1].neighbours][0], clone.start);
});

test("deepEqual compares equivalent circular graphs", () => {
  assert.equal(deepEqual(makeGraph(), makeGraph()), true);

  const changedGraph = makeGraph();
  changedGraph.nodes[1].name = "changed";
  assert.equal(deepEqual(makeGraph(), changedGraph), false);
});

test("cloneForWorker unwraps reactive circular graphs", () => {
  const graph = reactive(makeGraph());
  const clone = cloneForWorker(graph);

  assert.equal(clone.start, clone.nodes[0]);
  assert.equal([...clone.nodes[1].neighbours][0], clone.start);
  assert.equal(deepEqual(graph, clone), true);
});
