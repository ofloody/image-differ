import { useRef, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { type ImageInfo, loadImageInfo } from "@/lib/loadImage"

interface ImageDropZoneProps {
  label: string
  image: ImageInfo | null
  onImageLoad: (info: ImageInfo) => void
}

export function ImageDropZone({ label, image, onImageLoad }: ImageDropZoneProps) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) return
    const info = await loadImageInfo(file)
    onImageLoad(info)
  }

  function onDragOver(e: React.DragEvent) {
    e.preventDefault()
    setDragging(true)
  }

  function onDragLeave() {
    setDragging(false)
  }

  async function onDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) await handleFile(file)
  }

  async function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) await handleFile(file)
    // Reset so same file can be re-selected
    e.target.value = ""
  }

  return (
    <div className="flex flex-col gap-2 flex-1">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <Card
        className={cn(
          "cursor-pointer border-2 border-dashed transition-colors min-h-48 flex items-center justify-center",
          dragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-accent/30",
        )}
        onClick={() => inputRef.current?.click()}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <CardContent className="flex flex-col items-center justify-center gap-3 p-4 w-full h-full">
          {image ? (
            <>
              <img
                src={image.url}
                alt={image.file.name}
                className="max-h-48 max-w-full object-contain rounded"
              />
              <p className="text-xs text-muted-foreground truncate max-w-full px-2">
                {image.file.name}
              </p>
            </>
          ) : (
            <>
              <div className="text-4xl text-muted-foreground/40">⬆</div>
              <p className="text-sm text-muted-foreground text-center">
                Drop an image here or click to browse
              </p>
              <p className="text-xs text-muted-foreground/60">PNG, JPG, WebP, GIF…</p>
            </>
          )}
        </CardContent>
      </Card>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onInputChange}
      />
    </div>
  )
}
