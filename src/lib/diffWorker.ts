import pixelmatch from "pixelmatch"

async function fileToPixels(file: File): Promise<{ data: Uint8ClampedArray; width: number; height: number }> {
  const bitmap = await createImageBitmap(file)
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  return { data: imageData.data, width: canvas.width, height: canvas.height }
}

function pad(data: Uint8ClampedArray, srcW: number, srcH: number, dstW: number, dstH: number): Uint8ClampedArray {
  if (srcW === dstW && srcH === dstH) return data
  const canvas = new OffscreenCanvas(dstW, dstH)
  const ctx = canvas.getContext("2d")!
  ctx.putImageData(new ImageData(data, srcW, srcH), 0, 0)
  return ctx.getImageData(0, 0, dstW, dstH).data
}

self.onmessage = async (e: MessageEvent) => {
  const { leftFile, rightFile } = e.data

  const [left, right] = await Promise.all([fileToPixels(leftFile), fileToPixels(rightFile)])

  const maxW = Math.max(left.width, right.width)
  const maxH = Math.max(left.height, right.height)

  const leftPadded = pad(left.data, left.width, left.height, maxW, maxH)
  const rightPadded = pad(right.data, right.width, right.height, maxW, maxH)
  const diffData = new Uint8ClampedArray(maxW * maxH * 4)

  // Use diffMask so diff pixels get alpha=255, matching pixels stay transparent
  const numDiffPixels = pixelmatch(leftPadded, rightPadded, diffData, maxW, maxH, {
    threshold: 0.1,
    includeAA: false,
    diffMask: true,
  })

  // Recolor: for each diff pixel, find the channel with the largest delta
  // and color it with that channel, intensity proportional to the delta
  const totalPixels = maxW * maxH
  for (let i = 0; i < totalPixels; i++) {
    const pos = i * 4
    if (diffData[pos + 3] === 0) continue // not a diff pixel

    const dR = Math.abs(leftPadded[pos] - rightPadded[pos])
    const dG = Math.abs(leftPadded[pos + 1] - rightPadded[pos + 1])
    const dB = Math.abs(leftPadded[pos + 2] - rightPadded[pos + 2])

    // Intensity: scale so even small differences are visible (min 80)
    const maxDelta = Math.max(dR, dG, dB, 1)
    const intensity = Math.round(80 + (175 * maxDelta) / 255)

    if (dR >= dG && dR >= dB) {
      diffData[pos] = intensity; diffData[pos + 1] = 0; diffData[pos + 2] = 0
    } else if (dG >= dR && dG >= dB) {
      diffData[pos] = 0; diffData[pos + 1] = intensity; diffData[pos + 2] = 0
    } else {
      diffData[pos] = 0; diffData[pos + 1] = 0; diffData[pos + 2] = intensity
    }
    diffData[pos + 3] = 255
  }

  const diffCanvas = new OffscreenCanvas(maxW, maxH)
  const diffCtx = diffCanvas.getContext("2d")!
  diffCtx.putImageData(new ImageData(diffData, maxW, maxH), 0, 0)

  const blob = await diffCanvas.convertToBlob({ type: "image/png" })
  self.postMessage({ blob, numDiffPixels, totalPixels: maxW * maxH })
}
