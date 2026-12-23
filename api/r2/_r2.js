import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export function getR2() {
  const keys = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET_NAME', 'R2_PUBLIC_URL']
  const missing = keys.filter((key) => !process.env[key])
  if (missing.length) throw new Error(`Missing R2 environment variables: ${missing.join(', ')}`)
  return {
    bucket: process.env.R2_BUCKET_NAME,
    publicUrl: process.env.R2_PUBLIC_URL.replace(/\/$/, ''),
    client: new S3Client({ region: 'auto', endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } }),
  }
}

export function safeKey(value) {
  if (typeof value !== 'string' || value.length < 1 || value.length > 240 || value.startsWith('/') || value.includes('..') || !/^[a-zA-Z0-9._/-]+$/.test(value)) throw new Error('Invalid asset key')
  return value
}

export { PutObjectCommand, DeleteObjectCommand, getSignedUrl }
