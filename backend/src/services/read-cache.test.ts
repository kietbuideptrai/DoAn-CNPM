import assert from "node:assert/strict";
import test from "node:test";
import { cached, invalidateReadCache } from "./read-cache";

test("cached trả cùng kết quả trong TTL và chỉ load một lần", async () => {
  invalidateReadCache();
  let loads = 0;
  const load = async () => {
    loads += 1;
    return { value: loads };
  };

  const first = await cached("key", 10_000, load);
  const second = await cached("key", 10_000, load);
  assert.deepEqual(first, { value: 1 });
  assert.equal(second, first);
  assert.equal(loads, 1);
});

test("các key khác nhau được load riêng", async () => {
  invalidateReadCache();
  let loads = 0;
  const load = async () => ++loads;
  assert.equal(await cached("a", 10_000, load), 1);
  assert.equal(await cached("b", 10_000, load), 2);
  assert.equal(loads, 2);
});

test("invalidateReadCache xóa entry", async () => {
  invalidateReadCache();
  let loads = 0;
  const load = async () => ++loads;
  await cached("x", 10_000, load);
  invalidateReadCache();
  assert.equal(await cached("x", 10_000, load), 2);
});

test("TTL hết hạn thì load lại", async () => {
  invalidateReadCache();
  let loads = 0;
  const load = async () => ++loads;
  await cached("expired", -1, load);
  assert.equal(await cached("expired", -1, load), 2);
});

test("nhiều request cùng lúc chỉ gọi load một lần", async () => {
  invalidateReadCache();
  let loads = 0;
  const load = async () => {
    loads += 1;
    await new Promise((resolve) => setTimeout(resolve, 5));
    return loads;
  };
  const values = await Promise.all([
    cached("parallel", 10_000, load),
    cached("parallel", 10_000, load),
    cached("parallel", 10_000, load),
  ]);
  assert.deepEqual(values, [1, 1, 1]);
  assert.equal(loads, 1);
});

test("invalidation không cho response cũ ghi lại cache", async () => {
  invalidateReadCache();
  let resolveOld: ((value: number) => void) | undefined;
  const oldLoad = () => new Promise<number>((resolve) => {
    resolveOld = resolve;
  });

  const oldRequest = cached("inflight", 10_000, oldLoad);
  invalidateReadCache();

  let loads = 0;
  const newLoad = async () => ++loads;
  assert.equal(await cached("inflight", 10_000, newLoad), 1);
  resolveOld?.(99);
  assert.equal(await oldRequest, 99);
  assert.equal(await cached("inflight", 10_000, newLoad), 1);
  assert.equal(loads, 1);
});
