import { v2 as cloudinary } from 'cloudinary'
import { Storage } from '@google-cloud/storage'
import path from 'path'

import { ENV } from '../../config/index.js'

class UploadService {
  constructor() {
    cloudinary.config({
      cloud_name: ENV.CLOUD_NAME,
      api_key: ENV.CLOUD_API_KEY,
      api_secret: ENV.CLOUD_API_SECRET,
    })

    this.storage = new Storage({
      projectId: ENV.GCLOUD_PROJECT_ID,
      keyFilename: path.resolve('src/config/gcs.json'),
    })

    this.bucket = this.storage.bucket(ENV.GCLOUD_BUCKET_NAME)
  }

  async uploadFileToCloudinary(filePath) {
    try {
      const result = await cloudinary.uploader.upload(filePath)
      return result.secure_url
    } catch (error) {
      console.error('Cloudinary Upload Error:', error)
      throw new Error('Failed to upload to Cloudinary')
    }
  }

  async uploadFileToGCS(file) {
    try {
      const fileName = `${Date.now()}_${file.originalname}`
      const blob = this.bucket.file(fileName)

      const blobStream = blob.createWriteStream({
        resumable: false,
        contentType: file.mimetype,
      })

      return new Promise((resolve, reject) => {
        blobStream.on('error', (err) => {
          console.error('GCS Upload Error:', err)
          reject(new Error('Failed to upload to GCS'))
        })

        blobStream.on('finish', async () => {
          try {
            await blob.makePublic()
            const publicUrl = `https://storage.googleapis.com/${this.bucket.name}/${blob.name}`
            resolve(publicUrl)
          } catch (err) {
            console.error('Make Public Error:', err)
            reject(new Error('Upload succeeded but failed to make file public'))
          }
        })

        blobStream.end(file.buffer)
      })
    } catch (error) {
      throw new Error('Unexpected error during GCS upload')
    }
  }
}

export default UploadService
