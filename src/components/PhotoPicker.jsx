import React, { useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'
import { resizeImage } from '../utils/resizeImage'
import { getOptimizedImage } from '../utils/imageUtils'

// Keep in sync with MAX_PRODUCT_IMAGES in the backend
export const MAX_PHOTOS = 10

// photos: [{ key, url }] for photos already on the product, or
// [{ key, url, file }] for new ones, where url is a local preview.
const PhotoPicker = ({ photos, setPhotos, onBusyChange, disabled = false }) => {

  const inputRef = useRef(null)
  const [processing, setProcessing] = useState(false)
  const locked = disabled || processing

  const addFiles = async (e) => {
    const selected = Array.from(e.target.files)
    e.target.value = ''
    const files = selected.slice(0, MAX_PHOTOS - photos.length)
    if (files.length < selected.length) {
      toast.error(`A product can have at most ${MAX_PHOTOS} photos`)
    }
    if (files.length === 0) return

    setProcessing(true)
    onBusyChange?.(true)
    const added = []
    // One at a time: decoding ten phone photos at once can exhaust memory
    for (const original of files) {
      try {
        const file = await resizeImage(original)
        const url = URL.createObjectURL(file)
        added.push({ key: url, url, file })
      } catch (error) {
        toast.error(error.message)
      }
    }
    setPhotos((prev) => [...prev, ...added])
    setProcessing(false)
    onBusyChange?.(false)
  }

  const remove = (photo) => {
    if (photo.file) URL.revokeObjectURL(photo.url)
    setPhotos((prev) => prev.filter((p) => p.key !== photo.key))
  }

  const move = (index, delta) => {
    setPhotos((prev) => {
      const next = [...prev]
      ;[next[index], next[index + delta]] = [next[index + delta], next[index]]
      return next
    })
  }

  return (
    <div>
      <div className='flex flex-wrap gap-3'>
        {photos.map((photo, index) => (
          <div key={photo.key} className='w-24'>
            <div className='relative'>
              <img className='w-24 h-28 object-cover border bg-white' src={photo.file ? photo.url : getOptimizedImage(photo.url, { width: 200, height: 240 })} alt={`Photo ${index + 1}`} />
              {index === 0 && <span className='absolute bottom-0 left-0 bg-black text-white text-xs px-1.5 py-0.5'>Main</span>}
              <button type='button' disabled={locked} onClick={() => remove(photo)} aria-label={`Remove photo ${index + 1}`} className='absolute top-0 right-0 bg-white border w-7 h-7 text-sm disabled:opacity-40'>✕</button>
            </div>
            <div className='flex mt-1'>
              <button type='button' disabled={locked || index === 0} onClick={() => move(index, -1)} aria-label={`Move photo ${index + 1} earlier`} className='flex-1 border bg-white disabled:opacity-30'>‹</button>
              <button type='button' disabled={locked || index === photos.length - 1} onClick={() => move(index, 1)} aria-label={`Move photo ${index + 1} later`} className='flex-1 border bg-white disabled:opacity-30'>›</button>
            </div>
          </div>
        ))}
        {photos.length < MAX_PHOTOS && (
          <button type='button' disabled={locked} onClick={() => inputRef.current.click()} aria-label='Add photos' className='w-24 h-28 flex items-center justify-center disabled:opacity-40'>
            <img className='w-24' src={assets.upload_area} alt='' />
          </button>
        )}
      </div>
      <input ref={inputRef} onChange={addFiles} type='file' accept='image/*' multiple hidden />
      <p className='mt-1 text-xs text-gray-400'>
        {processing ? 'Preparing photos…' : `${photos.length} / ${MAX_PHOTOS} photos. The first one is the main photo.`}
      </p>
    </div>
  )
}

export default PhotoPicker
