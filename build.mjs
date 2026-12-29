// Build the offline edition with Node.js. All assets are local.
import { readFile, mkdir, writeFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve, extname } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const dest = resolve(here, 'docs')
const read = (name, encoding = 'utf8') => readFile(resolve(here, name), encoding)
const types = { '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' }
const assetPattern = /@@asset\(([a-zA-Z0-9_.-]+)\)/g
const inline = async (html) => {
  const matches = [...new Set([...html.matchAll(assetPattern)].map(m => m[1]))]
  const assets = new Map()
  for (const name of matches) {
    const type = types[extname(name)]
    if (!type) throw new Error('Unknown file format ' + name)
    const contents = await read('assets/' + name, null)
    if (!contents.length) throw new Error('Empty asset ' + name)
    assets.set(name, 'data:' + type + ';base64,' + contents.toString('base64'))
  }
  return html.replace(assetPattern, (_, key) => assets.get(key))
}
const [template, css, data, artwork, script] = await Promise.all(
  ['src/page.html', 'src/style.css', 'src/moments.js', 'src/artwork.js', 'src/board.js'].map(name => read(name))
)
const licenseFiles = (await readdir(resolve(here, 'licenses'))).filter(f => f.endsWith('.txt')).sort()
const credits = await Promise.all(licenseFiles.map(file => read('licenses/' + file)))
const result = await inline(template
  .replace('@@licenses', () => credits.join('\n\n').replaceAll('--', '—'))
  .replace('@@styles', () => css)
  .replace('@@script', () => [data, artwork, script].join('\n;\n')))
if (/@@[a-z]/i.test(result)) throw new Error('Unresolved placeholder')
await mkdir(dest, { recursive: true })
await writeFile(resolve(dest, 'index.html'), result)
console.log('Built ' + dest + '/index.html (' + (Buffer.byteLength(result) / 1048576).toFixed(2) + ' MB)')
