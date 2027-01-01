import fs from 'fs'
import path from 'path'
import { genPageMetadata } from 'app/seo'
import CvPages, { CvPage } from '@/components/CvPages'

export const dynamic = 'force-static'

export const metadata = genPageMetadata({ title: 'CV' })

export default function CV() {
  const manifest = path.join(process.cwd(), 'public/static/cv/pages.json')
  const pages: CvPage[] = JSON.parse(fs.readFileSync(manifest, 'utf8'))

  return <CvPages pages={pages} />
}
