const MAX_SIZE = 1200

// Shrinks a photo in the browser before upload. The host rejects requests over
// about 4.5 MB, which a handful of phone photos exceeds, and the backend stores
// images at 800px anyway, so nothing visible is lost.
export const resizeImage = async (file) => {
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(`${file.name} can't be read. Please use a JPG, PNG or WebP photo.`)
  }

  const scale = Math.min(1, MAX_SIZE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))

  const context = canvas.getContext('2d')
  // JPEG has no transparency; without this, cut-outs would turn black
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
  if (!blob) throw new Error(`${file.name} could not be processed.`)
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })
}
