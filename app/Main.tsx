'use client'

import { Suspense } from 'react'
import GalleryLayout from '@/layouts/GalleryLayout'
import { useTranslation } from '@/lib/LanguageContext'

export default function Home({ posts }) {
  const { t } = useTranslation()
  // Filter out drafts for gallery
  const filteredPosts = posts.filter((post) => !post.draft)

  return (
    <>
      {/* Writings greet the visitor — About/CV lives behind the avatar (top-right) */}
      <Suspense
        fallback={<div className="py-8 text-center text-gray-500">{t('list.loading')}</div>}
      >
        <GalleryLayout posts={filteredPosts} />
      </Suspense>
    </>
  )
}
