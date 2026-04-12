import * as matchers from "@testing-library/jest-dom/matchers";
import { cleanup } from "@testing-library/react";
import { afterEach, expect, vi } from "vitest";

expect.extend(matchers);

afterEach(() => {
  cleanup();
});

// Suppress console output during tests (use DEBUG=1 to enable)
if (!process.env["DEBUG"]) {
  for (const method of ["log", "warn", "error"] as const) {
    vi.spyOn(console, method).mockImplementation(() => {});
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });
}
