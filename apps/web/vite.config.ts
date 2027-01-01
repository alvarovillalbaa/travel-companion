import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'offline-shell',
      writeBundle(options) {
        const root = options.dir!
        const files = readdirSync(root, { recursive: true, encoding: 'utf8' })
          .filter((f) => /\.(js|css|html|svg|webmanifest)$/.test(f))
          .sort()
        // Single file for an embedded web view with no HTTP server or service worker.
        const read = (file: string) => readFileSync(join(root, file), 'utf8')
        const svg = (file: string) =>
          'data:image/svg+xml;base64,' + Buffer.from(read(file)).toString('base64')
        const html = read('index.html')
          .replace('<head>', '<head><meta name="field-only" content="1">')
          .replace(/<link rel="manifest"[^>]+>/, '')
          .replace(
            /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/,
            (_, path: string) =>
              '<style>' + read(path).replaceAll('../port.svg', svg('port.svg')) + '</style>',
          )
          .replace(
            /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
            (_, path: string) =>
              '<script type="module">' +
              read(path).replaceAll('<' + '/script', '<' + String.raw`\/script`) +
              '</script>',
          )
          .replaceAll('./compass.svg', svg('compass.svg'))
        if (!html.includes('<style>') || !html.includes('<script type="module">'))
          throw Error('No se pudo empaquetar el diario.')
        writeFileSync(join(root, 'explorar.html'), html)
        const shell = ['/', ...files.filter((f) => f !== 'sw.js').map((f) => '/' + f.replaceAll('\\', '/'))]
        const hash = createHash('sha256')
        for (const file of files) hash.update(file).update(readFileSync(join(root, file)))
        const sw = join(root, 'sw.js')
        writeFileSync(
          sw,
          readFileSync(sw, 'utf8')
            .replace('__SHELL__', JSON.stringify(shell))
            .replace('__REVISION__', JSON.stringify(hash.digest('hex').slice(0, 20))),
        )
      },
    },
  ],
})
