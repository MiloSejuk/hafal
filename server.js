import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PutObjectCommand, DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const app = express()
const port = Number(process.env.PORT || 3000)
const root = path.dirname(fileURLToPath(import.meta.url))
const required = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET_NAME', 'R2_PUBLIC_URL']

function getConfig() {
  const missing = required.filter((key) => !process.env[key])
  if (missing.length) throw new Error(`Missing R2 environment variables: ${missing.join(', ')}`)
  return {
    bucket: process.env.R2_BUCKET_NAME,
    publicUrl: process.env.R2_PUBLIC_URL.replace(/\/$/, ''),
    client: new S3Client({
      region: 'auto',
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
    }),
  }
}

function safeKey(value) {
  if (typeof value !== 'string' || value.length < 1 || value.length > 240 || value.startsWith('/') || value.includes('..') || !/^[a-zA-Z0-9._/-]+$/.test(value)) {
    throw new Error('Invalid asset key')
  }
  return value
}

app.use(express.json({ limit: '16kb' }))
app.get('/api/r2/status', (_req, res) => {
  try { getConfig(); res.json({ configured: true }) } catch { res.json({ configured: false }) }
})
app.post('/api/r2/presign', async (req, res) => {
  try {
    const config = getConfig()
    const key = safeKey(req.body?.key)
    const contentType = typeof req.body?.contentType === 'string' ? req.body.contentType.slice(0, 120) : 'application/octet-stream'
    const command = new PutObjectCommand({ Bucket: config.bucket, Key: key, ContentType: contentType })
    const uploadUrl = await getSignedUrl(config.client, command, { expiresIn: 300 })
    res.json({ uploadUrl, key, url: `${config.publicUrl}/${key}` })
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Unable to prepare upload' })
  }
})
app.delete('/api/r2/object', async (req, res) => {
  try {
    const config = getConfig()
    const key = safeKey(req.body?.key)
    await config.client.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: key }))
    res.json({ ok: true })
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Unable to delete asset' })
  }
})
app.use(express.static(root))
app.listen(port, () => console.log(`[v0] Hafal server listening on http://localhost:${port}`))
