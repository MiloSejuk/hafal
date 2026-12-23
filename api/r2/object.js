import { getR2, safeKey, DeleteObjectCommand } from './_r2.js'

export default async function handler(req, res) {
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' })
  try {
    const config = getR2()
    await config.client.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: safeKey(req.body?.key) }))
    res.status(200).json({ ok: true })
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Unable to delete asset' })
  }
}
