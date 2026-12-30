import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    {
      name: 'offline-shell',
      writeBundle(options) {
        const root = options.dir!
        const files = readdirSync(root, { recursive: true, encoding: 'utf8' })
          .filter((f) => /\.(js|css|html|svg|webmanifest)$/.test(f))
          .sort()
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
