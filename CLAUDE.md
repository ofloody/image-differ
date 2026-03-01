# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun dev       # Dev server with HMR at http://localhost:3000
bun start     # Production server
bun build     # Bundle for production
bun test      # Run tests
```

## Architecture

This is a fully client-side image diffing tool. The Bun server (`src/index.ts`) only serves the React SPA — all image loading and pixel comparison logic runs in the browser.

**Data flow:**
1. `ImageDropZone` accepts a file → calls `loadImageInfo()` from `src/lib/loadImage.ts`
2. `loadImageInfo` draws the image to an offscreen canvas and extracts raw `ImageData`
3. `App` holds `leftImage` / `rightImage` state (typed as `ImageInfo`)
4. On compare, `App` pads both images to union dimensions, runs `pixelmatch`, renders the diff to a canvas, and extracts a data URL
5. `DiffViewer` displays Image A / Diff / Image B side-by-side with a color-coded pixel count summary
6. `MetadataTable` shows file metadata side-by-side, highlighting mismatches in amber

**Key type:** `ImageInfo` (from `src/lib/loadImage.ts`) — carries `file`, `url`, `width`, `height`, and `imageData` (raw RGBA pixels).

**Path alias:** `@/` maps to `src/`.

**UI components:** shadcn/ui components live in `src/components/ui/`. Use `Bun.serve()` for any new API routes — don't add Express.
