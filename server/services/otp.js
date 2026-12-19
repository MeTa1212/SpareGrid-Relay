import { secret } from "../db/connection.js";
import { createHmac } from "node:crypto";
export function otp(j) {
  return String(
    100000 +
      (createHmac("sha256", secret).update(j.nonce).digest().readUInt32BE() %
        900000),
  );
}
