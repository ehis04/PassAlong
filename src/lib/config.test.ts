import { afterEach, describe, expect, it } from "vitest";
import { getAppName } from "./config";

describe("getAppName", () => {
  const original = process.env.NEXT_PUBLIC_APP_NAME;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.NEXT_PUBLIC_APP_NAME;
    } else {
      process.env.NEXT_PUBLIC_APP_NAME = original;
    }
  });

  it("returns the default name when unset", () => {
    delete process.env.NEXT_PUBLIC_APP_NAME;
    expect(getAppName()).toBe("PassAlong");
  });

  it("returns the configured name when set", () => {
    process.env.NEXT_PUBLIC_APP_NAME = "KindShare";
    expect(getAppName()).toBe("KindShare");
  });
});
