import type { Metadata } from 'next'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { connection } from 'next/server'

export const metadata: Metadata = {
  title: 'Picture-inspired prototype',
  description: 'A new ScanMe design prototype based on the twelve supplied picture references.',
  robots: { index: false, follow: false },
}

export default async function PrototypePage() {
  // Keep this review route current after regenerating the standalone artifact.
  await connection()
  const html = await readFile(path.join(process.cwd(), 'prototypes', 'ScanMe_Inspired_Prototype.html'), 'utf8')
  return <iframe title="ScanMe picture-inspired interactive prototype" srcDoc={html} allow="clipboard-write" style={{ position: 'fixed', inset: 0, width: '100%', height: '100dvh', border: 0, zIndex: 50 }} />
}
