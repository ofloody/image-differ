import { cn } from "@/lib/utils"
import { type ImageInfo } from "@/lib/loadImage"

interface MetadataTableProps {
  left: ImageInfo | null
  right: ImageInfo | null
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function aspectRatio(w: number, h: number): string {
  function gcd(a: number, b: number): number {
    return b === 0 ? a : gcd(b, a % b)
  }
  const d = gcd(w, h)
  return `${w / d}:${h / d}`
}

interface Row {
  label: string
  leftVal: string
  rightVal: string
}

function buildRows(left: ImageInfo | null, right: ImageInfo | null): Row[] {
  return [
    {
      label: "File name",
      leftVal: left?.file.name ?? "—",
      rightVal: right?.file.name ?? "—",
    },
    {
      label: "Type",
      leftVal: left?.file.type || "—",
      rightVal: right?.file.type || "—",
    },
    {
      label: "File size",
      leftVal: left ? formatBytes(left.file.size) : "—",
      rightVal: right ? formatBytes(right.file.size) : "—",
    },
    {
      label: "Dimensions",
      leftVal: left ? `${left.width} × ${left.height}` : "—",
      rightVal: right ? `${right.width} × ${right.height}` : "—",
    },
    {
      label: "Aspect ratio",
      leftVal: left ? aspectRatio(left.width, left.height) : "—",
      rightVal: right ? aspectRatio(right.width, right.height) : "—",
    },
  ]
}

export function MetadataTable({ left, right }: MetadataTableProps) {
  const rows = buildRows(left, right)

  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="px-4 py-2 text-left font-medium text-muted-foreground w-1/4">Field</th>
            <th className="px-4 py-2 text-left font-medium w-[37.5%]">Image A</th>
            <th className="px-4 py-2 text-left font-medium w-[37.5%]">Image B</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const mismatch =
              left !== null &&
              right !== null &&
              row.leftVal !== "—" &&
              row.rightVal !== "—" &&
              row.leftVal !== row.rightVal
            return (
              <tr key={row.label} className={cn("border-b last:border-0", i % 2 === 1 && "bg-muted/20")}>
                <td className="px-4 py-2 text-muted-foreground font-medium">{row.label}</td>
                <td
                  className={cn(
                    "px-4 py-2 font-mono text-xs",
                    mismatch && "text-amber-600 dark:text-amber-400",
                  )}
                >
                  {row.leftVal}
                </td>
                <td
                  className={cn(
                    "px-4 py-2 font-mono text-xs",
                    mismatch && "text-amber-600 dark:text-amber-400",
                  )}
                >
                  {row.rightVal}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
