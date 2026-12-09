import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { detectPackageManager } from "../src/utils/packagemanager.js";

describe("detectPackageManager", () => {
  it("should detect pnpm", () => {
    assert.equal(
      detectPackageManager("pnpm/9.12.0 npm/? node/v22.11.0 linux x64"),
      "pnpm"
    );
  });

  it("should detect yarn", () => {
    assert.equal(
      detectPackageManager("yarn/1.22.22 npm/? node/v22.11.0 linux x64"),
      "yarn"
    );
  });

  it("should detect bun", () => {
    assert.equal(
      detectPackageManager("bun/1.1.30 npm/? node/v22.11.0 linux x64"),
      "bun"
    );
  });

  it("should detect npm", () => {
    assert.equal(
      detectPackageManager("npm/10.9.0 node/v22.11.0 linux x64"),
      "npm"
    );
  });

  it("should fall back to npm for an unknown user agent", () => {
    assert.equal(
      detectPackageManager("deno/2.0.0 node/v22.11.0 linux x64"),
      "npm"
    );
  });

  // "" (not undefined) so the default parameter doesn't read the real env var
  it("should fall back to npm when there is no user agent", () => {
    assert.equal(detectPackageManager(""), "npm");
  });
});
