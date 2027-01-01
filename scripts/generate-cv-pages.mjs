/**
 * Renders public/static/cv.pdf into the images shown on /cv.
 *
 * Embedding the PDF itself depends on the browser having an inline PDF viewer
 * (Android Chrome and in-app browsers have none, desktop ones add their own
 * toolbar), so every page is rasterised at build time instead. Runs at the
 * start of `yarn build` and `yarn dev`: replacing cv.pdf is the only step
 * needed to update the page.
 *
 * Writes public/static/cv/ (git-ignored):
 *   page-<n>.webp  4x render (288 dpi), sharp on high-density screens and zoom
 *   pages.json     page sizes, selectable text and link areas, in PDF points
 */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { getDocument, Util } from 'pdfjs-dist/legacy/build/pdf.mjs'
import sharp from 'sharp'

const SCALE = 4
const PDF_PATH = path.join(process.cwd(), 'public/static/cv.pdf')
const OUT_DIR = path.join(process.cwd(), 'public/static/cv')
const PDFJS_DIR = path.dirname(createRequire(import.meta.url).resolve('pdfjs-dist/package.json'))

const round = (n) => Math.round(n * 100) / 100

async function renderImage(pdf, page, file) {
  const viewport = page.getViewport({ scale: SCALE })
  const { canvas, context } = pdf.canvasFactory.create(viewport.width, viewport.height)
  await page.render({ canvas, canvasContext: context, viewport }).promise
  const image = await sharp(canvas.toBuffer('image/png'))
    .flatten({ background: '#ffffff' })
    .webp({ nearLossless: true, quality: 60 })
    .toBuffer()
  fs.writeFileSync(path.join(OUT_DIR, file), image)
  return createHash('sha256').update(image).digest('hex').slice(0, 10)
}

async function readText(page, viewport) {
  const { items } = await page.getTextContent()
  return items
    .filter((item) => item.str?.trim())
    .map((item) => {
      const [a, b, c, d, x, y] = Util.transform(viewport.transform, item.transform)
      return {
        text: item.str,
        x: round(x),
        y: round(y),
        size: round(Math.hypot(c, d)),
        width: round(item.width),
        angle: round((Math.atan2(b, a) * 180) / Math.PI),
      }
    })
}

async function readLinks(page, viewport) {
  const annotations = await page.getAnnotations()
  return annotations
    .filter((annotation) => annotation.subtype === 'Link' && annotation.url)
    .map(({ url, rect }) => {
      const [x1, y1, x2, y2] = viewport.convertToViewportRectangle(rect)
      return {
        url,
        x: round(Math.min(x1, x2)),
        y: round(Math.min(y1, y2)),
        width: round(Math.abs(x2 - x1)),
        height: round(Math.abs(y2 - y1)),
      }
    })
}

const pdf = await getDocument({
  data: new Uint8Array(fs.readFileSync(PDF_PATH)),
  standardFontDataUrl: path.join(PDFJS_DIR, 'standard_fonts/'),
  cMapUrl: path.join(PDFJS_DIR, 'cmaps/'),
}).promise

fs.rmSync(OUT_DIR, { recursive: true, force: true })
fs.mkdirSync(OUT_DIR, { recursive: true })

const pages = []
for (let number = 1; number <= pdf.numPages; number++) {
  const page = await pdf.getPage(number)
  const viewport = page.getViewport({ scale: 1 })
  const file = `page-${number}.webp`
  const version = await renderImage(pdf, page, file)
  pages.push({
    src: `/static/cv/${file}?v=${version}`,
    width: round(viewport.width),
    height: round(viewport.height),
    text: await readText(page, viewport),
    links: await readLinks(page, viewport),
  })
}

fs.writeFileSync(path.join(OUT_DIR, 'pages.json'), JSON.stringify(pages))
console.log(`CV: rendered ${pages.length} page(s) from public/static/cv.pdf`)
