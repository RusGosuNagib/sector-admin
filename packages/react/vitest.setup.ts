import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Vitest runs without `globals`, so @testing-library/react's automatic
// cleanup does not engage — unmount after every test to keep the DOM
// (and portals into document.body) clean.
afterEach(() => {
  cleanup();
});
