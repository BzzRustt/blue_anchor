import { readFile } from 'node:fs/promises'
import path from 'node:path'

// Serve the concept as a document. In srcDoc, fragment links inherit the host
// page's base URL and navigate the frame into a page that disallows framing.
export async function GET() {
  const html = await readFile(path.join(process.cwd(), 'prototypes', 'ScanMe_Mobile_Prototype.html'), 'utf8')
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}
