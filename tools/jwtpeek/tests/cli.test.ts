import { expect, test } from "bun:test";
import { createHmac } from "node:crypto";

const run = (...args: string[]) => {
  const p = Bun.spawnSync(["bun", "run", "src/cli.ts", ...args]);
  return { code: p.exitCode, out: p.stdout.toString(), err: p.stderr.toString() };
};

function token(exp?: number): string {
  const b64 = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const h = b64({ alg: "HS256", typ: "JWT" });
  const p = b64(exp === undefined ? { sub: "42" } : { sub: "42", exp });
  const sig = createHmac("sha256", "s3cret").update(`${h}.${p}`).digest("base64url");
  return `${h}.${p}.${sig}`;
}

test("--verify without a secret is a usage error, not a silent skip", () => {
  const r = run(token(), "--verify");
  expect(r.code).toBe(2);
  expect(r.err).toContain("--verify requires a secret");
  expect(r.out).not.toContain("Signature");
});

test("--verify rejects a known flag as the missing secret", () => {
  const r = run(token(), "--verify", "--json");
  expect(r.code).toBe(2);
  expect(r.err).toContain("--verify requires a secret");
});

test("--verify with the right secret succeeds and a wrong one exits 1", () => {
  const t = token();
  const valid = run(t, "--verify", "s3cret");
  expect(valid.code).toBe(0);
  expect(valid.out).toContain("VALID");

  const invalid = run(t, "--verify", "wrong");
  expect(invalid.code).toBe(1);
  expect(invalid.out).toContain("INVALID");
});
