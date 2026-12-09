import { describe, expect, it } from "vitest";
import {
  callHandler,
  classNames,
  clamp,
  createId,
  isBrowser,
  resolveControlled,
} from "./utils.js";

describe("classNames", () => {
  it("joins truthy class names", () => {
    expect(classNames("btn", false, "btn--primary", undefined, "is-active")).toBe(
      "btn btn--primary is-active"
    );
  });

  it("returns empty string when nothing is truthy", () => {
    expect(classNames(false, undefined, null)).toBe("");
  });
});

describe("clamp", () => {
  it("clamps into range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(42, 0, 10)).toBe(10);
  });
});

describe("createId", () => {
  it("produces unique prefixed ids", () => {
    const a = createId("modal");
    const b = createId("modal");
    expect(a).not.toBe(b);
    expect(a.startsWith("modal-")).toBe(true);
  });
});

describe("resolveControlled", () => {
  it("prefers the controlled value when provided", () => {
    expect(resolveControlled("b", "a")).toEqual({ controlled: true, value: "b" });
  });

  it("falls back to the internal value", () => {
    expect(resolveControlled(undefined, "a")).toEqual({ controlled: false, value: "a" });
  });
});

describe("callHandler", () => {
  it("invokes the handler with arguments", () => {
    const calls: number[] = [];
    callHandler((n: number) => calls.push(n), 7);
    expect(calls).toEqual([7]);
  });

  it("is a no-op without a handler", () => {
    expect(() => callHandler(undefined)).not.toThrow();
  });
});

describe("isBrowser", () => {
  it("is true in jsdom environments", () => {
    expect(isBrowser()).toBe(true);
  });
});