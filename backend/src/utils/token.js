import crypto from "crypto";

const signToken = (value) => {
  return crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(value)
    .digest("base64url");
};

// Create authentication token
export const createToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" })
  ).toString("base64url");

  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24
    })
  ).toString("base64url");

  const signature = signToken(`${header}.${payload}`);

  return `${header}.${payload}.${signature}`;
};

// Verify authentication token
export const verifyToken = (token) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const parts = token.split(".");

  if (parts.length !== 3) {
    throw new Error("Invalid token");
  }

  const [header, payload, signature] = parts;

  const headerObject = JSON.parse(
    Buffer.from(header, "base64url").toString("utf8")
  );

  const payloadObject = JSON.parse(
    Buffer.from(payload, "base64url").toString("utf8")
  );

  if (headerObject.alg !== "HS256") {
    throw new Error("Invalid token algorithm");
  }

  const expectedSignature = signToken(`${header}.${payload}`);

  if (
    signature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    )
  ) {
    throw new Error("Invalid token signature");
  }

  if (
    !Number.isInteger(payloadObject.id) ||
    payloadObject.id <= 0 ||
    !Number.isInteger(payloadObject.exp) ||
    payloadObject.exp * 1000 <= Date.now()
  ) {
    throw new Error("Invalid or expired token");
  }

  return payloadObject;
};