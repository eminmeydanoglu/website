'use client'

import { useLanguage } from '@/lib/LanguageContext'

export interface CvPage {
  src: string
  width: number
  height: number
  text: { text: string; x: number; y: number; size: number; width: number; angle: number }[]
  links: { url: string; x: number; y: number; width: number; height: number }[]
}

/**
 * The CV as plain page images — no browser PDF viewer involved. An invisible
 * SVG in PDF coordinates sits on top so text stays selectable and the PDF's
 * own links stay clickable. Data comes from scripts/generate-cv-pages.mjs.
 */
export default function CvPages({ pages }: { pages: CvPage[] }) {
  const { language, t } = useLanguage()
  const basePath = process.env.BASE_PATH || ''

  return (
    <div className="pt-2">
      {/* lang: CSS uppercase needs it to turn Turkish i into İ */}
      <div lang={language} className="flex items-center justify-between gap-4 pb-6">
        <h1 className="text-ink/70 dark:text-ink-dark/70 font-mono text-sm tracking-[0.25em] uppercase">
          {t('page.cv')}
        </h1>
        <a
          href={`${basePath}/static/cv.pdf`}
          download="Emin-Meydanoglu-CV.pdf"
          className="border-ink hover:bg-ink hover:text-paper dark:border-ink-dark dark:hover:bg-ink-dark dark:hover:text-paper-dark inline-block border px-5 py-3 font-mono text-xs tracking-widest uppercase transition-colors"
        >
          {t('cv.download')}
        </a>
      </div>
      <div className="border-ink/80 dark:border-ink-dark/30 border-t pb-16 sm:pt-10">
        {/* Edge to edge on phones, where every pixel of width helps legibility */}
        <div className="-mx-4 flex max-w-4xl flex-col gap-4 sm:mx-auto sm:gap-8">
          {pages.map((page, index) => (
            <div
              key={page.src}
              className="border-ink/20 relative border-b bg-white sm:border dark:border-transparent"
            >
              <img
                src={`${basePath}${page.src}`}
                alt={`${t('page.cv')} ${index + 1}/${pages.length}`}
                width={page.width}
                height={page.height}
                className="block h-auto w-full"
              />
              <svg
                viewBox={`0 0 ${page.width} ${page.height}`}
                className="absolute inset-0 h-full w-full"
              >
                {page.text.map((item, i) => (
                  <text
                    key={i}
                    x={item.x}
                    y={item.y}
                    fontSize={item.size}
                    textLength={item.width}
                    lengthAdjust="spacingAndGlyphs"
                    transform={item.angle ? `rotate(${item.angle} ${item.x} ${item.y})` : undefined}
                    className="cursor-text fill-transparent font-sans"
                  >
                    {item.text}
                  </text>
                ))}
                {page.links.map((link, i) => (
                  <a
                    key={i}
                    href={link.url}
                    aria-label={link.url.replace(/^(mailto:|https?:\/\/)/, '')}
                    {...(link.url.startsWith('http') && {
                      target: '_blank',
                      rel: 'noopener noreferrer',
                    })}
                  >
                    <rect
                      x={link.x}
                      y={link.y}
                      width={link.width}
                      height={link.height}
                      className="fill-transparent"
                    />
                  </a>
                ))}
              </svg>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
