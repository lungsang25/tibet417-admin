import React, { useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { backendUrl } from '../App'
import PhotoPicker from './PhotoPicker'

// Add, remove and reorder the photos of an existing product
const PhotoEditor = ({ product, token, onSaved, onClose }) => {

  const [photos, setPhotos] = useState(() => product.image.map((url, index) => ({ key: `${index}-${url}`, url })))
  const [processing, setProcessing] = useState(false)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    try {

      const formData = new FormData()
      const files = photos.filter((photo) => photo.file)
      formData.append('id', product._id)
      formData.append('order', JSON.stringify(photos.map((photo) => photo.file ? `new:${files.indexOf(photo)}` : photo.url)))
      files.forEach((photo) => formData.append('images', photo.file))

      const response = await axios.post(backendUrl + '/api/product/images', formData, { headers: { token } })

      if (response.data.success) {
        files.forEach((photo) => URL.revokeObjectURL(photo.url))
        toast.success(response.data.message)
        onSaved(response.data.image)
      } else {
        toast.error(response.data.message)
        setSaving(false)
      }

    } catch (error) {
      console.log(error)
      toast.error(error.message)
      setSaving(false)
    }
  }

  return (
    <div className='p-3 border border-t-0 bg-white'>
      <PhotoPicker photos={photos} setPhotos={setPhotos} onBusyChange={setProcessing} disabled={saving} />
      <div className='flex gap-2 mt-3'>
        <button type='button' onClick={save} disabled={saving || processing || photos.length === 0} className='px-4 py-2 text-sm bg-black text-white disabled:opacity-50'>
          {saving ? 'Saving…' : 'Save photos'}
        </button>
        <button type='button' onClick={onClose} disabled={saving} className='px-4 py-2 text-sm border'>Cancel</button>
      </div>
    </div>
  )
}

export default PhotoEditor
