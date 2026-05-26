# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-05-26

### Changed

- Republished via CI. 0.1.0 was published from a local CLI after the tag-run publish step failed on an outdated NPM_TOKEN; the artifact bytes were deterministic-identical but the CI provenance was missing. 0.1.0 deprecated. No source changes.

## [0.1.0] - 2026-05-26

### Added

- `vgrid check`; scan files against 8px-grid policy; exit 0/1/2.
- `vgrid preflight`; strict mode, fails on any violation or repeat candidate.
- `vgrid telemetry`; aggregate class usage to deterministic JSON.
- `vgrid map`; print active policy map.
- `vpx` alias; identical to `vgrid`.
- `GridPolicySchema`; Zod schema for `vgrid.config.json`; strict validation with actionable errors.
- 8px-grid detection; flags all spacing utilities with non-8px-multiple values across padding, margin, gap, inset, width, height, space-x/y families.
- Raw palette detection; flags `bg-*-NNN`, `text-*-NNN`, `border-*-NNN`, `ring-*-NNN` and equivalents.
- `fourPxAllowed` and `paletteAllowedTokens` whitelists.
- Repeat candidate detection with configurable threshold.
- Responsive/state variant support; `hover:p-1`, `md:p-1` inherit whitelist from base class.
- Deterministic output; stable sort on all reports and telemetry JSON.
- Programmatic API via `@booga/vgrid` package exports.
