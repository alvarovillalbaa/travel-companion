import type { Picture } from '../../packages/domain/field.ts'

// Decode locally, bake in orientation and discard EXIF/GPS rather than retaining the original.
export async function reducePhoto(file: File | string): Promise<Picture> {
  const image = new Image()
  if (typeof file === 'string') {
    if (file.length > 24_000_000 || !/^data:image\/(?:jpeg|png|webp);base64,/.test(file))
      throw Error('Formato de las gafas no reconocido.')
    image.src = file
  } else {
    if (file.size > 18_000_000 || !['image/jpeg', 'image/webp', 'image/png'].includes(file.type))
      throw Error('Elige una imagen JPG, PNG o WebP de hasta 18 MB.')
    image.src = URL.createObjectURL(file)
  }
  try {
    await image.decode()
    if (!image.width || !image.height || image.width * image.height > 50_000_000)
      throw Error('Resolución excesiva.')
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 960 / Math.max(image.width, image.height))
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const jpeg = canvas.toDataURL('image/jpeg', 0.78)
    const grid = document.createElement('canvas')
    grid.width = grid.height = 8
    const sample = grid.getContext('2d')!
    sample.imageSmoothingQuality = 'high'
    sample.drawImage(canvas, 0, 0, 8, 8)
    const signature = Array.from(sample.getImageData(0, 0, 8, 8).data).filter((_, n) => n % 4 !== 3)
    return { jpeg, signature }
  } finally {
    if (typeof file !== 'string') URL.revokeObjectURL(image.src)
  }
}
