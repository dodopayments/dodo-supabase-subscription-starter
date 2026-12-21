import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { metadataString } from "./metadata";

describe("metadataString", () => {
  it("returns string values", () => {
    assert.equal(
      metadataString({ features: '["A","B"]' }, "features"),
      '["A","B"]',
    );
  });

  it("returns undefined for number values", () => {
    assert.equal(metadataString({ features: 3 }, "features"), undefined);
  });

  it("returns undefined for boolean values", () => {
    assert.equal(metadataString({ features: true }, "features"), undefined);
    assert.equal(metadataString({ features: false }, "features"), undefined);
  });

  it("returns undefined for missing keys and missing metadata", () => {
    assert.equal(metadataString({}, "features"), undefined);
    assert.equal(metadataString(undefined, "features"), undefined);
    assert.equal(metadataString(null, "features"), undefined);
  });
});
