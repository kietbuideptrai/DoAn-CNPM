import assert from "node:assert/strict";
import test from "node:test";
import {
  getQrSessionExpiry,
  isArtifactDeepLink,
  isQrSessionExpired,
  QR_SESSION_DURATION_MS,
} from "./qrSession";

test("QR sessions expire one minute after a successful scan", () => {
  const startedAt = 1_000_000;
  const expiresAt = getQrSessionExpiry(startedAt);

  assert.equal(QR_SESSION_DURATION_MS, 60_000);
  assert.equal(expiresAt, startedAt + 60_000);
  assert.equal(isQrSessionExpired(expiresAt, expiresAt - 1), false);
  assert.equal(isQrSessionExpired(expiresAt, expiresAt), true);
});

test("only artifact deep links start a QR session on app launch", () => {
  assert.equal(
    isArtifactDeepLink("exps://expo.example/--/artifacts/a-1-skyraider?lang=vi"),
    true,
  );
  assert.equal(isArtifactDeepLink("artifact-guide://artifacts/a-1-skyraider"), true);
  assert.equal(isArtifactDeepLink("https://museum.example/map"), false);
  assert.equal(isArtifactDeepLink(null), false);
});
