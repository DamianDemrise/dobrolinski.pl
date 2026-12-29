#!/usr/bin/env node
/** Lokalny podgląd buildu (.output/public) jak na GitHub Pages: adresy bez .html i zakresy bajtów dla wideo. */
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../.output/public')
const PORT = Number(process.env.PORT || 4173)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf' }
const isFile = path => existsSync(path) && statSync(path).isFile()

createServer((request, response) => {
  const path = join(ROOT, normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)))
  const file = [path, `${path}.html`, join(path, 'index.html')].find(isFile)
  const target = file ?? join(ROOT, '404.html')
  const { size } = statSync(target)
  const headers = { 'Content-Type': TYPES[extname(target)] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes' }
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '')
  if (!range) {
    response.writeHead(file ? 200 : 404, { ...headers, 'Content-Length': size })
    createReadStream(target).pipe(response)
    return
  }
  const start = Number(range[1])
  const end = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1)
  if (start > end) {
    response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end()
    return
  }
  response.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 })
  createReadStream(target, { start, end }).pipe(response)
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`))
