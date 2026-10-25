import { test } from "node:test";
import assert from "node:assert/strict";
import { assertSameOrigin, HttpError, readJson } from "../lib/http";

test("mutations reject absent, forged, and cross-site origins", () => {
  const cases: Record<string, string>[] = [
    {},
    { origin: "https://attacker.example" },
    { origin: "http://localhost:3000", "sec-fetch-site": "cross-site" },
  ];
  for (const headers of cases) {
    assert.throws(
      () => assertSameOrigin(new Request("http://localhost:3000/api/contact", { headers })),
      HttpError,
    );
  }
  assert.doesNotThrow(() =>
    assertSameOrigin(
      new Request("http://localhost:3000/api/contact", {
        headers: { origin: "http://localhost:3000" },
      }),
    ),
  );
});
test("JSON reader enforces content type and actual streamed size", async () => {
  await assert.rejects(
    readJson(new Request("http://localhost:3000", { method: "POST", body: "{}" })),
    { status: 415 },
  );
  const request = new Request("http://localhost:3000", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ value: "a".repeat(100) }),
  });
  await assert.rejects(readJson(request, 20), { status: 413 });
});
test("malformed JSON gets a safe validation error", async () => {
  const request = new Request("http://localhost:3000", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{",
  });
  await assert.rejects(readJson(request), { status: 400 });
});
