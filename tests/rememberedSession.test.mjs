import test from "node:test";
import assert from "node:assert/strict";
import { encodeSession, decodeSession } from "../electron/rememberedSession.mjs";

const storage = {
  isEncryptionAvailable: () => true,
  getSelectedStorageBackend: () => "keychain",
  encryptString: (value) => Buffer.from(value.split("").reverse().join("")),
  decryptString: (value) => value.toString().split("").reverse().join("")
};
const users = [{ id: "u1", salt: "salt", hash: "hash" }];
const verify = (secret, salt, hash) => secret === "password" && salt === "salt" && hash === "hash";

test("remembered session restores only a verified current account", () => {
  const encoded = encodeSession(storage, "u1", "password");
  assert.ok(!encoded.includes("password"));
  assert.deepEqual(decodeSession(storage, encoded, users, verify), { ...users[0], secret: "password" });
  assert.equal(decodeSession(storage, encoded, [], verify), null);
  assert.equal(decodeSession(storage, encoded, users, () => false), null);
  assert.equal(decodeSession(storage, "invalid", users, verify), null);
});

test("unavailable and plaintext storage never remember a session", () => {
  for (const provider of [
    { ...storage, isEncryptionAvailable: () => false },
    { ...storage, getSelectedStorageBackend: () => "basic_text" }
  ]) {
    assert.equal(encodeSession(provider, "u1", "password"), null);
    assert.equal(decodeSession(provider, encodeSession(storage, "u1", "password"), users, verify), null);
  }
});
