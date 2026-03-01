# TIFF Support Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add cross-browser TIFF decoding so TIFF files work the same as PNG/JPG in the image diff tool.

**Architecture:** Detect TIFF files by MIME type or extension in `loadImageInfo`, decode with `utif` to get raw RGBA pixel data, paint onto a canvas, and return the same `ImageInfo` shape as all other formats. All other formats remain unchanged.

**Tech Stack:** `utif` npm package, existing canvas-based image pipeline

---

### Task 1: Install utif

**Files:**
- Modify: `package.json` (via bun install)

**Step 1: Install the package**

```bash
cd /Users/oliviafloody/Projects/image-diff
bun add utif
```

Expected: `utif` appears in `package.json` dependencies and `bun.lock` is updated.

**Step 2: Commit**

```bash
git add package.json bun.lock
git commit -m "feat: add utif for TIFF decoding"
```

---

### Task 2: Add TIFF decoding to loadImageInfo

**Files:**
- Modify: `src/lib/loadImage.ts`

**Step 1: Write the updated loadImageInfo**

Replace the contents of `src/lib/loadImage.ts` with:

```ts
import * as UTIF from "utif"

export interface ImageInfo {
  file: File
  url: string
  width: number
  height: number
  imageData: ImageData
}

function isTiff(file: File): boolean {
  return (
    file.type === "image/tiff" ||
    file.name.toLowerCase().endsWith(".tif") ||
    file.name.toLowerCase().endsWith(".tiff")
  )
}

async function loadTiff(file: File): Promise<ImageInfo> {
  const arrayBuffer = await file.arrayBuffer()
  const ifds = UTIF.decode(arrayBuffer)
  UTIF.decodeImage(arrayBuffer, ifds[0])
  const { width, height } = ifds[0]
  const rgba = UTIF.toRGBA8(ifds[0])

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")!
  const imageData = new ImageData(new Uint8ClampedArray(rgba.buffer), width, height)
  ctx.putImageData(imageData, 0, 0)

  const url = canvas.toDataURL()
  return { file, url, width, height, imageData }
}

export async function loadImageInfo(file: File): Promise<ImageInfo> {
  if (isTiff(file)) return loadTiff(file)

  const url = URL.createObjectURL(file)
  const img = new Image()
  img.src = url
  await new Promise<void>((res, rej) => {
    img.onload = () => res()
    img.onerror = () => rej(new Error(`Failed to load image: ${file.name}`))
  })
  const canvas = document.createElement("canvas")
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(img, 0, 0)
  const imageData = ctx.getImageData(0, 0, img.naturalWidth, img.naturalHeight)
  return { file, url, width: img.naturalWidth, height: img.naturalHeight, imageData }
}
```

**Step 2: Verify the dev server still compiles**

```bash
bun dev
```

Expected: Server starts with no TypeScript errors. Check browser console for errors.

**Step 3: Manual test — load a TIFF file**

Open the app, drag a `.tif` or `.tiff` file onto either drop zone. Expected:
- Image preview appears in the drop zone
- Metadata table shows correct dimensions and file info
- Pixel compare works when a second image (any format) is loaded

**Step 4: Commit**

```bash
git add src/lib/loadImage.ts
git commit -m "feat: support TIFF files via utif decoder"
```

---

### Task 3: Show error when image fails to load (optional hardening)

Currently, if `loadImageInfo` throws (e.g. corrupt file), the error is swallowed silently in `handleFile`. Add a visible error state.

**Files:**
- Modify: `src/components/ImageDropZone.tsx`

**Step 1: Add error state and display**

In `ImageDropZone`, add `const [error, setError] = useState<string | null>(null)` and wrap `handleFile` in try/catch:

```tsx
const [error, setError] = useState<string | null>(null)

async function handleFile(file: File) {
  if (!file.type.startsWith("image/") && !isTiffFile(file)) return
  setError(null)
  try {
    const info = await loadImageInfo(file)
    onImageLoad(info)
  } catch (e) {
    setError(e instanceof Error ? e.message : "Failed to load image")
  }
}
```

Add a helper at top of file:
```ts
function isTiffFile(file: File) {
  return file.name.toLowerCase().endsWith(".tif") || file.name.toLowerCase().endsWith(".tiff")
}
```

Render the error below the Card:
```tsx
{error && (
  <p className="text-xs text-red-500">{error}</p>
)}
```

**Step 2: Verify in browser**

Load a corrupt or unsupported file — error message should appear below the drop zone.

**Step 3: Commit**

```bash
git add src/components/ImageDropZone.tsx
git commit -m "feat: show error message when image fails to load"
```
