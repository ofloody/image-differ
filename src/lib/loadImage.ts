export interface ImageInfo {
  file: File
  url: string
  width: number
  height: number
}

export async function loadImageInfo(file: File): Promise<ImageInfo> {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.src = url
  await new Promise<void>((res, rej) => {
    img.onload = () => res()
    img.onerror = () => rej(new Error(`Failed to load image: ${file.name}`))
  })
  return { file, url, width: img.naturalWidth, height: img.naturalHeight }
}
