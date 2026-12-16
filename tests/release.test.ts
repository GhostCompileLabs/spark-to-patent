import { expect, test } from "vitest";
import "fake-indexeddb/auto";
import { counts, seed, load, save, move, risks, reset } from "../src/model";
import { benchmark, labels } from "../src/similarity";
test("overview matches the demo portfolio", () => {
  const c = seed().challenges[0];
  expect(counts(c.ideas)).toEqual([30, 24, 14, 11, 5, 2]);
  expect(c.ideas.filter((i) => risks(c, i).length).map((i) => i.id)).toEqual([
    1, 7, 20, 27,
  ]);
});
test("closing a proposal retains history", () => {
  const c = seed().challenges[0];
  move(c, c.ideas[0], -1, "Reviewer", "Duplicate");
  expect(risks(c, c.ideas[0])).toEqual([]);
  expect(c.logs[0].reason).toBe("Duplicate");
});
test("benchmark includes 15 labeled matches", () => {
  const result = benchmark(seed().challenges[0].ideas);
  expect(labels).toHaveLength(15);
  expect(result.rows.at(-1)!.pairs.filter((p) => p.truth)).toHaveLength(15);
});
test("stale tabs cannot overwrite saved changes", async () => {
  const a = await load(),
    b = await load();
  expect(() => reset(a, "")).toThrow();
  await save(a);
  await expect(save(b)).rejects.toThrow(/another tab/);
});
