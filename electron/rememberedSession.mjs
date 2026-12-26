// The caller supplies an OS-backed encryption provider. Never write a plaintext fallback.
export function encodeSession(storage, userId, secret) {
  if (!storage.isEncryptionAvailable()) return null;
  if (storage.getSelectedStorageBackend?.() === "basic_text") return null;
  return storage.encryptString(JSON.stringify({ userId, secret })).toString("base64");
}

export function decodeSession(storage, encoded, users, verifyPassword) {
  if (!encoded || !storage.isEncryptionAvailable()) return null;
  if (storage.getSelectedStorageBackend?.() === "basic_text") return null;
  try {
    const { userId, secret } = JSON.parse(storage.decryptString(Buffer.from(encoded, "base64")));
    const user = users.find((entry) => entry.id === userId);
    if (!user || typeof secret !== "string" || !verifyPassword(secret, user.salt, user.hash)) return null;
    return { ...user, secret };
  } catch {
    return null;
  }
}
