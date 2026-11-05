# Phase 2 Context: Design System & Video Enhancements

## Decisions Locked
- **Design System Principle**: `design/deckmap.py` remains the single source of truth for visual tokens, typography, satellite treatment, layers, chrome, and watermark.
- **Non-Regression Contract**: Any change to `deckmap.py` requires re-rendering all frames and confirming MAE 0 and identical md5 hashes.
- **Scope**: Reusable layout presets and verification consistency across portrait and landscape video outputs.
