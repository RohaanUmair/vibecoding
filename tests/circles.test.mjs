import test from "node:test";
import assert from "node:assert/strict";
import { discover } from "../src/lib/circles.mjs";

const people = [
  { id: 4, teach: ["Design"], learn: ["Python"] },
  { id: 1, teach: ["Python"], learn: ["Editing"] },
  { id: 9, teach: ["Editing"], learn: [" design "] },
  { id: 2, teach: ["Music"], learn: ["Music"] },
];

test("each participant can find the same directed loop without a reciprocal pair", () => {
  for (const id of [1, 4, 9]) {
    const results = discover(id, people);
    assert.equal(results.length, 1);
    assert.equal(results[0].trio, "1:4:9");
    assert.equal(results[0].members[0].student, id);
  }
  assert.deepEqual(discover(4, people)[0].members, [
    { student: 4, skill: "Design" },
    { student: 9, skill: "Editing" },
    { student: 1, skill: "Python" },
  ]);
  assert.deepEqual(discover(2, people), []);
  assert.deepEqual(discover(4, people.slice(0, 2)), []);
});

test("overlapping skills and both orientations do not duplicate groups", () => {
  const all = people.map(({ id }) => ({
    id,
    teach: ["A", "B"],
    learn: ["A", "B"],
  }));
  const matches = discover(4, all);
  assert.deepEqual(matches.map((m) => m.trio).sort(), [
    "1:2:4",
    "1:4:9",
    "2:4:9",
  ]);
});
