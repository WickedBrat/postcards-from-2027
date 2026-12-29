// Use the same drawing functions as the offline site's download button.
import { GlobalFonts, createCanvas, loadImage } from '@napi-rs/canvas'
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { runInNewContext } from 'node:vm'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const output = resolve(root, 'docs')
const asset = name => resolve(root, 'assets', name)
const source = name => readFile(resolve(root, 'src', name + '.js'), 'utf8')
const [data, artwork] = await Promise.all([source('moments'), source('artwork')])
const { moments, paint } = runInNewContext(data + '\n;' + artwork + '\n;({ moments, paint })')
const files = await readdir(resolve(root, 'assets'))
for (const name of files.filter(n => n.endsWith('.woff2'))) {
  if (!GlobalFonts.registerFromPath(asset(name), name.split('.')[0])) throw new Error('Cannot load ' + name)
}
const images = await Promise.all(moments.map(item => {
  const name = item.image.match(/^@@asset\(([a-zA-Z0-9_.-]+)\)$/)?.[1]
  if (!name) throw new Error('Unrecognized image for ' + item.id)
  return loadImage(asset(name))
}))
await mkdir(output, {recursive: true})
for (const [name, width, height] of [['cover', 1800, 1200], ['wallpaper', 1290, 2796]]) {
  const canvas = createCanvas(width, height)
  paint(canvas, moments, images, name)
  const bytes = await canvas.encode('jpeg', 94)
  await writeFile(resolve(output, name + '.jpg'), bytes)
  console.log(name, width, '×', height, bytes.length, 'bytes')
}
