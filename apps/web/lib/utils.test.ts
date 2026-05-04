import { describe, expect, it } from "vitest";
import { cn, formatDateTime } from "./utils";

describe("cn", () => {
  it("merges conditional and conflicting Tailwind classes", () => {
    expect(cn("px-2", false && "hidden", "px-4")).toBe("px-4");
  });
});

describe("formatDateTime", () => {
  it("formats timestamps without locale-dependent output", () => {
    expect(formatDateTime("2026-05-04T09:08:07Z")).toMatch(
      /^\d{2}-\d{2}-2026 \d{2}:08:07$/
    );
  });
});
