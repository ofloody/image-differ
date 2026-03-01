import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ImageDropZone } from "@/components/ImageDropZone"
import { MetadataTable } from "@/components/MetadataTable"
import { DiffViewer } from "@/components/DiffViewer"
import { type ImageInfo } from "@/lib/loadImage"
import "./index.css"

interface DiffResult {
  dataUrl: string
  numDiffPixels: number
  totalPixels: number
}

export function App() {
  const [leftImage, setLeftImage] = useState<ImageInfo | null>(null)
  const [rightImage, setRightImage] = useState<ImageInfo | null>(null)
  const [diffResult, setDiffResult] = useState<DiffResult | null>(null)
  const [comparing, setComparing] = useState(false)

  function handleImageLoad(side: "left" | "right", info: ImageInfo) {
    if (side === "left") setLeftImage(info)
    else setRightImage(info)
    // Reset diff when either image changes
    setDiffResult(null)
  }

  async function handleCompare() {
    if (!leftImage || !rightImage) return
    setComparing(true)
    setDiffResult(null)

    // Run on next tick so UI can update to show "Comparing…"
    await new Promise((r) => setTimeout(r, 0))

    try {
      const { blob, numDiffPixels, totalPixels } = await new Promise<{
        blob: Blob
        numDiffPixels: number
        totalPixels: number
      }>((resolve, reject) => {
        const worker = new Worker("/diff-worker.js")
        worker.onmessage = (e) => { resolve(e.data); worker.terminate() }
        worker.onerror = (e) => { reject(new Error(e.message)); worker.terminate() }
        worker.postMessage({ leftFile: leftImage.file, rightFile: rightImage.file })
      })

      setDiffResult({
        dataUrl: URL.createObjectURL(blob),
        numDiffPixels,
        totalPixels,
      })
    } finally {
      setComparing(false)
    }
  }

  const bothLoaded = leftImage !== null && rightImage !== null

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-8 py-10 flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Image Diff</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Compare two images by metadata and pixel values
          </p>
        </div>

        {/* Drop zones */}
        <div className="flex gap-4">
          <ImageDropZone
            label="Image A"
            image={leftImage}
            onImageLoad={(info) => handleImageLoad("left", info)}
          />
          <ImageDropZone
            label="Image B"
            image={rightImage}
            onImageLoad={(info) => handleImageLoad("right", info)}
          />
        </div>

        {/* Metadata table */}
        {(leftImage || rightImage) && (
          <MetadataTable left={leftImage} right={rightImage} />
        )}

        {/* Compare button */}
        <div className="flex justify-center">
          <Button
            size="lg"
            disabled={!bothLoaded || comparing}
            onClick={handleCompare}
          >
            {comparing ? "Comparing…" : "Compare Pixels"}
          </Button>
        </div>

        {/* Diff result */}
        {diffResult && leftImage && rightImage && (
          <DiffViewer
            left={leftImage}
            right={rightImage}
            diffDataUrl={diffResult.dataUrl}
            numDiffPixels={diffResult.numDiffPixels}
            totalPixels={diffResult.totalPixels}
          />
        )}
      </div>
    </div>
  )
}

export default App
