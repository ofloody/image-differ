import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { type ImageInfo } from "@/lib/loadImage"

interface DiffViewerProps {
  left: ImageInfo
  right: ImageInfo
  diffDataUrl: string
  numDiffPixels: number
  totalPixels: number
}

export function DiffViewer({ left, right, diffDataUrl, numDiffPixels, totalPixels }: DiffViewerProps) {
  const percentage = totalPixels > 0 ? ((numDiffPixels / totalPixels) * 100).toFixed(2) : "0.00"
  const pct = parseFloat(percentage)

  function handleDownload() {
    const a = document.createElement("a")
    a.href = diffDataUrl
    a.download = "diff.png"
    a.click()
  }

  const panels = [
    { title: "Image A", src: left.url, bg: "" },
    { title: "Diff", src: diffDataUrl, bg: "bg-black" },
    { title: "Image B", src: right.url, bg: "" },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-4">
        {panels.map((panel) => (
          <Card key={panel.title} className="overflow-hidden">
            <CardHeader className="py-3 px-4 border-b">
              <CardTitle className="text-sm">{panel.title}</CardTitle>
            </CardHeader>
            <CardContent className={cn("p-0 flex items-center justify-center min-h-40", panel.bg)}>
              <img
                src={panel.src}
                alt={panel.title}
                className="max-h-80 max-w-full object-contain"
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-center">
        <Button variant="outline" size="sm" onClick={handleDownload}>
          Download Diff Image
        </Button>
      </div>

      <div
        className={cn(
          "rounded-lg px-4 py-3 text-sm font-medium text-center border",
          pct === 0
            ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-800"
            : pct < 5
              ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800"
              : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800",
        )}
      >
        {numDiffPixels.toLocaleString()} pixels different ({percentage}%)
      </div>
    </div>
  )
}
