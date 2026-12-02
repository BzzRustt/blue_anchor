import type { Metadata } from 'next'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { connection } from 'next/server'

export const metadata: Metadata = {
  title: 'ScanMe mobile concept',
  description: 'An interactive mobile prototype with compact conversations and clear navigation. Sample data only.',
  robots: { index: false, follow: false },
}

export default async function MobilePrototypePage() {
  await connection()
  const html = await readFile(path.join(process.cwd(), 'prototypes', 'ScanMe_Mobile_Prototype.html'), 'utf8')
  return <iframe title="ScanMe mobile interactive prototype — sample data only" srcDoc={html} allow="clipboard-write" style={{ position: 'fixed', inset: 0, width: '100%', height: '100dvh', border: 0, zIndex: 50 }} />
}
