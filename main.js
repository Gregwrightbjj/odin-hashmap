import assert from "node:assert/strict";
import { HashMap } from "./hash-map.js";

const test = new HashMap();
assert.equal(test.capacity, 16);
assert.equal(test.loadFactor, 0.75);

// These are Odin's first 12 entries. Keep the same keys, values, and order.
const initialPairs = [
    ["apple", "red"],
    ["banana", "yellow"],
    ["carrot", "orange"],
    ["dog", "brown"],
    ["elephant", "gray"],
    ["frog", "green"],
    ["grape", "purple"],
    ["hat", "black"],
    ["ice cream", "white"],
    ["jacket", "blue"],
    ["kite", "pink"],
    ["lion", "golden"],
];
for (const [key, value] of initialPairs) test.set(key, value);

assert.equal(test.length(), 12);
assert.equal(test.capacity, 16);
assert.equal(test.length() / test.capacity, 0.75);
console.log("12 entries in 16 buckets · load 0.75");

// Record expected values before growth. This built-in Map is only a test reference.
const expected = new Map(initialPairs);
test.set("apple", "green");
test.set("hat", "navy");
expected.set("apple", "green");
expected.set("hat", "navy");

assert.equal(test.get("apple"), "green");
assert.equal(test.get("hat"), "navy");
assert.equal(test.length(), 12);
assert.equal(test.capacity, 16);
console.log("Updated existing keys · still 12 entries and 16 buckets");

// Moon is a new key. That crosses the threshold and triggers a resize.
test.set("moon", "silver");
expected.set("moon", "silver");
assert.equal(test.length(), 13);
assert.equal(test.capacity, 32);
assert.equal(test.length() / test.capacity, 0.40625);

// Count distinct bucket numbers to see whether the keys spread out.
assert.equal(new Set(test.keys().map((key) => test.hash(key))).size, 12);
assert.equal(test.hash("hat"), 27);
for (const [key, value] of expected) {
    assert.equal(test.get(key), value);
}
console.log("Added moon · 13 entries in 32 buckets, using 12 buckets");

// Change two values again after growth. The capacity and count stay put.
test.set("frog", "lime");
test.set("moon", "white");
expected.set("frog", "lime");
expected.set("moon", "white");
assert.equal(test.length(), 13);
assert.equal(test.capacity, 32);
assert.equal(test.get("frog"), "lime");
assert.equal(test.get("moon"), "white");
console.log("Updated after growth · still 13 entries and 32 buckets");

// Try every remaining operation after resizing.
assert.equal(test.get("missing"), undefined);
assert.equal(test.has("hat"), true);
assert.equal(test.has("missing"), false);
assert.equal(test.remove("dog"), true);
expected.delete("dog");
assert.equal(test.remove("dog"), false);
assert.equal(test.has("dog"), false);
assert.equal(test.get("lion"), "golden"); // Dog and lion shared a bucket.
assert.equal(test.length(), expected.size);

// Sort copies for comparison because the project reads entries in bucket order.
assert.deepEqual(test.keys().sort(), [...expected.keys()].sort());
assert.deepEqual(test.values().sort(), [...expected.values()].sort());
assert.deepEqual(new Map(test.entries()), expected);

test.clear();
assert.equal(test.length(), 0);
assert.equal(test.capacity, 32);
assert.equal(test.has("hat"), false);
assert.deepEqual(test.keys(), []);
assert.deepEqual(test.values(), []);
assert.deepEqual(test.entries(), []);

// Small extra checks: remove through a collision and distinguish a missing key
// from a key deliberately storing undefined.
const collision = new HashMap();
collision.set("a", undefined);
collision.set("q", "second");
assert.equal(collision.hash("a"), collision.hash("q"));
assert.equal(collision.has("a"), true);
assert.equal(collision.get("a"), undefined);
assert.equal(collision.remove("a"), true);
assert.equal(collision.get("q"), "second");
assert.equal(collision.remove("q"), true);
assert.equal(collision.length(), 0);

console.log("All HashMap checks passed.");