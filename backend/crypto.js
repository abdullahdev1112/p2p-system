import crypto from "crypto";

export function deriveKey(pin) {
  return crypto.pbkdf2Sync(pin, "ghostlock-salt", 100000, 32, "sha256");
}

export function encrypt(message, pin) {
  const key = deriveKey(pin);
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(message, "utf8"),
    cipher.final()
  ]);

  return {
    iv: iv.toString("hex"),
    data: encrypted.toString("hex"),
    tag: cipher.getAuthTag().toString("hex")
  };
}

export function decrypt(payload, pin) {
  const key = deriveKey(pin);
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(payload.iv, "hex")
  );

  decipher.setAuthTag(Buffer.from(payload.tag, "hex"));

  return decipher.update(Buffer.from(payload.data, "hex"), null, "utf8") + decipher.final("utf8");
}

