import { getR2 } from './_r2.js'

export default function handler(_req, res) {
  try { getR2(); res.status(200).json({ configured: true }) }
  catch { res.status(200).json({ configured: false }) }
}
