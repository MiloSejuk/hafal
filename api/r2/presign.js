import { getR2, safeKey, PutObjectCommand, getSignedUrl } from './_r2.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  try {
    const config = getR2()
    const key = safeKey(req.body?.key)
    const contentType = typeof req.body?.contentType === 'string' ? req.body.contentType.slice(0, 120) : 'application/octet-stream'
    const uploadUrl = await getSignedUrl(config.client, new PutObjectCommand({ Bucket: config.bucket, Key: key, ContentType: contentType }), { expiresIn: 300 })
    res.status(200).json({ uploadUrl, key, url: `${config.publicUrl}/${key}` })
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Unable to prepare upload' })
  }
}
