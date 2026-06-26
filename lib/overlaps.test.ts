import assert from "node:assert";
import { overlaps } from "./overlaps";

const d = (s: string) => new Date(s);

// touching ranges: [01,02) then [02,03) -> no overlap
assert.equal(overlaps(d("2026-01-01"), d("2026-01-02"), d("2026-01-02"), d("2026-01-03")), false);
// partial overlap
assert.equal(overlaps(d("2026-01-01"), d("2026-01-03"), d("2026-01-02"), d("2026-01-04")), true);
// fully contained
assert.equal(overlaps(d("2026-01-01"), d("2026-01-10"), d("2026-01-03"), d("2026-01-04")), true);
// disjoint
assert.equal(overlaps(d("2026-01-01"), d("2026-01-02"), d("2026-01-05"), d("2026-01-06")), false);

console.log("availability overlap tests passed.");
