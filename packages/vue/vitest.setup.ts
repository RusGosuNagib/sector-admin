import { afterEach } from "vitest";
import { enableAutoUnmount } from "@vue/test-utils";

// Unmount components attached to the DOM after every test so Teleport
// targets and event listeners never leak between tests.
enableAutoUnmount(afterEach);
