# @sector-ui/core

Framework-agnostic contracts and utilities shared by all Sector UI adapters
(React, Vue, Svelte). No UI runtime dependencies.

## Exports

- **Types:** `ComponentSize`, `ComponentVariant`, `AccentColor`,
  `ThemeMode`, `StatusTone`, `SectorBaseProps`, `ItemDescriptor`,
  `TrendDirection`, `SectorLocale`, `ControlledValue`
- **Utils:** `classNames`, `clamp`, `createId`, `resolveControlled`,
  `isHandler`, `callHandler`, `isBrowser`

## Purpose

The library principle (spec §2.1): one design system, native APIs per
framework. Everything that does not depend on a UI runtime lives here and
is reused by every adapter — components keep identical contracts while
using idiomatic React props, Vue emits or Svelte mechanisms.